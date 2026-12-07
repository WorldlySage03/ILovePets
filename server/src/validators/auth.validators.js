import { z } from 'zod';

export const syncUserSchema = z.object({
  body: z.object({
    firebaseUid: z.string().min(1).optional(),
    email: z.string().email().optional(),
    name: z.string().min(1).max(100).optional(),
    role: z.enum(['buyer', 'seller']).optional(),
    phone: z.string().max(25).optional(),
    avatarUrl: z.string().url().optional().or(z.literal('')),
    portal: z.enum(['public', 'admin']).optional(),
    intent: z.enum(['login', 'register']).optional(),
  }),
});

export const adminRegisterSchema = z.object({
  body: z.object({
    name: z.string().min(2).max(100),
    phone: z.string().max(25).optional(),
    adminSecret: z.string().min(1),
  }),
});

const geoLocationSchema = z.object({
  type: z.literal('Point').default('Point'),
  coordinates: z.array(z.number()).length(2),
  address: z.string().max(300).optional(),
  city: z.string().max(100).optional(),
});

export const updateProfileSchema = z.object({
  body: z.object({
    name: z.string().min(1).max(100).optional(),
    phone: z.string().max(25).optional(),
    avatarUrl: z.string().url().optional().or(z.literal('')),
    location: geoLocationSchema.nullable().optional(),
    shelterProfile: z
      .object({
        orgName: z.string().optional(),
        description: z.string().optional(),
        address: z.string().optional(),
      })
      .optional(),
    notificationRadiusKm: z.coerce.number().min(1).max(50).optional(),
    notificationPrefs: z
      .object({
        nearbyRescue: z.boolean().optional(),
        requestUpdates: z.boolean().optional(),
        listingUpdates: z.boolean().optional(),
      })
      .optional(),
  }),
});
