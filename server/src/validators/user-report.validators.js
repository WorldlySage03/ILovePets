import { z } from 'zod';
import { mongoIdSchema } from './common.validators.js';

export const createUserReportSchema = z.object({
  body: z.object({
    reportedUserId: mongoIdSchema,
    context: z.enum(['listing', 'chat', 'other']).default('other'),
    petId: mongoIdSchema.optional(),
    conversationId: mongoIdSchema.optional(),
    reason: z.enum([
      'scam',
      'fake-listing',
      'harassment',
      'inappropriate-content',
      'animal-abuse',
      'other',
    ]),
    description: z
      .string()
      .trim()
      .min(10, 'Please explain what happened (at least 10 characters)')
      .max(2000),
    evidencePhotos: z
      .array(
        z.object({
          url: z.string().url(),
          storagePath: z.string().min(1),
        })
      )
      .max(3)
      .optional(),
  }),
});

export const updateUserReportSchema = z.object({
  body: z.object({
    status: z.enum(['pending', 'reviewed', 'resolved', 'dismissed']),
    adminNote: z.string().trim().max(1000).optional(),
  }),
});
