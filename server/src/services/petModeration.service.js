import { env } from '../config/env.js';
import { Pet } from '../models/Pet.js';
import { UserReport } from '../models/UserReport.js';

const DEFAULT_GEMINI_MODEL = 'gemini-3.5-flash-lite';
const FALLBACK_GEMINI_MODELS = ['gemini-3.5-flash-lite', 'gemini-flash-lite-latest', 'gemini-3.5-flash'];
const AUTO_APPROVE_CONFIDENCE = 0.85;
const MAX_IMAGES_TO_INSPECT = 2;
const MAX_IMAGE_BYTES = 2 * 1024 * 1024;
const MIN_REALISTIC_SALE_PRICE_BDT = 100;
const MAX_REALISTIC_SALE_PRICE_BDT = 5000000;

const SCAM_PATTERNS = [
  /\b(advance|upfront|booking)\s*(payment|money|fee|deposit)\b/i,
  /\b(send|pay)\s*(first|before|advance)\b/i,
  /\b(bkash|nagad|rocket)\s*(first|advance|before)\b/i,
  /\b(bit\.ly|tinyurl\.com|t\.co|rb\.gy)\b/i,
  /\b(western union|gift\s*card|crypto|usdt|binance)\b/i,
  /(.)\1{7,}/,
];

function toOptimizedImageUrl(url) {
  if (!url || typeof url !== 'string') return url;
  if (!url.includes('res.cloudinary.com') || !url.includes('/upload/')) {
    return url;
  }
  return url.replace('/upload/', '/upload/c_limit,w_512,q_auto/');
}

async function fetchImageAsInlineData(url) {
  const optimizedUrl = toOptimizedImageUrl(url);
  const response = await fetch(optimizedUrl, {
    signal: AbortSignal.timeout(8000),
  });
  if (!response.ok) {
    throw new Error(`Image fetch failed (${response.status})`);
  }

  const contentType = (response.headers.get('content-type') || '').split(';')[0].trim();
  if (!contentType.startsWith('image/')) {
    throw new Error(`Unsupported image MIME type: ${contentType || 'unknown'}`);
  }

  const arrayBuffer = await response.arrayBuffer();
  if (arrayBuffer.byteLength === 0 || arrayBuffer.byteLength > MAX_IMAGE_BYTES) {
    throw new Error('Image size outside allowed inspection range');
  }

  return {
    inlineData: {
      mimeType: contentType,
      data: Buffer.from(arrayBuffer).toString('base64'),
    },
  };
}

async function runRuleChecks({ payload, userId, existingPetId }) {
  const flags = [];
  const reasons = [];

  const photos = Array.isArray(payload.photos) ? payload.photos : [];
  if (photos.length === 0) {
    flags.push('missing_photo');
    reasons.push('Listing has no photos to verify.');
  }

  if (payload.listingType === 'sale') {
    const price = Number(payload.price);
    if (!Number.isFinite(price) || price < MIN_REALISTIC_SALE_PRICE_BDT || price > MAX_REALISTIC_SALE_PRICE_BDT) {
      flags.push('suspicious_price');
      reasons.push(`Declared sale price (${payload.price}) is outside normal BDT bounds.`);
    }
  }

  const combinedText = `${payload.title || ''} ${payload.breed || ''} ${payload.description || ''}`.trim();
  if ((payload.description || '').trim().length < 20) {
    flags.push('short_description');
    reasons.push('Description is too brief to verify authenticity.');
  }

  if (SCAM_PATTERNS.some((pattern) => pattern.test(combinedText))) {
    flags.push('scam_keywords');
    reasons.push('Text matches high-risk scam or advance-payment patterns.');
  }

  const photoUrls = photos.map((p) => (typeof p === 'string' ? p : p?.url)).filter(Boolean);

  const [openReportsCount, duplicatePhotoPet] = await Promise.all([
    UserReport.countDocuments({
      reportedUserId: userId,
      status: { $in: ['pending', 'reviewed'] },
    }),
    photoUrls.length > 0
      ? Pet.findOne({
          ...(existingPetId ? { _id: { $ne: existingPetId } } : {}),
          sellerOrShelterId: { $ne: userId },
          'photos.url': { $in: photoUrls },
        })
          .select('_id')
          .lean()
      : null,
  ]);

  if (openReportsCount > 0) {
    flags.push('reported_seller');
    reasons.push('Seller has unresolved abuse reports.');
  }

  if (duplicatePhotoPet) {
    flags.push('duplicate_photo_other_account');
    reasons.push('Uploaded photo matches a listing from another account.');
  }

  return { flags, reasons };
}

