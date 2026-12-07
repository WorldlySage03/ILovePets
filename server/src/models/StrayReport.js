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

const strayReportSchema = new mongoose.Schema(
  {
    reporterId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
    },
    reporterPhone: { type: String, required: true, trim: true },
    animalType: {
      type: String,
      enum: ['dog', 'cat', 'bird', 'other'],
      required: true,
    },
    photos: [
      {
        url: { type: String, required: true },
        storagePath: { type: String, required: true },
      },
    ],
    description: { type: String, required: true, trim: true },
    urgency: {
      type: String,
      enum: ['low', 'medium', 'high', 'critical'],
      required: true,
    },
    location: {
      type: locationSchema,
      default: undefined,
    },
    status: {
      type: String,
      enum: ['pending', 'in-progress', 'rescued'],
      default: 'pending',
    },
    assignedTo: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
    },
    statusHistory: [
      {
        status: { type: String, required: true },
        changedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
        note: { type: String, trim: true },
        at: { type: Date, default: Date.now },
      },
    ],
    statusRequests: [
      {
        requesterId: {
          type: mongoose.Schema.Types.ObjectId,
          ref: 'User',
          required: true,
        },
        requestedStatus: {
          type: String,
          enum: ['in-progress', 'rescued'],
          required: true,
        },
        details: {
          type: String,
          required: true,
          trim: true,
          maxlength: 1500,
        },
        proofPhotos: [
          {
            url: { type: String, required: true },
            storagePath: { type: String, required: true },
          },
        ],
        state: {
          type: String,
          enum: ['pending', 'approved', 'rejected'],
          default: 'pending',
        },
        adminNote: { type: String, trim: true, maxlength: 500 },
        reviewedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
        reviewedAt: { type: Date },
        createdAt: { type: Date, default: Date.now },
      },
    ],
  },
  { timestamps: true }
);

strayReportSchema.index({ location: '2dsphere' });
strayReportSchema.index({ status: 1, urgency: 1, 'location.city': 1 });

export const StrayReport = mongoose.model('StrayReport', strayReportSchema);
