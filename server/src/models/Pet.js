import mongoose from 'mongoose';

const locationSchema = new mongoose.Schema(
  {
    type: { type: String, enum: ['Point'], default: 'Point' },
    coordinates: { type: [Number], required: true },
    address: { type: String, trim: true },
    city: { type: String, trim: true },
    placeId: { type: String, trim: true },
  },
  { _id: false }
);

const petSchema = new mongoose.Schema(
  {
    listingType: {
      type: String,
      enum: ['adoption', 'sale'],
      required: true,
    },
    title: { type: String, required: true, trim: true },
    species: {
      type: String,
      enum: ['dog', 'cat', 'bird', 'rabbit', 'fish', 'other'],
      required: true,
    },
    breed: { type: String, trim: true },
    gender: {
      type: String,
      enum: ['male', 'female', 'unknown'],
    },
    ageMonths: { type: Number },
    size: {
      type: String,
      enum: ['small', 'medium', 'large'],
    },
    description: { type: String, trim: true },
    price: { type: Number },
    photos: [
      {
        url: { type: String, required: true },
        storagePath: { type: String, required: true },
      },
    ],
    medicalRecords: [
      {
        type: String,
        enum: [
          'vaccinated',
          'neutered',
          'dewormed',
          'microchipped',
          'health-checked',
          'special-needs',
        ],
      },
    ],
    location: {
      type: locationSchema,
      default: undefined,
    },
    contactWhatsApp: { type: String, trim: true },
    sellerOrShelterId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    status: {
      type: String,
      enum: ['available', 'reserved', 'adopted', 'sold'],
      default: 'available',
    },
    isApprovedByAdmin: { type: Boolean, default: false },
    isHidden: { type: Boolean, default: false },
    aiReview: {
      status: {
        type: String,
        enum: ['approved', 'flagged', 'skipped', 'error'],
      },
      confidence: { type: Number, min: 0, max: 1 },
      reason: { type: String, trim: true, maxlength: 500 },
      flags: [{ type: String, trim: true }],
      provider: { type: String, trim: true },
      model: { type: String, trim: true },
      reviewedAt: { type: Date },
    },
    favoritesCount: { type: Number, default: 0 },
  },
  { timestamps: true }
);

petSchema.index({ location: '2dsphere' });
petSchema.index({
  isApprovedByAdmin: 1,
  isHidden: 1,
  listingType: 1,
  species: 1,
  'location.city': 1,
});
petSchema.index({ title: 'text', breed: 'text', description: 'text' });

export const Pet = mongoose.model('Pet', petSchema);