function parseGeminiJson(rawText) {
  const cleaned = String(rawText || '')
    .trim()
    .replace(/^```json\s*/i, '')
    .replace(/^```\s*/i, '')
    .replace(/```$/i, '')
    .trim();

  const parsed = JSON.parse(cleaned);
  const decision = parsed.decision === 'approve' ? 'approve' : 'review';
  const confidence = Math.max(0, Math.min(1, Number(parsed.confidence) || 0));
  const flags = Array.isArray(parsed.flags)
    ? parsed.flags.map((f) => String(f).trim()).filter(Boolean).slice(0, 8)
    : [];
  const reason = String(parsed.reason || '').trim().slice(0, 500) || 'Automated moderation check completed.';

  return { decision, confidence, flags, reason };
}

async function requestGeminiModel({ model, prompt, inlineImages }) {
  const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
    model
  )}:generateContent?key=${encodeURIComponent(env.GEMINI_API_KEY)}`;

  const response = await fetch(endpoint, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    signal: AbortSignal.timeout(15000),
    body: JSON.stringify({
      contents: [
        {
          role: 'user',
          parts: [{ text: prompt }, ...inlineImages],
        },
      ],
      generationConfig: {
        temperature: 0.1,
        responseMimeType: 'application/json',
        responseSchema: {
          type: 'OBJECT',
          properties: {
            decision: { type: 'STRING', enum: ['approve', 'review'] },
            confidence: { type: 'NUMBER' },
            reason: { type: 'STRING' },
            flags: {
              type: 'ARRAY',
              items: { type: 'STRING' },
            },
          },
          required: ['decision', 'confidence', 'reason', 'flags'],
        },
      },
    }),
  });

  if (!response.ok) {
    const errBody = await response.text().catch(() => '');
    const err = new Error(`Gemini API HTTP ${response.status}: ${errBody.slice(0, 200)}`);
    err.status = response.status;
    throw err;
  }

  const data = await response.json();
  const candidateText = data?.candidates?.[0]?.content?.parts
    ?.map((p) => p?.text || '')
    .join('')
    .trim();

  if (!candidateText) {
    const blockReason = data?.promptFeedback?.blockReason;
    throw new Error(blockReason ? `Gemini blocked prompt (${blockReason})` : 'Empty Gemini response');
  }

  return {
    ...parseGeminiJson(candidateText),
    model,
  };
}

async function callGeminiVisionModeration({ payload, inlineImages }) {
  const configuredModel = env.GEMINI_MODEL || DEFAULT_GEMINI_MODEL;
  const candidateModels = [...new Set([configuredModel, ...FALLBACK_GEMINI_MODELS])];

  const listingSummary = {
    title: payload.title,
    listingType: payload.listingType,
    species: payload.species,
    breed: payload.breed || '',
    ageMonths: payload.ageMonths ?? null,
    priceBDT: payload.price ?? null,
    city: payload.location?.city || '',
    description: payload.description || '',
    medicalRecords: payload.medicalRecords || [],
  };

  const prompt = [
    'You are an automated trust-and-safety moderator for ILovePets, a pet adoption and sale marketplace in Bangladesh.',
    'Review the submitted pet adoption or sale listing text and the attached photo(s) carefully.',
    'Check for:',
    '1. Visual match: Does the photo clearly show a real live pet matching the declared species/breed?',
    '2. Fake/scam signals: Is the photo a stock image, meme, AI-generated fake, unrelated object, blank/black frame, promotional flyer, or screenshot with watermarks/UI overlays?',
    '3. Listing integrity: For sale listings, is the BDT price realistic? For adoption listings, verify it is genuinely free adoption and not secretly demanding payment/shipping fees. Ensure no scam language, endangered/illegal wildlife, or contradictory claims.',
    '',
    'Return JSON ONLY matching the schema:',
    '- decision: "approve" ONLY if the photo is a genuine pet matching the listing and there are no scam/fake/safety concerns; otherwise "review".',
    '- confidence: number between 0 and 1 representing confidence that the listing is genuine (for approve) or risky (when unsure, keep confidence <= 0.7).',
    '- flags: short snake_case tags for any concerns (empty array [] if clean).',
    '- reason: one concise sentence summarizing the verdict for an admin.',
    '',
    `Listing data: ${JSON.stringify(listingSummary)}`,
  ].join('\n');

  let lastError;
  for (const model of candidateModels) {
    try {
      return await requestGeminiModel({ model, prompt, inlineImages });
    } catch (error) {
      lastError = error;
      // Retry alternate free-tier models only for unavailable/rate-limited/transient errors
      if (![404, 429, 503].includes(error.status)) {
        throw error;
      }
    }
  }
  throw lastError;
}

