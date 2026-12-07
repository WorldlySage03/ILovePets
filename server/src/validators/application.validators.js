import { z } from 'zod';

export const createApplicationSchema = z.object({
  body: z.object({
    petId: z.string().min(1),
    message: z.string().max(1000).optional(),
  }),
});

export const updateApplicationSchema = z.object({
  body: z.object({
    status: z.enum(['approved', 'rejected']),
  }),
  params: z.object({
    id: z.string().min(1),
  }),
});
