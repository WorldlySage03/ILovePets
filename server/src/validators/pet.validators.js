import { z } from 'zod';

const listingTypeSchema = z.enum(['adoption', 'sale']);
const speciesSchema = z.enum(['dog', 'cat', 'bird', 'rabbit', 'fish', 'other']);
const genderSchema = z.enum(['male', 'female', 'unknown']);
const sizeSchema = z.enum(['small', 'medium', 'large']);
const statusSchema = z.enum(['available', 'reserved', 'adopted', 'sold']);

export const createPetSchema = z.object({
  body: z.object({
    listingType: listingTypeSchema,
    title: z.string().min(1).max(200),
    species: speciesSchema,
    breed: z.string().max(100).optional(),
    gender: genderSchema.optional(),
    ageMonths: z.coerce.number().min(0).max(300).optional(),
    size: sizeSchema.optional(),
    description: z.string().max(2000).optional(),
    price: z.preprocess(
      (val) => (val === null || val === '' ? undefined : val),
      z.coerce.number().min(0).optional()
    ),
    contactWhatsApp: z.string().min(1).max(20),
    medicalRecords: z
      .array(
        z.enum([
          'vaccinated',
          'neutered',
          'dewormed',
          'microchipped',
          'health-checked',
          'special-needs',
        ])
      )
      .optional(),
    photos: z.array(
      z.object({
        url: z.string().url(),
        storagePath: z.string(),
      })
    ).max(6),
    location: z.object({
      type: z.literal('Point').optional(),
      coordinates: z.array(z.number()).length(2),
      address: z.string().optional(),
      city: z.string().optional(),
      placeId: z.string().optional(),
    }),
  }).refine(
    (data) => {
      if (data.listingType === 'sale') {
        return data.price != null && data.price > 0;
      }
      return true;
    },
    {
      message: 'Price is required and must be greater than 0 for sale listings',
      path: ['price'],
    }
  ),
});

export const updatePetSchema = z.object({
  body: z.object({
    title: z.string().min(1).max(200).optional(),
    species: speciesSchema.optional(),
    breed: z.string().max(100).optional(),
    gender: genderSchema.optional(),
    ageMonths: z.coerce.number().min(0).max(300).optional(),
    size: sizeSchema.optional(),
    description: z.string().max(2000).optional(),
    price: z.preprocess(
      (val) => (val === null || val === '' ? undefined : val),
      z.coerce.number().min(0).optional()
    ),
    contactWhatsApp: z.string().min(1).max(20).optional(),
    medicalRecords: z
      .array(
        z.enum([
          'vaccinated',
          'neutered',
          'dewormed',
          'microchipped',
          'health-checked',
          'special-needs',
        ])
      )
      .optional(),
    photos: z
      .array(
        z.object({
          url: z.string().url(),
          storagePath: z.string(),
        })
      )
      .max(6)
      .optional(),
    location: z
      .object({
        type: z.literal('Point').optional(),
        coordinates: z.array(z.number()).length(2),
        address: z.string().optional(),
        city: z.string().optional(),
        placeId: z.string().optional(),
      })
      .optional(),
  }),
});

export const petStatusSchema = z.object({
  body: z.object({
    status: statusSchema,
  }),
});

export const listPetsSchema = z.object({
  query: z.object({
    q: z.string().optional(),
    species: speciesSchema.optional(),
    city: z.string().optional(),
    listingType: listingTypeSchema.optional(),
    minPrice: z.coerce.number().min(0).optional(),
    maxPrice: z.coerce.number().min(0).optional(),
    lat: z.coerce.number().optional(),
    lng: z.coerce.number().optional(),
    maxDistanceKm: z.coerce.number().min(0).max(100).optional(),
    sort: z
      .enum(['newest', 'priceAsc', 'priceDesc', 'price-asc', 'price-desc', 'nearest'])
      .default('newest'),
    page: z.coerce.number().int().min(1).default(1),
    limit: z.coerce.number().int().min(1).max(50).default(50),
  }),
});