/**
 * Moderate a pet listing (sale or adoption) using free local heuristics + Google Gemini Free Tier.
 * Always fails safe: uncertain, flagged, or failed checks keep `isApprovedByAdmin: false`
 * so the listing stays in the manual admin review queue.
 */
export async function reviewPetListing({ payload, userId, existingPetId = null }) {
  const now = new Date();

  // Layer 1: Zero-cost deterministic checks
  const ruleResult = await runRuleChecks({ payload, userId, existingPetId });
  if (ruleResult.flags.length > 0) {
    return {
      isApprovedByAdmin: false,
      aiReview: {
        status: 'flagged',
        confidence: 0,
        reason: ruleResult.reasons.join(' ').slice(0, 500),
        flags: ruleResult.flags,
        provider: 'rules',
        reviewedAt: now,
      },
    };
  }

  if (!env.GEMINI_API_KEY) {
    return {
      isApprovedByAdmin: false,
      aiReview: {
        status: 'skipped',
        confidence: 0,
        reason: 'GEMINI_API_KEY is not configured; queued for manual admin review.',
        flags: ['ai_not_configured'],
        provider: 'gemini',
        model: env.GEMINI_MODEL || DEFAULT_GEMINI_MODEL,
        reviewedAt: now,
      },
    };
  }

  // Layer 2: Google Gemini Free Tier multimodal inspection
  try {
    const photoUrls = (payload.photos || [])
      .map((p) => (typeof p === 'string' ? p : p?.url))
      .filter(Boolean)
      .slice(0, MAX_IMAGES_TO_INSPECT);

    const settledImages = await Promise.allSettled(photoUrls.map(fetchImageAsInlineData));
    const inlineImages = settledImages
      .filter((r) => r.status === 'fulfilled')
      .map((r) => r.value);

    if (inlineImages.length === 0) {
      return {
        isApprovedByAdmin: false,
        aiReview: {
          status: 'error',
          confidence: 0,
          reason: 'Could not download listing photos for visual verification; queued for admin review.',
          flags: ['photo_unreadable'],
          provider: 'gemini',
          model: env.GEMINI_MODEL || DEFAULT_GEMINI_MODEL,
          reviewedAt: now,
        },
      };
    }

    const geminiResult = await callGeminiVisionModeration({ payload, inlineImages });
    const shouldAutoApprove =
      geminiResult.decision === 'approve' &&
      geminiResult.confidence >= AUTO_APPROVE_CONFIDENCE &&
      geminiResult.flags.length === 0;

    return {
      isApprovedByAdmin: shouldAutoApprove,
      aiReview: {
        status: shouldAutoApprove ? 'approved' : 'flagged',
        confidence: geminiResult.confidence,
        reason: geminiResult.reason,
        flags: geminiResult.flags,
        provider: 'gemini',
        model: geminiResult.model,
        reviewedAt: now,
      },
    };
  } catch (error) {
    console.warn('[petModeration.service] Gemini check fell back to admin queue:', error.message);
    const shortDetail =
      error.status === 429
        ? 'Gemini rate limit reached'
        : error.status === 401 || error.status === 403
          ? 'Gemini API key rejected or lacks permission'
          : error.status
            ? `Gemini HTTP ${error.status}`
            : error.message || 'AI network error';
    return {
      isApprovedByAdmin: false,
      aiReview: {
        status: 'error',
        confidence: 0,
        reason: `${shortDetail}; queued for manual admin approval.`.slice(0, 500),
        flags: ['ai_unavailable'],
        provider: 'gemini',
        model: env.GEMINI_MODEL || DEFAULT_GEMINI_MODEL,
        reviewedAt: now,
      },
    };
  }
}
