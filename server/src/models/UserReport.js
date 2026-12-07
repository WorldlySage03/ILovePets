import mongoose from 'mongoose';

const userReportSchema = new mongoose.Schema(
  {
    reporterId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    reportedUserId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    context: {
      type: String,
      enum: ['listing', 'chat', 'other'],
      default: 'other',
      required: true,
    },
    petId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Pet',
    },
    conversationId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Conversation',
    },
    reason: {
      type: String,
      enum: [
        'scam',
        'fake-listing',
        'harassment',
        'inappropriate-content',
        'animal-abuse',
        'other',
      ],
      required: true,
    },
    description: {
      type: String,
      required: true,
      trim: true,
      maxlength: 2000,
    },
    evidencePhotos: [
      {
        url: { type: String, required: true },
        storagePath: { type: String, required: true },
      },
    ],
    status: {
      type: String,
      enum: ['pending', 'reviewed', 'resolved', 'dismissed'],
      default: 'pending',
      index: true,
    },
    adminNote: {
      type: String,
      trim: true,
      maxlength: 1000,
    },
    reviewedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
    },
    reviewedAt: {
      type: Date,
    },
  },
  { timestamps: true }
);

userReportSchema.index({ status: 1, createdAt: -1 });

export const UserReport = mongoose.model('UserReport', userReportSchema);
