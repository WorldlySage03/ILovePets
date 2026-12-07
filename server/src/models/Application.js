import mongoose from 'mongoose';

const applicationSchema = new mongoose.Schema(
  {
    petId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Pet',
      required: true,
    },
    applicantId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    ownerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    type: {
      type: String,
      enum: ['adoptionRequest', 'purchaseRequest'],
      required: true,
    },
    message: { type: String, trim: true },
    status: {
      type: String,
      enum: ['pending', 'approved', 'rejected'],
      default: 'pending',
    },
  },
  { timestamps: true }
);

// Prevent duplicate pending applications for the same pet + applicant.
applicationSchema.index(
  { petId: 1, applicantId: 1 },
  {
    unique: true,
    partialFilterExpression: { status: 'pending' },
  }
);

applicationSchema.index({ ownerId: 1, status: 1 });
applicationSchema.index({ applicantId: 1 });

export const Application = mongoose.model('Application', applicationSchema);
