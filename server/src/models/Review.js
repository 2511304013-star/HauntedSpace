import mongoose from 'mongoose';

const reviewSchema = new mongoose.Schema(
  {
    movieId: {
      type: String,
      required: true,
      index: true,
    },
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    rating: {
      type: Number,
      required: true,
      min: 1,
      max: 5,
    },
    scareLevel: {
      type: Number,
      min: 1,
      max: 5,
      default: 4,
    },
    title: {
      type: String,
      trim: true,
      maxlength: [100, 'Review headline cannot exceed 100 characters'],
      default: '',
    },
    comment: {
      type: String,
      required: [true, 'Review comment is required'],
      trim: true,
      minlength: [3, 'Comment must be at least 3 characters'],
      maxlength: [1500, 'Comment cannot exceed 1500 characters'],
    },
  },
  {
    timestamps: true,
  }
);

reviewSchema.index({ movieId: 1, createdAt: -1 });

reviewSchema.set('toJSON', {
  transform(_doc, ret) {
    ret.id = ret._id.toString();
    delete ret._id;
    delete ret.__v;
    return ret;
  },
});

const Review = mongoose.model('Review', reviewSchema);
export default Review;
