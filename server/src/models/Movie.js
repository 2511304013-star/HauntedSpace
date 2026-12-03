import mongoose from 'mongoose';

export const HORROR_GENRES = [
  'Supernatural',
  'Slasher',
  'Psychological',
  'Zombie',
  'Paranormal',
  'Found Footage',
  'Gothic',
  'Creature Feature',
];

const castMemberSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    character: { type: String, default: 'Cast', trim: true },
    profileUrl: { type: String, default: '' },
  },
  { _id: false }
);

const videoSourceSchema = new mongoose.Schema(
  {
    label: { type: String, required: true }, // e.g. '720p', '480p', '360p'
    url: { type: String, required: true },
  },
  { _id: false }
);

const movieSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Movie title is required'],
      trim: true,
      maxlength: [160, 'Title cannot exceed 160 characters'],
    },
    slug: {
      type: String,
      unique: true,
      sparse: true,
      trim: true,
      lowercase: true,
    },
    tmdbId: {
      type: Number,
      index: true,
      sparse: true,
    },
    sourceType: {
      type: String,
      enum: ['public_domain', 'custom', 'tmdb'],
      default: 'public_domain',
    },
    overview: {
      type: String,
      required: [true, 'Synopsis is required'],
      maxlength: [2500, 'Synopsis cannot exceed 2500 characters'],
    },
    tagline: {
      type: String,
      default: '',
      maxlength: [240, 'Tagline cannot exceed 240 characters'],
    },
    posterUrl: {
      type: String,
      default: '',
    },
    backdropUrl: {
      type: String,
      default: '',
    },
    releaseYear: {
      type: Number,
      required: true,
      min: 1895,
      max: 2100,
    },
    runtime: {
      type: Number, // minutes
      default: 90,
      min: 1,
    },
    language: {
      type: String,
      default: 'en',
      lowercase: true,
      trim: true,
    },
    genres: {
      type: [String],
      default: ['Supernatural'],
    },
    scareRating: {
      type: Number,
      min: 1,
      max: 5,
      default: 3,
    },
    jumpScareWarning: {
      type: Boolean,
      default: false,
    },
    isScariestPick: {
      type: Boolean,
      default: false,
    },
    isFeatured: {
      type: Boolean,
      default: false,
    },
    tmdbRating: {
      type: Number,
      min: 0,
      max: 10,
      default: 7.2,
    },
    voteCount: {
      type: Number,
      default: 100,
    },
    trailerKey: {
      type: String, // YouTube video ID
      default: '',
    },
    videoUrl: {
      type: String, // Public-domain HTML5 video URL (e.g., Internet Archive MP4)
      default: '',
    },
    videoSources: {
      type: [videoSourceSchema],
      default: [],
    },
    director: {
      type: String,
      default: 'Unknown',
    },
    cast: {
      type: [castMemberSchema],
      default: [],
    },
    categoryTags: {
      type: [String],
      enum: ['trending', 'new', 'top_rated', 'classic', 'hidden_gem'],
      default: ['classic'],
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
    },
  },
  {
    timestamps: true,
  }
);

movieSchema.index({ title: 'text', overview: 'text', genres: 'text' });
movieSchema.index({ releaseYear: -1, tmdbRating: -1 });

movieSchema.pre('save', function (next) {
  if (!this.slug && this.title) {
    const base = this.title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '');
    this.slug = `${base}-${this.releaseYear || 'film'}`;
  }
  next();
});

const Movie = mongoose.model('Movie', movieSchema);
export default Movie;
