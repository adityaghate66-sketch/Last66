import mongoose from 'mongoose';

const scoreSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    scenario: {
      type: String,
      required: true,
      default: 'apartment-fire',
    },
    difficulty: {
      type: String,
      enum: ['easy', 'normal', 'hard'],
      default: 'normal',
    },
    score: {
      type: Number,
      required: true,
    },
    timeTaken: {
      type: Number,
      required: true,
    },
    correctDecisions: {
      type: Number,
      default: 0,
    },
    wrongDecisions: {
      type: Number,
      default: 0,
    },
    survived: {
      type: Boolean,
      default: false,
    },
    decisionHistory: [
      {
        decisionId: String,
        correct: Boolean,
        timeSpent: Number,
      },
    ],
    smokeExposure: {
      type: Number,
      default: 0,
    },
    healthRemaining: {
      type: Number,
      default: 100,
    },
  },
  { timestamps: true }
);

scoreSchema.index({ score: -1 });
scoreSchema.index({ user: 1, createdAt: -1 });

export default mongoose.model('Score', scoreSchema);
