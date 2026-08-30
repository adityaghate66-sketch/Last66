import mongoose from 'mongoose';

const leaderboardSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    username: {
      type: String,
      required: true,
    },
    score: {
      type: Number,
      required: true,
    },
    scenario: {
      type: String,
      default: 'apartment-fire',
    },
    difficulty: {
      type: String,
      enum: ['easy', 'normal', 'hard'],
      default: 'normal',
    },
    timeTaken: Number,
    survived: Boolean,
    perfectRun: { type: Boolean, default: false },
  },
  { timestamps: true }
);

leaderboardSchema.index({ score: -1 });

export default mongoose.model('Leaderboard', leaderboardSchema);
