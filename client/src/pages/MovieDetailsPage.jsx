import { useCallback, useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import {
  Bookmark,
  Check,
  Clock,
  Film,
  MessageSquare,
  Play,
  Skull,
  Star,
  Trash2,
  User as UserIcon,
} from 'lucide-react';
import { Link, useParams } from 'react-router-dom';
import CarouselRow from '../components/CarouselRow';
import FearMeter from '../components/FearMeter';
import JumpScareBadge from '../components/JumpScareBadge';
import MoviePoster from '../components/MoviePoster';
import TrailerModal from '../components/TrailerModal';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { getApiErrorMessage, moviesApi, reviewsApi } from '../services/api';
import { formatRuntime } from '../utils/constants';

export default function MovieDetailsPage() {
  const { id } = useParams();
  const { user, isInMyList, toggleMyList } = useAuth();
  const { showToast } = useToast();

  const [movie, setMovie] = useState(null);
  const [similar, setSimilar] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [avgReviewRating, setAvgReviewRating] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [trailerOpen, setTrailerOpen] = useState(false);

  // Review form
  const [rating, setRating] = useState(5);
  const [scareLevel, setScareLevel] = useState(4);
  const [reviewTitle, setReviewTitle] = useState('');
  const [comment, setComment] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const loadMovie = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [movieRes, reviewRes] = await Promise.all([
        moviesApi.getById(id),
        reviewsApi.getForMovie(id),
      ]);
      setMovie(movieRes.movie);
      setSimilar(movieRes.similar || []);
      setReviews(reviewRes.reviews || []);
      setAvgReviewRating(reviewRes.averageRating || 0);
    } catch (err) {
      setError(getApiErrorMessage(err, 'Could not load movie details.'));
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
    loadMovie();
  }, [loadMovie]);

  const handleSubmitReview = async (e) => {
    e.preventDefault();
    if (!user) {
      showToast('Please sign in to post a review.', 'warning');
      return;
    }
    if (comment.trim().length < 3) {
      showToast('Please write at least 3 characters in your review.', 'warning');
      return;
    }

    setSubmitting(true);
    try {
      const res = await reviewsApi.create(id, {
        rating,
        scareLevel,
        title: reviewTitle.trim(),
        comment: comment.trim(),
      });
      const updated = [res.review, ...reviews];
      setReviews(updated);
      const avg = updated.reduce((s, r) => s + r.rating, 0) / updated.length;
      setAvgReviewRating(Number(avg.toFixed(1)));
      setReviewTitle('');
      setComment('');
      showToast('Your review has been etched into the vault.', 'success');
    } catch (err) {
      showToast(getApiErrorMessage(err, 'Failed to submit review.'), 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteReview = async (reviewId) => {
    try {
      await reviewsApi.remove(reviewId);
      const updated = reviews.filter((r) => r.id !== reviewId);
      setReviews(updated);
      const avg = updated.length
        ? updated.reduce((s, r) => s + r.rating, 0) / updated.length
        : 0;
      setAvgReviewRating(Number(avg.toFixed(1)));
      showToast('Review deleted.', 'info');
    } catch (err) {
      showToast(getApiErrorMessage(err, 'Could not delete review.'), 'error');
    }
  };

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-28 pb-16 animate-pulse space-y-8">
        <div className="h-80 rounded-2xl bg-white/5" />
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div className="aspect-[2/3] rounded-xl bg-white/5" />
          <div className="md:col-span-2 space-y-4">
            <div className="h-10 w-2/3 rounded bg-white/10" />
            <div className="h-24 w-full rounded bg-white/5" />
          </div>
        </div>
      </div>
    );
  }

  if (error || !movie) {
    return (
      <div className="min-h-[70vh] flex flex-col items-center justify-center px-4 pt-24 text-center">
        <Skull className="w-14 h-14 text-blood mb-4" />
        <h2 className="font-display text-3xl text-white">Title Vanished Into Thin Air</h2>
        <p className="text-slate-400 mt-2 text-sm">{error || 'Movie not found.'}</p>
        <Link
          to="/browse"
          className="mt-6 px-5 py-2.5 rounded-xl bg-blood hover:bg-blood-hover text-white font-semibold transition"
        >
          Back to Browse
        </Link>
      </div>
    );
  }

  const saved = isInMyList(movie.id);

  return (
    <div className="pb-12">
      {/* Backdrop Banner */}
      <div className="relative min-h-[55vh] flex items-end pt-24 pb-10 overflow-hidden">
        <div className="absolute inset-0">
          <MoviePoster
            src={movie.backdropUrl || movie.posterUrl}
            title={movie.title}
            year={movie.releaseYear}
            className="w-full h-full object-cover opacity-40 scale-105"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#0A0A0F] via-[#0A0A0F]/80 to-[#0A0A0F]/45" />
        </div>

        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-end">
            {/* Poster */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="md:col-span-4 lg:col-span-3"
            >
              <div className="w-52 sm:w-64 md:w-full aspect-[2/3] rounded-xl overflow-hidden border border-white/15 shadow-card">
                <MoviePoster
                  src={movie.posterUrl}
                  title={movie.title}
                  year={movie.releaseYear}
                  className="w-full h-full object-cover"
                />
              </div>
            </motion.div>

            {/* Info */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.08 }}
              className="md:col-span-8 lg:col-span-9 space-y-4"
            >
              <div className="flex flex-wrap items-center gap-2.5">
                {movie.jumpScareWarning && <JumpScareBadge />}
                {movie.playable ? (
                  <span className="px-3 py-1 rounded-full bg-ghost/15 border border-ghost/40 text-ghost text-xs font-semibold uppercase tracking-wider">
                    Public-Domain Full Stream
                  </span>
                ) : (
                  <span className="px-3 py-1 rounded-full bg-white/10 border border-white/15 text-slate-300 text-xs font-medium">
                    TMDB Catalog · Trailer Available
                  </span>
                )}
              </div>

              <h1 className="font-display text-4xl sm:text-5xl lg:text-6xl tracking-wider text-white">
                {movie.title}
              </h1>

              {movie.tagline && (
                <p className="italic text-ghost/90 text-sm sm:text-base">
                  &ldquo;{movie.tagline}&rdquo;
                </p>
              )}

              <div className="flex flex-wrap items-center gap-4 text-sm text-slate-300">
                <span className="inline-flex items-center gap-1 text-amber-300 font-semibold">
                  <Star className="w-4 h-4 fill-amber-400 text-amber-400" />
                  {Number(movie.tmdbRating).toFixed(1)}
                </span>
                <span>{movie.releaseYear}</span>
                <span className="inline-flex items-center gap-1">
                  <Clock className="w-4 h-4 text-slate-400" />
                  {formatRuntime(movie.runtime)}
                </span>
                <span className="uppercase text-xs px-2 py-0.5 rounded bg-white/10">
                  {movie.language}
                </span>
                <FearMeter level={movie.scareRating} size="md" showLabel />
              </div>

              <div className="flex flex-wrap gap-2">
                {(movie.genres || []).map((genre) => (
                  <Link
                    key={genre}
                    to={`/browse?genre=${encodeURIComponent(genre)}`}
                    className="px-3 py-1 rounded-xl bg-white/5 hover:bg-blood border border-white/10 text-xs font-medium text-slate-200 transition"
                  >
                    {genre}
                  </Link>
                ))}
              </div>

              <p className="text-slate-300 leading-relaxed max-w-3xl">{movie.overview}</p>

              <p className="text-xs text-slate-400">
                Directed by <span className="text-slate-200 font-medium">{movie.director}</span>
              </p>

              <div className="flex flex-wrap items-center gap-3 pt-2">
                <Link
                  to={`/watch/${movie.id}`}
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-blood hover:bg-blood-hover text-white font-semibold shadow-blood transition"
                >
                  <Play className="w-5 h-5 fill-current" />
                  <span>{movie.playable ? 'Watch Full Movie' : 'Open Player / Vault'}</span>
                </Link>

                <button
                  type="button"
                  onClick={() => toggleMyList(movie)}
                  className={`inline-flex items-center gap-2 px-5 py-3 rounded-xl border font-semibold transition ${
                    saved
                      ? 'bg-ghost/20 border-ghost text-ghost'
                      : 'bg-white/10 hover:bg-white/15 border-white/20 text-white'
                  }`}
                >
                  {saved ? <Check className="w-5 h-5" /> : <Bookmark className="w-5 h-5" />}
                  <span>{saved ? 'In My List' : 'Add to My List'}</span>
                </button>

                <button
                  type="button"
                  onClick={() => setTrailerOpen(true)}
                  className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-void/70 hover:bg-void border border-ghost/35 text-ghost font-semibold transition"
                >
                  <Film className="w-5 h-5" />
                  <span>Play Trailer</span>
                </button>
              </div>
            </motion.div>
          </div>
        </div>
      </div>

      {/* CAST & REVIEWS */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-8 space-y-12">
        {/* Cast */}
        {movie.cast && movie.cast.length > 0 && (
          <section>
            <h2 className="font-display text-2xl tracking-wider text-white mb-4">
              Featured Cast
            </h2>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3">
              {movie.cast.map((member, idx) => (
                <div
                  key={`${member.name}-${idx}`}
                  className="p-3 rounded-xl bg-[#13101D]/90 border border-white/10 flex items-center gap-3"
                >
                  <div className="w-10 h-10 rounded-lg bg-white/5 border border-white/10 flex items-center justify-center shrink-0 overflow-hidden">
                    {member.profileUrl ? (
                      <img
                        src={member.profileUrl}
                        alt={member.name}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <UserIcon className="w-5 h-5 text-slate-400" />
                    )}
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-white truncate">{member.name}</p>
                    <p className="text-xs text-slate-400 truncate">{member.character}</p>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Similar Movies */}
        {similar.length > 0 && (
          <CarouselRow
            title="Similar Nightmares"
            subtitle="More horror from the same shadow"
            movies={similar}
          />
        )}

        {/* User Reviews */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Review Form */}
          <div className="lg:col-span-5">
            <div className="rounded-xl glass-panel p-6">
              <div className="flex items-center gap-2 mb-4">
                <MessageSquare className="w-5 h-5 text-ghost" />
                <h2 className="font-display text-2xl tracking-wider text-white">
                  Leave a Review
                </h2>
              </div>

              {user ? (
                <form onSubmit={handleSubmitReview} className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs text-slate-400 mb-1.5">
                        Rating (1–5 Stars)
                      </label>
                      <select
                        value={rating}
                        onChange={(e) => setRating(Number(e.target.value))}
                        className="w-full px-3 py-2 rounded-xl bg-void border border-white/15 text-sm text-white focus:border-ghost focus:outline-none"
                      >
                        {[5, 4, 3, 2, 1].map((n) => (
                          <option key={n} value={n}>
                            {n} {n === 1 ? 'Star' : 'Stars'}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs text-slate-400 mb-1.5">
                        Scare Level (1–5 Skulls)
                      </label>
                      <select
                        value={scareLevel}
                        onChange={(e) => setScareLevel(Number(e.target.value))}
                        className="w-full px-3 py-2 rounded-xl bg-void border border-white/15 text-sm text-white focus:border-ghost focus:outline-none"
                      >
                        {[5, 4, 3, 2, 1].map((n) => (
                          <option key={n} value={n}>
                            {n} {n === 1 ? 'Skull' : 'Skulls'}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs text-slate-400 mb-1.5">
                      Headline (optional)
                    </label>
                    <input
                      type="text"
                      value={reviewTitle}
                      onChange={(e) => setReviewTitle(e.target.value)}
                      maxLength={100}
                      placeholder="e.g., Chilling from the first frame"
                      className="w-full px-3.5 py-2 rounded-xl bg-void border border-white/15 text-sm text-white placeholder:text-slate-500 focus:border-ghost focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-xs text-slate-400 mb-1.5">
                      Your Thoughts
                    </label>
                    <textarea
                      rows={4}
                      value={comment}
                      onChange={(e) => setComment(e.target.value)}
                      required
                      placeholder="Share how terrifying it was (spoiler-free please)..."
                      className="w-full px-3.5 py-2.5 rounded-xl bg-void border border-white/15 text-sm text-white placeholder:text-slate-500 focus:border-ghost focus:outline-none resize-none"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={submitting}
                    className="w-full py-2.5 rounded-xl bg-blood hover:bg-blood-hover disabled:opacity-50 text-white font-semibold shadow-blood transition"
                  >
                    {submitting ? 'Publishing...' : 'Submit Review'}
                  </button>
                </form>
              ) : (
                <div className="text-sm text-slate-300 space-y-3">
                  <p>Sign in to share your fear rating and review with fellow horror fans.</p>
                  <Link
                    to="/login"
                    className="inline-block px-5 py-2.5 rounded-xl bg-blood hover:bg-blood-hover text-white font-semibold transition"
                  >
                    Sign In to Review
                  </Link>
                </div>
              )}
            </div>
          </div>

          {/* Reviews List */}
          <div className="lg:col-span-7 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-2xl tracking-wider text-white">
                Audience Screams ({reviews.length})
              </h2>
              {avgReviewRating > 0 && (
                <span className="inline-flex items-center gap-1.5 text-sm text-amber-300 font-semibold">
                  <Star className="w-4 h-4 fill-amber-400 text-amber-400" />
                  {avgReviewRating} / 5 avg
                </span>
              )}
            </div>

            {reviews.length === 0 ? (
              <div className="rounded-xl border border-white/10 bg-white/[0.02] p-8 text-center text-slate-400 text-sm">
                No reviews yet. Be the first to survive and tell the tale.
              </div>
            ) : (
              <div className="space-y-3">
                {reviews.map((rev) => {
                  const canDelete =
                    user &&
                    (rev.user?.id === user.id ||
                      rev.user?._id === user.id ||
                      user.role === 'admin');
                  return (
                    <div
                      key={rev.id}
                      className="rounded-xl bg-[#13101D]/85 border border-white/10 p-5 space-y-2.5"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex items-center gap-3">
                          <div className="w-9 h-9 rounded-lg bg-gradient-to-br from-blood to-purple-900 flex items-center justify-center text-xs font-bold text-white uppercase">
                            {rev.user?.name?.slice(0, 1) || 'G'}
                          </div>
                          <div>
                            <p className="text-sm font-semibold text-white">
                              {rev.user?.name || 'Anonymous Watcher'}
                            </p>
                            <p className="text-[11px] text-slate-500">
                              {new Date(rev.createdAt).toLocaleDateString()}
                            </p>
                          </div>
                        </div>

                        <div className="flex items-center gap-3">
                          <span className="inline-flex items-center gap-1 text-xs font-semibold text-amber-300">
                            <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                            {rev.rating}/5
                          </span>
                          <FearMeter level={rev.scareLevel || rev.rating} />
                          {canDelete && (
                            <button
                              type="button"
                              onClick={() => handleDeleteReview(rev.id)}
                              className="p-1.5 rounded-lg text-slate-400 hover:text-rose-400 hover:bg-white/5 transition"
                              title="Delete review"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          )}
                        </div>
                      </div>

                      {rev.title && (
                        <h4 className="font-semibold text-ghost text-sm">{rev.title}</h4>
                      )}
                      <p className="text-sm text-slate-300 leading-relaxed">{rev.comment}</p>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </section>
      </div>

      <TrailerModal
        isOpen={trailerOpen}
        onClose={() => setTrailerOpen(false)}
        trailerKey={movie.trailerKey}
        title={movie.title}
      />
    </div>
  );
}
