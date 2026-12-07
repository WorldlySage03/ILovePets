import { z } from 'zod';

export const mongoIdSchema = z
  .string()
  .min(1)
  .refine((val) => /^[0-9a-fA-F]{24}$/.test(val), {
    message: 'Invalid MongoDB ID',
  });

export const paginationSchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(50).default(10),
});

export const geoQuerySchema = z.object({
  lat: z.coerce.number().min(-90).max(90).optional(),
  lng: z.coerce.number().min(-180).max(180).optional(),
  maxDistanceKm: z.coerce.number().min(0).max(100).optional(),
});
