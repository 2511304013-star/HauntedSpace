import mongoose from 'mongoose';

const movieSnapshotSchema = new mongoose.Schema(
  {
    title: { type: String, required: true },
    posterUrl: { type: String, default: '' },
    backdropUrl: { type: String, default: '' },
    releaseYear: { type: Number },
    runtime: { type: Number, default: 90 },
    genres: { type: [String], default: [] },
    scareRating: { type: Number, default: 3 },
    tmdbRating: { type: Number, default: 7.0 },
    jumpScareWarning: { type: Boolean, default: false },
    sourceType: { type: String, default: 'public_domain' },
  },
  { _id: false }
);

const watchHistorySchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    movieId: {
      type: String,
      required: true,
    },
    movieSnapshot: {
      type: movieSnapshotSchema,
      required: true,
    },
    progressSeconds: {
      type: Number,
      default: 0,
      min: 0,
    },
    durationSeconds: {
      type: Number,
      default: 0,
      min: 0,
    },
    percentage: {
      type: Number,
      default: 0,
      min: 0,
      max: 100,
    },
    completed: {
      type: Boolean,
      default: false,
    },
    lastWatchedAt: {
      type: Date,
      default: Date.now,
    },
  },
  {
    timestamps: true,
  }
);

watchHistorySchema.index({ user: 1, movieId: 1 }, { unique: true });
watchHistorySchema.index({ user: 1, lastWatchedAt: -1 });

watchHistorySchema.set('toJSON', {
  transform(_doc, ret) {
    ret.id = ret._id.toString();
    delete ret._id;
    delete ret.__v;
    return ret;
  },
});

const WatchHistory = mongoose.model('WatchHistory', watchHistorySchema);
export default WatchHistory;
