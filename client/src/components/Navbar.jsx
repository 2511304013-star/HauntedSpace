import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Bookmark,
  ChevronDown,
  Ghost,
  LogOut,
  Menu,
  Search,
  Shield,
  User as UserIcon,
  X,
} from 'lucide-react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { HORROR_GENRES } from '../utils/constants';

export default function Navbar() {
  const { user, logout, myList } = useAuth();
  const navigate = useNavigate();
  const [scrolled, setScrolled] = useState(false);
  const [genresOpen, setGenresOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [quickQuery, setQuickQuery] = useState('');

  const genresRef = useRef(null);
  const profileRef = useRef(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (genresRef.current && !genresRef.current.contains(e.target)) {
        setGenresOpen(false);
      }
      if (profileRef.current && !profileRef.current.contains(e.target)) {
        setProfileOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleQuickSearch = (e) => {
    e.preventDefault();
    const q = quickQuery.trim();
    navigate(q ? `/search?q=${encodeURIComponent(q)}` : '/search');
    setMobileOpen(false);
  };

  const navLinkClass = ({ isActive }) =>
    `text-sm font-medium transition-colors ${
      isActive ? 'text-ghost text-glow-cyan' : 'text-slate-300 hover:text-white'
    }`;

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        scrolled
          ? 'bg-[#0A0A0F]/92 backdrop-blur-xl border-b border-white/10 shadow-lg'
          : 'bg-gradient-to-b from-[#0A0A0F]/90 via-[#0A0A0F]/45 to-transparent'
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 sm:h-20 flex items-center justify-between gap-4">
        {/* Brand */}
        <Link to="/" className="flex items-center gap-2.5 shrink-0 group">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-blood to-[#480B27] flex items-center justify-center shadow-blood border border-rose-500/30 group-hover:scale-105 transition">
            <Ghost className="w-5 h-5 text-ghost" />
          </div>
          <span className="font-display text-2xl sm:text-3xl tracking-wider text-white group-hover:text-ghost transition">
            Haunted <span className="text-blood-hover">Space</span>
          </span>
        </Link>

        {/* Desktop Nav */}
        <nav className="hidden lg:flex items-center gap-6">
          <NavLink to="/" end className={navLinkClass}>
            Home
          </NavLink>
          <NavLink to="/browse" className={navLinkClass}>
            Movies
          </NavLink>

          {/* Genres Dropdown */}
          <div className="relative" ref={genresRef}>
            <button
              type="button"
              onClick={() => setGenresOpen((p) => !p)}
              className="inline-flex items-center gap-1 text-sm font-medium text-slate-300 hover:text-white transition"
            >
              <span>Genres</span>
              <ChevronDown
                className={`w-4 h-4 transition-transform ${genresOpen ? 'rotate-180' : ''}`}
              />
            </button>

            <AnimatePresence>
              {genresOpen && (
                <motion.div
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 8 }}
                  className="absolute left-0 mt-3 w-64 rounded-xl glass-panel p-2 grid grid-cols-2 gap-1 shadow-card"
                >
                  {HORROR_GENRES.map((genre) => (
                    <Link
                      key={genre}
                      to={`/browse?genre=${encodeURIComponent(genre)}`}
                      onClick={() => setGenresOpen(false)}
                      className="px-3 py-2 rounded-lg text-xs font-medium text-slate-200 hover:bg-blood/80 hover:text-white transition"
                    >
                      {genre}
                    </Link>
                  ))}
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          <NavLink to="/browse?sort=newest" className="text-sm font-medium text-slate-300 hover:text-white transition">
            New Releases
          </NavLink>
          <NavLink to="/my-list" className={navLinkClass}>
            <span className="inline-flex items-center gap-1.5">
              My List
              {user && myList.length > 0 && (
                <span className="px-1.5 py-0.5 text-[10px] rounded-full bg-blood text-white font-semibold">
                  {myList.length}
                </span>
              )}
            </span>
          </NavLink>
        </nav>

        {/* Right Controls */}
        <div className="flex items-center gap-3">
          <form onSubmit={handleQuickSearch} className="hidden md:flex items-center relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 pointer-events-none" />
            <input
              type="text"
              value={quickQuery}
              onChange={(e) => setQuickQuery(e.target.value)}
              placeholder="Search nightmares..."
              className="w-44 lg:w-56 pl-9 pr-3 py-1.5 rounded-xl bg-white/5 border border-white/10 focus:border-ghost/50 focus:bg-white/10 focus:outline-none text-xs sm:text-sm text-slate-100 placeholder:text-slate-500 transition"
            />
          </form>

          <Link
            to="/search"
            className="md:hidden p-2 rounded-xl text-slate-300 hover:text-white hover:bg-white/10 transition"
            aria-label="Search movies"
          >
            <Search className="w-5 h-5" />
          </Link>

          {/* Profile Menu */}
          {user ? (
            <div className="relative" ref={profileRef}>
              <button
                type="button"
                onClick={() => setProfileOpen((p) => !p)}
                className="flex items-center gap-2 pl-2 pr-2.5 py-1 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 transition"
              >
                <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-blood to-purple-900 flex items-center justify-center text-xs font-bold text-white uppercase overflow-hidden">
                  {user.avatar ? (
                    <img src={user.avatar} alt={user.name} className="w-full h-full object-cover" />
                  ) : (
                    user.name?.slice(0, 1) || 'H'
                  )}
                </div>
                <span className="hidden sm:inline text-xs font-medium text-slate-200 max-w-[100px] truncate">
                  {user.name}
                </span>
                <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
              </button>

              <AnimatePresence>
                {profileOpen && (
                  <motion.div
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 8 }}
                    className="absolute right-0 mt-2.5 w-56 rounded-xl glass-panel p-1.5 shadow-card"
                  >
                    <div className="px-3 py-2 border-b border-white/10 mb-1">
                      <p className="text-sm font-semibold text-white truncate">{user.name}</p>
                      <p className="text-xs text-slate-400 truncate">{user.email}</p>
                    </div>
                    <Link
                      to="/profile"
                      onClick={() => setProfileOpen(false)}
                      className="flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm text-slate-200 hover:bg-white/10 transition"
                    >
                      <UserIcon className="w-4 h-4 text-ghost" />
                      <span>Profile & History</span>
                    </Link>
                    <Link
                      to="/my-list"
                      onClick={() => setProfileOpen(false)}
                      className="flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm text-slate-200 hover:bg-white/10 transition"
                    >
                      <Bookmark className="w-4 h-4 text-ghost" />
                      <span>My List ({myList.length})</span>
                    </Link>
                    {user.role === 'admin' && (
                      <Link
                        to="/profile?tab=admin"
                        onClick={() => setProfileOpen(false)}
                        className="flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm text-amber-300 hover:bg-white/10 transition"
                      >
                        <Shield className="w-4 h-4" />
                        <span>Admin Vault</span>
                      </Link>
                    )}
                    <button
                      type="button"
                      onClick={() => {
                        setProfileOpen(false);
                        logout();
                      }}
                      className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm text-rose-300 hover:bg-blood/25 transition mt-1"
                    >
                      <LogOut className="w-4 h-4" />
                      <span>Sign Out</span>
                    </button>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          ) : (
            <div className="hidden sm:flex items-center gap-2">
              <Link
                to="/login"
                className="px-3.5 py-1.5 rounded-xl text-sm font-medium text-slate-200 hover:text-white hover:bg-white/10 transition"
              >
                Sign In
              </Link>
              <Link
                to="/register"
                className="px-4 py-1.5 rounded-xl text-sm font-semibold bg-blood hover:bg-blood-hover text-white shadow-blood transition"
              >
                Join
              </Link>
            </div>
          )}

          {/* Mobile Menu Toggle */}
          <button
            type="button"
            onClick={() => setMobileOpen((p) => !p)}
            className="lg:hidden p-2 rounded-xl text-slate-300 hover:text-white hover:bg-white/10 transition"
            aria-label="Toggle navigation menu"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="lg:hidden bg-[#0D0A14]/98 backdrop-blur-xl border-b border-white/10 overflow-hidden"
          >
            <div className="px-4 py-4 space-y-3">
              <form onSubmit={handleQuickSearch} className="relative">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={quickQuery}
                  onChange={(e) => setQuickQuery(e.target.value)}
                  placeholder="Search horror movies..."
                  className="w-full pl-9 pr-3 py-2 rounded-xl bg-white/5 border border-white/10 text-sm text-white placeholder:text-slate-500"
                />
              </form>

              <div className="grid grid-cols-2 gap-2 text-sm">
                <Link
                  to="/"
                  onClick={() => setMobileOpen(false)}
                  className="px-3 py-2 rounded-xl bg-white/5 text-slate-200"
                >
                  Home
                </Link>
                <Link
                  to="/browse"
                  onClick={() => setMobileOpen(false)}
                  className="px-3 py-2 rounded-xl bg-white/5 text-slate-200"
                >
                  Movies
                </Link>
                <Link
                  to="/browse?sort=newest"
                  onClick={() => setMobileOpen(false)}
                  className="px-3 py-2 rounded-xl bg-white/5 text-slate-200"
                >
                  New Releases
                </Link>
                <Link
                  to="/my-list"
                  onClick={() => setMobileOpen(false)}
                  className="px-3 py-2 rounded-xl bg-white/5 text-slate-200"
                >
                  My List
                </Link>
              </div>

              <div className="pt-2 border-t border-white/10">
                <p className="text-xs text-slate-400 uppercase tracking-wider mb-2">Genres</p>
                <div className="flex flex-wrap gap-1.5">
                  {HORROR_GENRES.map((genre) => (
                    <Link
                      key={genre}
                      to={`/browse?genre=${encodeURIComponent(genre)}`}
                      onClick={() => setMobileOpen(false)}
                      className="px-2.5 py-1 rounded-lg bg-white/5 text-xs text-slate-300 hover:bg-blood hover:text-white"
                    >
                      {genre}
                    </Link>
                  ))}
                </div>
              </div>

              {!user && (
                <div className="flex gap-2 pt-2">
                  <Link
                    to="/login"
                    onClick={() => setMobileOpen(false)}
                    className="flex-1 text-center py-2 rounded-xl border border-white/15 text-sm text-slate-200"
                  >
                    Sign In
                  </Link>
                  <Link
                    to="/register"
                    onClick={() => setMobileOpen(false)}
                    className="flex-1 text-center py-2 rounded-xl bg-blood text-sm font-semibold text-white"
                  >
                    Join Now
                  </Link>
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
