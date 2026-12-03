import mongoose from 'mongoose';

const myListSnapshotSchema = new mongoose.Schema(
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

const myListSchema = new mongoose.Schema(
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
      type: myListSnapshotSchema,
      required: true,
    },
    addedAt: {
      type: Date,
      default: Date.now,
    },
  },
  {
    timestamps: true,
  }
);

myListSchema.index({ user: 1, movieId: 1 }, { unique: true });
myListSchema.index({ user: 1, addedAt: -1 });

myListSchema.set('toJSON', {
  transform(_doc, ret) {
    ret.id = ret._id.toString();
    delete ret._id;
    delete ret.__v;
    return ret;
  },
});

const MyList = mongoose.model('MyList', myListSchema);
export default MyList;
