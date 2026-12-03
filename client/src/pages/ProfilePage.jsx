import { useEffect, useState } from 'react';
import {
  Clock,
  Film,
  Play,
  Plus,
  Save,
  Shield,
  Trash2,
  User as UserIcon,
} from 'lucide-react';
import { Link, useSearchParams } from 'react-router-dom';
import MoviePoster from '../components/MoviePoster';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { getApiErrorMessage, moviesApi } from '../services/api';
import { formatDuration, HORROR_GENRES } from '../utils/constants';

export default function ProfilePage() {
  const { user, watchHistory, updateProfile } = useAuth();
  const { showToast } = useToast();
  const [searchParams, setSearchParams] = useSearchParams();

  const initialTab = searchParams.get('tab') || 'history';
  const [activeTab, setActiveTab] = useState(initialTab);

  // Edit profile state
  const [name, setName] = useState(user?.name || '');
  const [avatar, setAvatar] = useState(user?.avatar || '');
  const [bio, setBio] = useState(user?.bio || '');
  const [savingProfile, setSavingProfile] = useState(false);

  // Admin state
  const [vaultMovies, setVaultMovies] = useState([]);
  const [loadingVault, setLoadingVault] = useState(false);
  const [newMovie, setNewMovie] = useState({
    title: '',
    releaseYear: 1968,
    runtime: 90,
    overview: '',
    posterUrl: '',
    videoUrl: '',
    trailerKey: '',
    genres: ['Supernatural'],
    scareRating: 4,
    jumpScareWarning: false,
    sourceType: 'public_domain',
  });
  const [creatingMovie, setCreatingMovie] = useState(false);

  useEffect(() => {
    setName(user?.name || '');
    setAvatar(user?.avatar || '');
    setBio(user?.bio || '');
  }, [user]);

  useEffect(() => {
    const tabParam = searchParams.get('tab');
    if (tabParam) setActiveTab(tabParam);
  }, [searchParams]);

  const loadVaultMovies = async () => {
    setLoadingVault(true);
    try {
      const data = await moviesApi.getMovies({ limit: 40 });
      setVaultMovies((data.movies || []).filter((m) => m.sourceType !== 'tmdb'));
    } catch {
      // Ignore
    } finally {
      setLoadingVault(false);
    }
  };

  useEffect(() => {
    if (activeTab === 'admin' && user?.role === 'admin') {
      loadVaultMovies();
    }
  }, [activeTab, user]);

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    if (name.trim().length < 2) {
      showToast('Name must be at least 2 characters.', 'warning');
      return;
    }
    setSavingProfile(true);
    try {
      await updateProfile({
        name: name.trim(),
        avatar: avatar.trim(),
        bio: bio.trim(),
      });
    } catch (err) {
      showToast(getApiErrorMessage(err, 'Failed to update profile.'), 'error');
    } finally {
      setSavingProfile(false);
    }
  };

  const handleCreateMovie = async (e) => {
    e.preventDefault();
    setCreatingMovie(true);
    try {
      const res = await moviesApi.create(newMovie);
      setVaultMovies((prev) => [res.movie, ...prev]);
      setNewMovie({
        title: '',
        releaseYear: 1968,
        runtime: 90,
        overview: '',
        posterUrl: '',
        videoUrl: '',
        trailerKey: '',
        genres: ['Supernatural'],
        scareRating: 4,
        jumpScareWarning: false,
        sourceType: 'public_domain',
      });
      showToast(`Added "${res.movie.title}" to Haunted Space.`, 'success');
    } catch (err) {
      showToast(getApiErrorMessage(err, 'Could not add movie.'), 'error');
    } finally {
      setCreatingMovie(false);
    }
  };

  const handleDeleteMovie = async (movieId, title) => {
    try {
      await moviesApi.remove(movieId);
      setVaultMovies((prev) => prev.filter((m) => m.id !== movieId));
      showToast(`Removed "${title}".`, 'info');
    } catch (err) {
      showToast(getApiErrorMessage(err, 'Could not delete movie.'), 'error');
    }
  };

  const switchTab = (tab) => {
    setActiveTab(tab);
    setSearchParams(tab === 'history' ? {} : { tab });
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-24 pb-16 space-y-8">
      {/* Header Card */}
      <div className="rounded-xl glass-panel p-6 sm:p-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
        <div className="flex items-center gap-4">
          <div className="w-16 h-16 rounded-xl bg-gradient-to-br from-blood to-purple-900 border border-white/15 flex items-center justify-center text-2xl font-bold text-white uppercase overflow-hidden shadow-blood">
            {user?.avatar ? (
              <img src={user.avatar} alt={user.name} className="w-full h-full object-cover" />
            ) : (
              user?.name?.slice(0, 1) || 'H'
            )}
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="font-display text-3xl tracking-wider text-white">{user?.name}</h1>
              {user?.role === 'admin' && (
                <span className="px-2.5 py-0.5 rounded-full bg-amber-400/20 border border-amber-400/40 text-amber-300 text-[11px] font-semibold uppercase">
                  Admin
                </span>
              )}
            </div>
            <p className="text-xs text-slate-400">{user?.email}</p>
            <p className="text-sm text-slate-300 mt-1">{user?.bio}</p>
          </div>
        </div>

        {/* Tabs */}
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => switchTab('history')}
            className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition ${
              activeTab === 'history'
                ? 'bg-blood text-white shadow-blood'
                : 'bg-white/5 text-slate-300 hover:bg-white/10'
            }`}
          >
            <Clock className="w-4 h-4" />
            Watch History ({watchHistory.length})
          </button>

          <button
            type="button"
            onClick={() => switchTab('edit')}
            className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition ${
              activeTab === 'edit'
                ? 'bg-blood text-white shadow-blood'
                : 'bg-white/5 text-slate-300 hover:bg-white/10'
            }`}
          >
            <UserIcon className="w-4 h-4" />
            Edit Profile
          </button>

          {user?.role === 'admin' && (
            <button
              type="button"
              onClick={() => switchTab('admin')}
              className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition ${
                activeTab === 'admin'
                  ? 'bg-amber-500 text-void shadow-lg'
                  : 'bg-white/5 text-amber-300 hover:bg-white/10'
              }`}
            >
              <Shield className="w-4 h-4" />
              Admin Vault
            </button>
          )}
        </div>
      </div>

      {/* WATCH HISTORY TAB */}
      {activeTab === 'history' && (
        <div className="space-y-4">
          <h2 className="font-display text-2xl tracking-wider text-white">Watch History</h2>
          {watchHistory.length === 0 ? (
            <div className="rounded-xl border border-white/10 bg-white/[0.02] p-10 text-center space-y-3">
              <Film className="w-10 h-10 text-slate-500 mx-auto" />
              <p className="text-slate-300 text-sm">You haven&apos;t watched any horrors yet.</p>
              <Link
                to="/browse"
                className="inline-block px-4 py-2 rounded-xl bg-blood text-white text-xs font-semibold"
              >
                Start Watching
              </Link>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {watchHistory.map((item) => (
                <div
                  key={item.id || item.movieId}
                  className="rounded-xl bg-[#13101D]/90 border border-white/10 p-4 flex gap-4 items-center"
                >
                  <Link
                    to={`/movie/${item.movieId}`}
                    className="w-20 aspect-[2/3] rounded-lg overflow-hidden shrink-0 border border-white/10"
                  >
                    <MoviePoster
                      src={item.movieSnapshot?.posterUrl}
                      title={item.movieSnapshot?.title}
                      year={item.movieSnapshot?.releaseYear}
                      className="w-full h-full object-cover"
                    />
                  </Link>

                  <div className="flex-1 min-w-0 space-y-2">
                    <Link
                      to={`/movie/${item.movieId}`}
                      className="font-semibold text-white hover:text-ghost transition line-clamp-1"
                    >
                      {item.movieSnapshot?.title}
                    </Link>

                    <div className="text-xs text-slate-400 flex items-center justify-between">
                      <span>
                        {formatDuration(item.progressSeconds)} /{' '}
                        {formatDuration(item.durationSeconds)}
                      </span>
                      <span className="text-ghost font-medium">{item.percentage}%</span>
                    </div>

                    <div className="w-full h-1.5 rounded-full bg-white/10 overflow-hidden">
                      <div
                        className="h-full bg-gradient-to-r from-blood to-rose-400"
                        style={{ width: `${Math.min(100, item.percentage || 0)}%` }}
                      />
                    </div>

                    <div className="flex items-center justify-between pt-1">
                      <span className="text-[11px] text-slate-500">
                        {new Date(item.lastWatchedAt).toLocaleDateString()}
                      </span>
                      <Link
                        to={`/watch/${item.movieId}`}
                        className="inline-flex items-center gap-1 px-3 py-1 rounded-lg bg-blood hover:bg-blood-hover text-white text-xs font-semibold transition"
                      >
                        <Play className="w-3 h-3 fill-current" />
                        {item.completed ? 'Rewatch' : 'Resume'}
                      </Link>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* EDIT PROFILE TAB */}
      {activeTab === 'edit' && (
        <div className="max-w-xl rounded-xl glass-panel p-6 sm:p-8">
          <h2 className="font-display text-2xl tracking-wider text-white mb-5">Edit Profile</h2>
          <form onSubmit={handleSaveProfile} className="space-y-4">
            <div>
              <label className="block text-xs text-slate-300 mb-1.5">Display Name</label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
                minLength={2}
                className="w-full px-3.5 py-2.5 rounded-xl bg-void border border-white/15 focus:border-ghost focus:outline-none text-sm text-white"
              />
            </div>

            <div>
              <label className="block text-xs text-slate-300 mb-1.5">
                Avatar Image URL (optional)
              </label>
              <input
                type="url"
                value={avatar}
                onChange={(e) => setAvatar(e.target.value)}
                placeholder="https://..."
                className="w-full px-3.5 py-2.5 rounded-xl bg-void border border-white/15 focus:border-ghost focus:outline-none text-sm text-white"
              />
            </div>

            <div>
              <label className="block text-xs text-slate-300 mb-1.5">Bio</label>
              <textarea
                rows={3}
                value={bio}
                onChange={(e) => setBio(e.target.value)}
                maxLength={240}
                className="w-full px-3.5 py-2.5 rounded-xl bg-void border border-white/15 focus:border-ghost focus:outline-none text-sm text-white resize-none"
              />
            </div>

            <button
              type="submit"
              disabled={savingProfile}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-blood hover:bg-blood-hover disabled:opacity-50 text-white font-semibold shadow-blood transition"
            >
              <Save className="w-4 h-4" />
              {savingProfile ? 'Saving...' : 'Save Changes'}
            </button>
          </form>
        </div>
      )}

      {/* ADMIN VAULT TAB */}
      {activeTab === 'admin' && user?.role === 'admin' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          <div className="lg:col-span-5 rounded-xl glass-panel p-6">
            <h2 className="font-display text-2xl tracking-wider text-white mb-4 flex items-center gap-2">
              <Plus className="w-5 h-5 text-ghost" />
              Add Public-Domain / Custom Title
            </h2>
            <form onSubmit={handleCreateMovie} className="space-y-3 text-sm">
              <input
                type="text"
                required
                placeholder="Title"
                value={newMovie.title}
                onChange={(e) => setNewMovie({ ...newMovie, title: e.target.value })}
                className="w-full px-3.5 py-2 rounded-xl bg-void border border-white/15 text-white"
              />
              <div className="grid grid-cols-2 gap-3">
                <input
                  type="number"
                  required
                  min={1895}
                  max={2100}
                  placeholder="Year"
                  value={newMovie.releaseYear}
                  onChange={(e) =>
                    setNewMovie({ ...newMovie, releaseYear: Number(e.target.value) })
                  }
                  className="w-full px-3.5 py-2 rounded-xl bg-void border border-white/15 text-white"
                />
                <input
                  type="number"
                  required
                  min={1}
                  placeholder="Runtime (min)"
                  value={newMovie.runtime}
                  onChange={(e) => setNewMovie({ ...newMovie, runtime: Number(e.target.value) })}
                  className="w-full px-3.5 py-2 rounded-xl bg-void border border-white/15 text-white"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <select
                  value={newMovie.genres[0]}
                  onChange={(e) => setNewMovie({ ...newMovie, genres: [e.target.value] })}
                  className="w-full px-3 py-2 rounded-xl bg-void border border-white/15 text-white"
                >
                  {HORROR_GENRES.map((g) => (
                    <option key={g} value={g}>
                      {g}
                    </option>
                  ))}
                </select>
                <select
                  value={newMovie.scareRating}
                  onChange={(e) =>
                    setNewMovie({ ...newMovie, scareRating: Number(e.target.value) })
                  }
                  className="w-full px-3 py-2 rounded-xl bg-void border border-white/15 text-white"
                >
                  {[1, 2, 3, 4, 5].map((n) => (
                    <option key={n} value={n}>
                      Fear Level: {n}/5
                    </option>
                  ))}
                </select>
              </div>
              <input
                type="url"
                placeholder="Poster URL"
                value={newMovie.posterUrl}
                onChange={(e) => setNewMovie({ ...newMovie, posterUrl: e.target.value })}
                className="w-full px-3.5 py-2 rounded-xl bg-void border border-white/15 text-white"
              />
              <input
                type="url"
                placeholder="Public-Domain MP4 Video URL (Internet Archive)"
                value={newMovie.videoUrl}
                onChange={(e) => setNewMovie({ ...newMovie, videoUrl: e.target.value })}
                className="w-full px-3.5 py-2 rounded-xl bg-void border border-white/15 text-white"
              />
              <input
                type="text"
                placeholder="YouTube Trailer Key (e.g. H91BxkBXttE)"
                value={newMovie.trailerKey}
                onChange={(e) => setNewMovie({ ...newMovie, trailerKey: e.target.value })}
                className="w-full px-3.5 py-2 rounded-xl bg-void border border-white/15 text-white"
              />
              <textarea
                rows={3}
                required
                minLength={10}
                placeholder="Synopsis..."
                value={newMovie.overview}
                onChange={(e) => setNewMovie({ ...newMovie, overview: e.target.value })}
                className="w-full px-3.5 py-2 rounded-xl bg-void border border-white/15 text-white resize-none"
              />
              <label className="flex items-center gap-2 text-xs text-slate-300">
                <input
                  type="checkbox"
                  checked={newMovie.jumpScareWarning}
                  onChange={(e) =>
                    setNewMovie({ ...newMovie, jumpScareWarning: e.target.checked })
                  }
                  className="accent-[#B3122D]"
                />
                Include Jump-Scare Warning Badge
              </label>
              <button
                type="submit"
                disabled={creatingMovie}
                className="w-full py-2.5 rounded-xl bg-blood hover:bg-blood-hover text-white font-semibold shadow-blood transition"
              >
                {creatingMovie ? 'Adding...' : 'Publish to Vault'}
              </button>
            </form>
          </div>

          <div className="lg:col-span-7 space-y-3">
            <h2 className="font-display text-2xl tracking-wider text-white">
              Vault Catalog ({vaultMovies.length})
            </h2>
            {loadingVault ? (
              <p className="text-sm text-slate-400">Loading vault titles...</p>
            ) : (
              <div className="space-y-2.5 max-h-[540px] overflow-y-auto pr-1">
                {vaultMovies.map((m) => (
                  <div
                    key={m.id}
                    className="rounded-xl bg-[#13101D] border border-white/10 p-3 flex items-center justify-between gap-3"
                  >
                    <div className="min-w-0">
                      <Link
                        to={`/movie/${m.id}`}
                        className="font-semibold text-sm text-white hover:text-ghost truncate block"
                      >
                        {m.title} ({m.releaseYear})
                      </Link>
                      <p className="text-xs text-slate-400">
                        {m.sourceType} · {(m.genres || []).join(', ')}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleDeleteMovie(m.id, m.title)}
                      className="p-2 rounded-lg text-slate-400 hover:text-rose-400 hover:bg-white/5 transition"
                      title="Delete title"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
