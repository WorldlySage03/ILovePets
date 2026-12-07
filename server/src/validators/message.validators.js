import { z } from 'zod';
import { mongoIdSchema } from './common.validators.js';

export const createConversationSchema = z.object({
  body: z.object({
    petId: mongoIdSchema,
    buyerId: mongoIdSchema.optional(),
  }),
});

export const sendMessageSchema = z.object({
  body: z
    .object({
      text: z
        .string()
        .trim()
        .min(1, 'Message cannot be empty')
        .max(1000, 'Message must be 1000 characters or fewer')
        .refine((val) => !/^data:image\//i.test(val), {
          message: 'Image sending is not allowed in chat. Text only.',
        }),
    })
    .strict(),
});
