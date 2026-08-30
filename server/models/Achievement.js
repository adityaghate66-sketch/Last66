import mongoose from 'mongoose';

const achievementSchema = new mongoose.Schema(
  {
    id: { type: String, required: true, unique: true },
    name: { type: String, required: true },
    description: { type: String, required: true },
    icon: String,
    condition: {
      type: String,
      enum: ['perfect_run', 'speed_run', 'first_survival', 'collect_all', 'play_10', 'no_damage'],
      required: true,
    },
    threshold: { type: Number, default: 1 },
  },
  { timestamps: true }
);

export default mongoose.model('Achievement', achievementSchema);
