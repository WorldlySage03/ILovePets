const mongoose = require('mongoose');

const petSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    species: { type: String, required: true, trim: true },   // Cat, Dog, Bird...
    breed: { type: String, trim: true, default: '' },
    age: { type: String, trim: true, default: '' },          // "1 year", "6 months"
    city: { type: String, required: true, trim: true },
    type: { type: String, enum: ['sale', 'adoption'], required: true },
    price: { type: Number, min: 0, default: 0 },             // 0 for adoption
    description: { type: String, trim: true, default: '' },
    medical: { type: [String], default: [] },                // ['Vaccinated', 'Dewormed']
    images: { type: [String], default: [] },                 // filled when you add image uploads

    // Admin moderation
    status: {
      type: String,
      enum: ['pending', 'approved', 'rejected', 'hidden'],
      default: 'pending',
    },

    // Set to false once the pet is sold or adopted
    available: { type: Boolean, default: true },

    // Reference to the seller's User document (name and phone come from there)
    seller: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  },
  { timestamps: true }
);

// Adoption listings are always free
petSchema.pre('validate', function () {
  if (this.type === 'adoption') this.price = 0;
});

module.exports = mongoose.model('Pet', petSchema);