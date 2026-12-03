import { Ghost } from 'lucide-react';
import { Link } from 'react-router-dom';
import { HORROR_GENRES } from '../utils/constants';

export default function Footer() {
  return (
    <footer className="relative z-10 mt-16 border-t border-white/10 bg-[#07070B]/90 backdrop-blur-md">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 items-start">
          <div>
            <Link to="/" className="inline-flex items-center gap-2.5">
              <Ghost className="w-6 h-6 text-ghost" />
              <span className="font-display text-2xl tracking-wider text-white">
                Haunted <span className="text-blood-hover">Space</span>
              </span>
            </Link>
            <p className="mt-3 font-creepster text-xl tracking-wider text-ghost/90 text-glow-cyan">
              &ldquo;Enter if you dare.&rdquo;
            </p>
            <p className="mt-2 text-xs text-slate-400 max-w-sm leading-relaxed">
              A nocturnal sanctuary for horror devotees. Full-length streaming features public-domain
              cult classics via the Internet Archive alongside metadata & trailers powered by TMDB.
            </p>
          </div>

          <div>
            <h4 className="text-xs font-semibold uppercase tracking-widest text-slate-400 mb-3">
              Explore the Void
            </h4>
            <ul className="space-y-2 text-sm text-slate-300">
              <li>
                <Link to="/browse" className="hover:text-ghost transition">
                  Browse All Horror
                </Link>
              </li>
              <li>
                <Link to="/browse?sort=top_rated" className="hover:text-ghost transition">
                  Top Rated Nightmares
                </Link>
              </li>
              <li>
                <Link to="/search" className="hover:text-ghost transition">
                  Live Search
                </Link>
              </li>
              <li>
                <Link to="/my-list" className="hover:text-ghost transition">
                  My Watchlist
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="text-xs font-semibold uppercase tracking-widest text-slate-400 mb-3">
              Sub-Genres
            </h4>
            <div className="flex flex-wrap gap-1.5">
              {HORROR_GENRES.map((genre) => (
                <Link
                  key={genre}
                  to={`/browse?genre=${encodeURIComponent(genre)}`}
                  className="px-2.5 py-1 rounded-lg bg-white/5 hover:bg-blood/75 text-xs text-slate-300 hover:text-white transition"
                >
                  {genre}
                </Link>
              ))}
            </div>
          </div>
        </div>

        <div className="mt-10 pt-6 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-500">
          <p>&copy; {new Date().getFullYear()} Haunted Space. Only public-domain &amp; licensed streams.</p>
          <p>Metadata &amp; trailers courtesy of TMDB &amp; YouTube.</p>
        </div>
      </div>
    </footer>
  );
}
