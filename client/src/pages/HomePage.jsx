import { useEffect, useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import {
  Bookmark,
  Check,
  Clock,
  Film,
  Flame,
  Play,
  RefreshCw,
  Skull,
  Sparkles,
  Star,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import CarouselRow from '../components/CarouselRow';
import FearMeter from '../components/FearMeter';
import JumpScareBadge from '../components/JumpScareBadge';
import MoviePoster from '../components/MoviePoster';
import { CarouselSkeleton, HeroSkeleton } from '../components/Skeletons';
import TrailerModal from '../components/TrailerModal';
import { useAuth } from '../context/AuthContext';
import { getApiErrorMessage, moviesApi } from '../services/api';
import { formatRuntime, HORROR_GENRES } from '../utils/constants';

export default function HomePage() {
  const { user, watchHistory, isInMyList, toggleMyList } = useAuth();
  const [feed, setFeed] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [trailerOpen, setTrailerOpen] = useState(false);
  const [activeTrailer, setActiveTrailer] = useState({ key: '', title: '' });

  const loadFeed = async () => {
    setLoading(true);
    setError('');
    try {
      const data = await moviesApi.getHomeFeed();
      setFeed(data);
    } catch (err) {
      setError(getApiErrorMessage(err, 'Failed to summon the Haunted Space catalog.'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadFeed();
  }, []);

  const continueWatchingMovies = useMemo(() => {
    return (watchHistory || []).map((item) => ({
      id: item.movieId,
      title: item.movieSnapshot?.title || 'Untitled Nightmare',
      posterUrl: item.movieSnapshot?.posterUrl || '',
      backdropUrl: item.movieSnapshot?.backdropUrl || '',
      releaseYear: item.movieSnapshot?.releaseYear || 1968,
      runtime: item.movieSnapshot?.runtime || 90,
      genres: item.movieSnapshot?.genres || ['Horror'],
      scareRating: item.movieSnapshot?.scareRating || 3,
      tmdbRating: item.movieSnapshot?.tmdbRating || 7.0,
      jumpScareWarning: Boolean(item.movieSnapshot?.jumpScareWarning),
      sourceType: item.movieSnapshot?.sourceType || 'public_domain',
      playable: item.movieSnapshot?.sourceType !== 'tmdb',
    }));
  }, [watchHistory]);

  const progressMap = useMemo(() => {
    const map = {};
    (watchHistory || []).forEach((item) => {
      map[item.movieId] = item.percentage || 0;
    });
    return map;
  }, [watchHistory]);

  const openTrailer = (movie) => {
    setActiveTrailer({ key: movie?.trailerKey || '', title: movie?.title || '' });
    setTrailerOpen(true);
  };

  if (loading) {
    return (
      <div className="pb-12">
        <HeroSkeleton />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-8 space-y-6">
          <CarouselSkeleton />
          <CarouselSkeleton />
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-[75vh] flex flex-col items-center justify-center px-4 text-center pt-20">
        <Skull className="w-14 h-14 text-blood mb-4" />
        <h2 className="font-display text-3xl text-white">The Signal Was Lost</h2>
        <p className="text-slate-400 mt-2 max-w-md text-sm">{error}</p>
        <button
          onClick={loadFeed}
          className="mt-6 inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-blood hover:bg-blood-hover text-white font-semibold shadow-blood transition"
        >
          <RefreshCw className="w-4 h-4" />
          Retry Connection
        </button>
      </div>
    );
  }

  const featured = feed?.featured;
  const scariestPick = feed?.scariestPick;
  const carousels = feed?.carousels || {};
  const featuredSaved = featured ? isInMyList(featured.id) : false;

  return (
    <div className="pb-8">
      {/* HERO BANNER */}
      {featured && (
        <section className="relative min-h-[78vh] max-h-[820px] flex items-end overflow-hidden pt-24 pb-14">
          <div className="absolute inset-0">
            <MoviePoster
              src={featured.backdropUrl || featured.posterUrl}
              title={featured.title}
              year={featured.releaseYear}
              className="w-full h-full object-cover object-center scale-105 opacity-55"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#0A0A0F] via-[#0A0A0F]/65 to-[#0A0A0F]/35" />
            <div className="absolute inset-0 bg-gradient-to-r from-[#0A0A0F] via-[#0A0A0F]/75 to-transparent" />
          </div>

          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55 }}
            className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full"
          >
            <div className="max-w-2xl">
              <div className="flex flex-wrap items-center gap-2.5 mb-4">
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-ghost/15 border border-ghost/35 text-ghost text-xs font-semibold tracking-wider uppercase">
                  <Sparkles className="w-3.5 h-3.5" />
                  Featured Nightmare
                </span>
                {featured.jumpScareWarning && <JumpScareBadge />}
              </div>

              <h1 className="font-display text-4xl sm:text-6xl lg:text-7xl tracking-wider text-white text-glow-blood leading-none">
                {featured.title}
              </h1>

              <div className="flex flex-wrap items-center gap-4 text-xs sm:text-sm text-slate-300 mt-4">
                <span className="inline-flex items-center gap-1 text-amber-300 font-semibold">
                  <Star className="w-4 h-4 fill-amber-400 text-amber-400" />
                  {Number(featured.tmdbRating).toFixed(1)}
                </span>
                <span>{featured.releaseYear}</span>
                <span className="inline-flex items-center gap-1">
                  <Clock className="w-4 h-4 text-slate-400" />
                  {formatRuntime(featured.runtime)}
                </span>
                <FearMeter level={featured.scareRating} showLabel />
              </div>

              <p className="mt-4 text-sm sm:text-base text-slate-300 leading-relaxed line-clamp-3">
                {featured.overview}
              </p>

              <div className="flex flex-wrap items-center gap-3 mt-7">
                <Link
                  to={`/watch/${featured.id}`}
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-blood hover:bg-blood-hover text-white font-semibold shadow-blood transition transform hover:scale-[1.02]"
                >
                  <Play className="w-5 h-5 fill-current" />
                  <span>Watch Now</span>
                </Link>

                <button
                  type="button"
                  onClick={() => toggleMyList(featured)}
                  className={`inline-flex items-center gap-2 px-5 py-3 rounded-xl border font-semibold transition ${
                    featuredSaved
                      ? 'bg-ghost/20 border-ghost text-ghost'
                      : 'bg-white/10 hover:bg-white/15 border-white/20 text-white'
                  }`}
                >
                  {featuredSaved ? (
                    <>
                      <Check className="w-5 h-5" />
                      <span>In My List</span>
                    </>
                  ) : (
                    <>
                      <Bookmark className="w-5 h-5" />
                      <span>Add to My List</span>
                    </>
                  )}
                </button>

                <button
                  type="button"
                  onClick={() => openTrailer(featured)}
                  className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-void/70 hover:bg-void border border-ghost/30 text-ghost font-semibold transition"
                >
                  <Film className="w-5 h-5" />
                  <span>Play Trailer</span>
                </button>
              </div>
            </div>
          </motion.div>
        </section>
      )}

      {/* MAIN CONTENT */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
        {/* GENRE CHIPS */}
        <section className="pt-2">
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-xs font-semibold uppercase tracking-[0.2em] text-slate-400">
              Explore By Fear
            </h2>
          </div>
          <div className="flex flex-wrap gap-2.5">
            {HORROR_GENRES.map((genre) => (
              <Link
                key={genre}
                to={`/browse?genre=${encodeURIComponent(genre)}`}
                className="px-4 py-2 rounded-xl bg-[#141020] hover:bg-blood border border-white/10 hover:border-rose-400/50 text-xs sm:text-sm font-medium text-slate-200 hover:text-white shadow-sm hover:shadow-blood transition-all"
              >
                {genre}
              </Link>
            ))}
          </div>
        </section>

        {/* CONTINUE WATCHING */}
        {user && continueWatchingMovies.length > 0 && (
          <CarouselRow
            title="Continue Watching"
            subtitle="Pick up right where the nightmare left off"
            movies={continueWatchingMovies}
            progressMap={progressMap}
            viewAllTo="/profile"
          />
        )}

        {/* TRENDING NIGHTMARES */}
        <CarouselRow
          title="Trending Nightmares"
          subtitle="What midnight watchers are streaming right now"
          movies={carousels.trending}
          viewAllTo="/browse?sort=trending"
        />

        {/* SCARIEST PICK OF THE WEEK SPOTLIGHT */}
        {scariestPick && (
          <motion.section
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.45 }}
            className="my-8 relative rounded-xl overflow-hidden border border-blood/40 bg-gradient-to-br from-[#1A0D19] via-[#100C1A] to-[#0A0A0F] shadow-blood"
          >
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center p-6 sm:p-8 lg:p-10">
              <div className="lg:col-span-4 flex justify-center">
                <Link
                  to={`/movie/${scariestPick.id}`}
                  className="block w-52 sm:w-64 aspect-[2/3] rounded-xl overflow-hidden border border-white/15 shadow-card hover:scale-[1.02] transition"
                >
                  <MoviePoster
                    src={scariestPick.posterUrl}
                    title={scariestPick.title}
                    year={scariestPick.releaseYear}
                    className="w-full h-full object-cover"
                  />
                </Link>
              </div>

              <div className="lg:col-span-8 space-y-4">
                <div className="flex flex-wrap items-center gap-3">
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blood/25 border border-blood/60 text-rose-200 text-xs font-semibold uppercase tracking-widest">
                    <Flame className="w-3.5 h-3.5 text-rose-400" />
                    Scariest Pick of the Week
                  </span>
                  {scariestPick.jumpScareWarning && <JumpScareBadge />}
                </div>

                <h2 className="font-display text-3xl sm:text-5xl tracking-wider text-white">
                  {scariestPick.title}
                </h2>

                <div className="p-4 rounded-xl bg-black/40 border border-white/10 inline-flex flex-col sm:flex-row sm:items-center gap-3">
                  <span className="text-xs uppercase tracking-widest text-slate-400 font-semibold">
                    Skull Fear Meter:
                  </span>
                  <FearMeter level={scariestPick.scareRating || 5} size="lg" showLabel />
                </div>

                <p className="text-slate-300 text-sm sm:text-base leading-relaxed max-w-2xl">
                  {scariestPick.overview}
                </p>

                <div className="flex flex-wrap items-center gap-3 pt-2">
                  <Link
                    to={`/watch/${scariestPick.id}`}
                    className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-blood hover:bg-blood-hover text-white font-semibold shadow-blood transition"
                  >
                    <Play className="w-4 h-4 fill-current" />
                    <span>Stream Full Nightmare</span>
                  </Link>
                  <Link
                    to={`/movie/${scariestPick.id}`}
                    className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-white/10 hover:bg-white/15 border border-white/15 text-white font-semibold transition"
                  >
                    View Details
                  </Link>
                </div>
              </div>
            </div>
          </motion.section>
        )}

        {/* NEW RELEASES */}
        <CarouselRow
          title="New Releases"
          subtitle="Fresh transmissions from the dark cosmos"
          movies={carousels.newReleases}
          viewAllTo="/browse?sort=newest"
        />

        {/* TOP RATED */}
        <CarouselRow
          title="Top Rated"
          subtitle="Critically acclaimed nightmares and terror milestones"
          movies={carousels.topRated}
          viewAllTo="/browse?sort=top_rated"
        />

        {/* CLASSIC HORROR */}
        <CarouselRow
          title="Classic Horror"
          subtitle="Restored public-domain legends from the Internet Archive"
          movies={carousels.classicHorror}
          viewAllTo="/browse"
        />

        {/* HIDDEN GEMS */}
        <CarouselRow
          title="Hidden Gems"
          subtitle="Cult oddities and atmospheric deep cuts"
          movies={carousels.hiddenGems}
          viewAllTo="/browse?sort=scariest"
        />
      </div>

      <TrailerModal
        isOpen={trailerOpen}
        onClose={() => setTrailerOpen(false)}
        trailerKey={activeTrailer.key}
        title={activeTrailer.title}
      />
    </div>
  );
}
