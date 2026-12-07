import { z } from 'zod';

export const createStrayReportSchema = z.object({
  body: z.object({
    animalType: z.enum(['dog', 'cat', 'bird', 'other']),
    reporterPhone: z.string().min(1).max(20),
    description: z.string().min(1).max(2000),
    urgency: z.enum(['low', 'medium', 'high', 'critical']),
    photos: z
      .array(
        z.object({
          url: z.string().url(),
          storagePath: z.string(),
        })
      )
      .optional(),
    location: z.object({
      type: z.literal('Point').optional(),
      coordinates: z.array(z.number()).length(2),
      address: z.string().optional(),
      city: z.string().optional(),
      placeId: z.string().optional(),
    }),
  }),
});

export const updateStrayReportStatusSchema = z.object({
  body: z.object({
    status: z.enum(['pending', 'in-progress', 'rescued']),
    note: z.string().max(500).optional(),
  }),
  params: z.object({
    id: z.string().min(1),
  }),
});

export const createStatusRequestSchema = z.object({
  params: z.object({
    id: z.string().min(1),
  }),
  body: z.object({
    requestedStatus: z.enum(['in-progress', 'rescued']),
    details: z.string().trim().min(10, 'Provide at least 10 characters of rescue details').max(1500),
    proofPhotos: z
      .array(
        z.object({
          url: z.string().url(),
          storagePath: z.string().min(1),
        })
      )
      .min(1, 'Attach at least 1 proof image')
      .max(4),
  }),
});

export const reviewStatusRequestSchema = z.object({
  params: z.object({
    id: z.string().min(1),
    requestId: z.string().min(1),
  }),
  body: z.object({
    action: z.enum(['approve', 'reject']),
    adminNote: z.string().trim().max(500).optional(),
  }),
});
