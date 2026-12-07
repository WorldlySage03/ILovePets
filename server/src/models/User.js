import mongoose from 'mongoose';

const locationSchema = new mongoose.Schema(
  {
    type: { type: String, enum: ['Point'], default: 'Point' },
    coordinates: { type: [Number], required: true },
    address: { type: String, trim: true },
    city: { type: String, trim: true },
  },
  { _id: false }
);

const userSchema = new mongoose.Schema(
  {
    firebaseUid: { type: String, unique: true, index: true, required: true },
    name: { type: String, required: true, trim: true },
    email: { type: String, unique: true, required: true, lowercase: true, trim: true },
    phone: { type: String, trim: true },
    role: {
      type: String,
      enum: ['buyer', 'seller', 'admin'],
      default: 'buyer',
    },
    avatarUrl: { type: String, trim: true },
    shelterProfile: {
      orgName: { type: String, trim: true },
      description: { type: String, trim: true },
      address: { type: String, trim: true },
    },
    location: {
      type: locationSchema,
      default: undefined,
    },
    notificationRadiusKm: { type: Number, default: 3 },
    notificationPrefs: {
      nearbyRescue: { type: Boolean, default: true },
      requestUpdates: { type: Boolean, default: true },
      listingUpdates: { type: Boolean, default: true },
      chatMessages: { type: Boolean, default: true },
    },
    fcmTokens: [
      {
        token: { type: String, required: true },
        device: { type: String, trim: true },
        createdAt: { type: Date, default: Date.now },
      },
    ],
    emailVerified: { type: Boolean },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

userSchema.index({ location: '2dsphere' });

export const User = mongoose.model('User', userSchema);
