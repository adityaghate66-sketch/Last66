import mongoose from 'mongoose';

const progressSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    scenariosCompleted: [
      {
        scenarioId: String,
        completedAt: Date,
        bestScore: Number,
        timesPlayed: Number,
      },
    ],
    collectiblesFound: [
      {
        id: String,
        name: String,
        foundAt: Date,
      },
    ],
    totalPlayTime: {
      type: Number,
      default: 0,
    },
    mistakesByDecision: {
      type: Map,
      of: Number,
      default: {},
    },
  },
  { timestamps: true }
);

export default mongoose.model('Progress', progressSchema);
