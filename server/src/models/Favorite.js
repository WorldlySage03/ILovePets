import mongoose from 'mongoose';

const favoriteSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    petId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Pet',
      required: true,
    },
  },
  { timestamps: true }
);

favoriteSchema.index({ userId: 1, petId: 1 }, { unique: true });

export const Favorite = mongoose.model('Favorite', favoriteSchema);
