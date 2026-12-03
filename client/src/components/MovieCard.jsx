import { motion } from 'framer-motion';
import { Bookmark, Check, Play, Star } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import FearMeter from './FearMeter';
import JumpScareBadge from './JumpScareBadge';
import MoviePoster from './MoviePoster';

export default function MovieCard({ movie, progressPercent = null }) {
  const { isInMyList, toggleMyList } = useAuth();
  const saved = isInMyList(movie.id);

  const handleToggleList = (e) => {
    e.preventDefault();
    e.stopPropagation();
    toggleMyList(movie);
  };

  return (
    <motion.div
      whileHover={{ y: -6, scale: 1.02 }}
      transition={{ duration: 0.22, ease: 'easeOut' }}
      className="group relative rounded-xl bg-[#13101D]/90 border border-white/10 hover:border-ghost/45 overflow-hidden shadow-card hover:shadow-cyan transition-all flex flex-col"
    >
      <Link to={`/movie/${movie.id}`} className="block relative aspect-[2/3] overflow-hidden">
        <MoviePoster
          src={movie.posterUrl}
          title={movie.title}
          year={movie.releaseYear}
          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
        />

        {/* Gradient vignette */}
        <div className="absolute inset-0 bg-gradient-to-t from-[#0A0A0F] via-transparent to-black/40 opacity-90" />

        {/* Top Badges */}
        <div className="absolute top-2.5 left-2.5 right-2.5 flex items-start justify-between gap-1.5 pointer-events-none">
          {movie.jumpScareWarning ? <JumpScareBadge compact /> : <span />}
          {movie.playable && (
            <span className="px-2 py-0.5 rounded-full bg-void/85 border border-ghost/45 text-ghost text-[10px] font-semibold tracking-wider uppercase backdrop-blur-sm">
              Full Film
            </span>
          )}
        </div>

        {/* Hover Quick Actions */}
        <div className="absolute inset-0 flex items-center justify-center gap-2.5 opacity-0 group-hover:opacity-100 transition-opacity duration-200 bg-black/45 backdrop-blur-[2px]">
          <Link
            to={`/watch/${movie.id}`}
            onClick={(e) => e.stopPropagation()}
            className="flex items-center justify-center w-11 h-11 rounded-full bg-blood hover:bg-blood-hover text-white shadow-blood transition transform hover:scale-110"
            title={movie.playable ? 'Watch Full Movie' : 'Watch Trailer / Vault'}
          >
            <Play className="w-5 h-5 fill-current ml-0.5" />
          </Link>
          <button
            onClick={handleToggleList}
            className={`flex items-center justify-center w-10 h-10 rounded-full border backdrop-blur-md transition transform hover:scale-110 ${
              saved
                ? 'bg-ghost text-void border-ghost'
                : 'bg-void/80 text-white border-white/25 hover:border-ghost'
            }`}
            title={saved ? 'Remove from My List' : 'Add to My List'}
          >
            {saved ? <Check className="w-4 h-4" /> : <Bookmark className="w-4 h-4" />}
          </button>
        </div>

        {/* Continue Watching Progress Bar */}
        {typeof progressPercent === 'number' && progressPercent > 0 && (
          <div className="absolute bottom-0 left-0 right-0 h-1.5 bg-black/75">
            <div
              className="h-full bg-gradient-to-r from-blood to-rose-400 transition-all"
              style={{ width: `${Math.min(100, progressPercent)}%` }}
            />
          </div>
        )}
      </Link>

      {/* Card Body */}
      <div className="p-3 flex flex-col gap-1.5 flex-1 justify-between">
        <div>
          <Link
            to={`/movie/${movie.id}`}
            className="font-semibold text-sm text-slate-100 hover:text-ghost transition line-clamp-1"
          >
            {movie.title}
          </Link>
          <div className="flex items-center justify-between text-xs text-slate-400 mt-1">
            <span>{movie.releaseYear}</span>
            <span className="inline-flex items-center gap-1 text-amber-300 font-medium">
              <Star className="w-3 h-3 fill-amber-400 text-amber-400" />
              {Number(movie.tmdbRating || 7.0).toFixed(1)}
            </span>
          </div>
        </div>

        <div className="flex items-center justify-between pt-1.5 border-t border-white/5">
          <FearMeter level={movie.scareRating || 3} />
          <span className="text-[11px] text-slate-400 truncate max-w-[95px]">
            {(movie.genres || ['Horror'])[0]}
          </span>
        </div>
      </div>
    </motion.div>
  );
}
