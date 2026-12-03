import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  Captions,
  ChevronRight,
  Film,
  Gauge,
  Maximize,
  Minimize,
  Pause,
  Play,
  Settings,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import FearMeter from '../components/FearMeter';
import JumpScareBadge from '../components/JumpScareBadge';
import MoviePoster from '../components/MoviePoster';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { getApiErrorMessage, historyApi, moviesApi } from '../services/api';
import { formatDuration } from '../utils/constants';

const SPEEDS = [0.5, 0.75, 1, 1.25, 1.5, 2];

export default function WatchPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user, loadUserCollections } = useAuth();
  const { showToast } = useToast();

  const containerRef = useRef(null);
  const videoRef = useRef(null);
  const latestProgressRef = useRef({ time: 0, duration: 0 });

  const [movie, setMovie] = useState(null);
  const [nextMovies, setNextMovies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Player state
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolume] = useState(0.85);
  const [muted, setMuted] = useState(false);
  const [playbackRate, setPlaybackRate] = useState(1);
  const [subtitlesOn, setSubtitlesOn] = useState(true);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [activeQuality, setActiveQuality] = useState(0);
  const [openMenu, setOpenMenu] = useState(null); // 'speed' | 'quality' | null
  const [videoError, setVideoError] = useState(false);
  const [showNextOverlay, setShowNextOverlay] = useState(false);
  const [savedOffset, setSavedOffset] = useState(0);
  const [lastSyncedAt, setLastSyncedAt] = useState(null);

  const loadWatchData = useCallback(async () => {
    setLoading(true);
    setError('');
    setVideoError(false);
    setShowNextOverlay(false);
    try {
      const res = await moviesApi.getById(id);
      setMovie(res.movie);
      const candidates = [...(res.nextUp || []), ...(res.similar || [])].filter(
        (m) => m.id !== res.movie.id
      );
      setNextMovies(candidates.slice(0, 6));

      if (user) {
        try {
          const histRes = await historyApi.getByMovie(res.movie.id);
          if (histRes.history && !histRes.history.completed && histRes.history.progressSeconds > 5) {
            setSavedOffset(histRes.history.progressSeconds);
          } else {
            setSavedOffset(0);
          }
        } catch {
          setSavedOffset(0);
        }
      }
    } catch (err) {
      setError(getApiErrorMessage(err, 'Unable to load stream.'));
    } finally {
      setLoading(false);
    }
  }, [id, user]);

  useEffect(() => {
    loadWatchData();
  }, [loadWatchData]);

  const qualitySources = useMemo(() => {
    if (!movie?.videoUrl) return [];
    if (movie.videoSources && movie.videoSources.length > 0) {
      return movie.videoSources;
    }
    return [
      { label: 'Auto (Archive MP4)', url: movie.videoUrl },
      { label: '480p', url: movie.videoUrl },
    ];
  }, [movie]);

  const activeVideoUrl = qualitySources[activeQuality]?.url || movie?.videoUrl || '';

  const persistProgress = useCallback(
    async (timeOverride, durOverride) => {
      if (!user || !movie || !movie.videoUrl) return;
      const vid = videoRef.current;
      const prog = timeOverride ?? (vid ? vid.currentTime : currentTime);
      const dur = durOverride ?? (vid && vid.duration ? vid.duration : duration);
      if (!prog || prog < 1) return;

      try {
        await historyApi.saveProgress({
          movie,
          progressSeconds: Math.floor(prog),
          durationSeconds: Math.floor(dur || (movie.runtime || 90) * 60),
        });
        setLastSyncedAt(new Date());
      } catch {
        // Silent background progress sync
      }
    },
    [user, movie, currentTime, duration]
  );

  // Save watch progress every 10 seconds while playing
  useEffect(() => {
    if (!isPlaying || !user || !movie?.videoUrl) return undefined;
    const interval = setInterval(() => {
      persistProgress();
    }, 10000);
    return () => clearInterval(interval);
  }, [isPlaying, user, movie, persistProgress]);

  // Save on unmount
  useEffect(() => {
    return () => {
      if (user && movie?.videoUrl) {
        const { time, duration: dur } = latestProgressRef.current;
        if (time >= 1) {
          historyApi
            .saveProgress({
              movie,
              progressSeconds: Math.floor(time),
              durationSeconds: Math.floor(dur || (movie.runtime || 90) * 60),
            })
            .catch(() => {})
            .finally(() => loadUserCollections());
        } else {
          loadUserCollections();
        }
      }
    };
  }, [user, movie, loadUserCollections]);

  // Subtitles track toggle
  useEffect(() => {
    const vid = videoRef.current;
    if (!vid || !vid.textTracks || vid.textTracks.length === 0) return;
    vid.textTracks[0].mode = subtitlesOn ? 'showing' : 'hidden';
  }, [subtitlesOn, activeVideoUrl]);

  // Fullscreen listener
  useEffect(() => {
    const onFsChange = () => {
      setIsFullscreen(Boolean(document.fullscreenElement));
    };
    document.addEventListener('fullscreenchange', onFsChange);
    return () => document.removeEventListener('fullscreenchange', onFsChange);
  }, []);

  const togglePlay = useCallback(() => {
    const vid = videoRef.current;
    if (!vid) return;
    if (vid.paused) {
      vid.play().catch(() => {});
    } else {
      vid.pause();
      persistProgress();
    }
  }, [persistProgress]);

  // Keyboard shortcuts (Space for play/pause, M for mute, F for fullscreen)
  useEffect(() => {
    const onKeyDown = (e) => {
      if (['INPUT', 'TEXTAREA', 'SELECT'].includes(e.target.tagName)) return;
      if (e.code === 'Space') {
        e.preventDefault();
        togglePlay();
      } else if (e.key.toLowerCase() === 'm') {
        setMuted((prev) => {
          if (videoRef.current) videoRef.current.muted = !prev;
          return !prev;
        });
      } else if (e.key.toLowerCase() === 'f') {
        toggleFullscreen();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [togglePlay]);

  const toggleFullscreen = async () => {
    if (!containerRef.current) return;
    if (!document.fullscreenElement) {
      await containerRef.current.requestFullscreen().catch(() => {});
    } else {
      await document.exitFullscreen().catch(() => {});
    }
  };

  const handleSeek = (e) => {
    const nextTime = Number(e.target.value);
    if (videoRef.current) {
      videoRef.current.currentTime = nextTime;
      setCurrentTime(nextTime);
    }
  };

  const handleVolumeChange = (e) => {
    const nextVol = Number(e.target.value);
    setVolume(nextVol);
    setMuted(nextVol === 0);
    if (videoRef.current) {
      videoRef.current.volume = nextVol;
      videoRef.current.muted = nextVol === 0;
    }
  };

  const handleSpeedChange = (speed) => {
    setPlaybackRate(speed);
    if (videoRef.current) videoRef.current.playbackRate = speed;
    setOpenMenu(null);
  };

  const handleQualityChange = (idx) => {
    const vid = videoRef.current;
    const resumeAt = vid ? vid.currentTime : currentTime;
    const wasPlaying = vid ? !vid.paused : false;
    setActiveQuality(idx);
    setOpenMenu(null);
    setTimeout(() => {
      if (videoRef.current) {
        videoRef.current.currentTime = resumeAt;
        videoRef.current.playbackRate = playbackRate;
        if (wasPlaying) videoRef.current.play().catch(() => {});
      }
    }, 80);
  };

  const nextPlayable = nextMovies.find((m) => m.playable) || nextMovies[0];

  if (loading) {
    return (
      <div className="max-w-6xl mx-auto px-4 pt-24 pb-16">
        <div className="aspect-video rounded-xl bg-white/5 animate-pulse" />
      </div>
    );
  }

  if (error || !movie) {
    return (
      <div className="min-h-[70vh] flex flex-col items-center justify-center px-4 pt-24 text-center">
        <p className="text-rose-300 font-medium">{error || 'Movie not found.'}</p>
        <Link
          to="/browse"
          className="mt-4 px-5 py-2.5 rounded-xl bg-blood text-white text-sm font-semibold"
        >
          Back to Browse
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-24 pb-16 space-y-8">
      {/* Top Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          to={`/movie/${movie.id}`}
          className="inline-flex items-center gap-2 text-sm text-slate-300 hover:text-ghost transition"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Details</span>
        </Link>

        <div className="flex items-center gap-3">
          {movie.jumpScareWarning && <JumpScareBadge compact />}
          {lastSyncedAt && (
            <span className="text-xs text-ghost/80">
              Progress saved {lastSyncedAt.toLocaleTimeString()}
            </span>
          )}
        </div>
      </div>

      {/* VIDEO PLAYER OR TRAILER/PUBLIC-DOMAIN NOTICE */}
      {movie.videoUrl ? (
        <div
          ref={containerRef}
          className="relative rounded-xl overflow-hidden bg-black border border-white/15 shadow-card group select-none"
        >
          <video
            ref={videoRef}
            src={activeVideoUrl}
            poster={movie.backdropUrl || movie.posterUrl}
            crossOrigin="anonymous"
            playsInline
            onClick={togglePlay}
            onLoadedMetadata={(e) => {
              const vid = e.currentTarget;
              setDuration(vid.duration || 0);
              vid.volume = volume;
              vid.playbackRate = playbackRate;
              if (savedOffset > 5 && savedOffset < vid.duration - 10) {
                vid.currentTime = savedOffset;
                setCurrentTime(savedOffset);
                showToast(`Resumed from ${formatDuration(savedOffset)}.`, 'info');
              }
            }}
            onTimeUpdate={(e) => {
              const t = e.currentTarget.currentTime;
              const d = e.currentTarget.duration || duration;
              latestProgressRef.current = { time: t, duration: d };
              setCurrentTime(t);
            }}
            onPlay={() => {
              setIsPlaying(true);
              setShowNextOverlay(false);
            }}
            onPause={() => setIsPlaying(false)}
            onEnded={() => {
              setIsPlaying(false);
              persistProgress(duration, duration);
              if (nextPlayable) setShowNextOverlay(true);
            }}
            onError={() => setVideoError(true)}
            className="w-full aspect-video bg-black cursor-pointer"
          >
            <track
              kind="subtitles"
              src={moviesApi.getSubtitlesUrl(movie.id)}
              srcLang="en"
              label="English"
              default
            />
          </video>

          {/* Error fallback overlay */}
          {videoError && (
            <div className="absolute inset-0 bg-[#0A0A0F]/95 flex flex-col items-center justify-center p-6 text-center z-20">
              <AlertTriangle className="w-12 h-12 text-amber-400 mb-3" />
              <h3 className="text-lg font-semibold text-white">
                Public-Domain Stream Unavailable Offline
              </h3>
              <p className="text-xs sm:text-sm text-slate-400 max-w-md mt-1">
                The Internet Archive MP4 stream could not be reached from your network right now.
                You can still inspect the details or watch the trailer below.
              </p>
            </div>
          )}

          {/* Next Movie End Overlay */}
          {showNextOverlay && nextPlayable && (
            <div className="absolute inset-0 bg-black/85 backdrop-blur-sm flex items-center justify-center p-6 z-20">
              <div className="max-w-md w-full rounded-xl glass-panel p-6 text-center space-y-4">
                <p className="text-xs uppercase tracking-widest text-ghost">Up Next in the Void</p>
                <h3 className="font-display text-3xl text-white">{nextPlayable.title}</h3>
                <div className="flex justify-center gap-3">
                  <button
                    type="button"
                    onClick={() => navigate(`/watch/${nextPlayable.id}`)}
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-blood hover:bg-blood-hover text-white font-semibold shadow-blood transition"
                  >
                    <Play className="w-4 h-4 fill-current" />
                    Play Next Movie
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowNextOverlay(false)}
                    className="px-4 py-2.5 rounded-xl bg-white/10 text-slate-200 text-sm"
                  >
                    Stay Here
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Custom Dark Control Bar */}
          <div className="bg-gradient-to-t from-black/95 via-black/80 to-transparent px-4 pt-8 pb-3 space-y-2.5">
            {/* Seek Bar */}
            <div className="flex items-center gap-3">
              <span className="text-xs font-mono text-slate-300 w-14">
                {formatDuration(currentTime)}
              </span>
              <input
                type="range"
                min={0}
                max={duration || 100}
                step={0.5}
                value={currentTime}
                onChange={handleSeek}
                className="w-full accent-[#B3122D] cursor-pointer h-1.5 bg-white/20 rounded-lg"
                aria-label="Seek video"
              />
              <span className="text-xs font-mono text-slate-400 w-14 text-right">
                {formatDuration(duration)}
              </span>
            </div>

            {/* Buttons Row */}
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={togglePlay}
                  className="w-10 h-10 rounded-xl bg-blood hover:bg-blood-hover text-white flex items-center justify-center shadow-blood transition"
                  aria-label={isPlaying ? 'Pause' : 'Play'}
                >
                  {isPlaying ? (
                    <Pause className="w-5 h-5" />
                  ) : (
                    <Play className="w-5 h-5 fill-current ml-0.5" />
                  )}
                </button>

                {/* Volume */}
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      const nextMuted = !muted;
                      setMuted(nextMuted);
                      if (videoRef.current) videoRef.current.muted = nextMuted;
                    }}
                    className="p-2 rounded-lg text-slate-300 hover:text-white hover:bg-white/10 transition"
                    aria-label={muted ? 'Unmute' : 'Mute'}
                  >
                    {muted || volume === 0 ? (
                      <VolumeX className="w-4 h-4 text-rose-400" />
                    ) : (
                      <Volume2 className="w-4 h-4" />
                    )}
                  </button>
                  <input
                    type="range"
                    min={0}
                    max={1}
                    step={0.05}
                    value={muted ? 0 : volume}
                    onChange={handleVolumeChange}
                    className="w-20 accent-[#9FE8E0] cursor-pointer h-1"
                    aria-label="Volume"
                  />
                </div>

                <div className="hidden sm:block text-xs text-slate-300 font-medium truncate max-w-xs pl-2 border-l border-white/15">
                  {movie.title}
                </div>
              </div>

              <div className="flex items-center gap-2 relative">
                {/* Subtitles Toggle */}
                <button
                  type="button"
                  onClick={() => setSubtitlesOn((p) => !p)}
                  className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-semibold border transition ${
                    subtitlesOn
                      ? 'bg-ghost/20 border-ghost/50 text-ghost'
                      : 'bg-white/5 border-white/10 text-slate-400 hover:text-white'
                  }`}
                  title="Toggle Subtitles (CC)"
                >
                  <Captions className="w-4 h-4" />
                  <span>CC</span>
                </button>

                {/* Playback Speed */}
                <div className="relative">
                  <button
                    type="button"
                    onClick={() => setOpenMenu((m) => (m === 'speed' ? null : 'speed'))}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 text-xs text-slate-200 transition"
                  >
                    <Gauge className="w-3.5 h-3.5 text-ghost" />
                    <span>{playbackRate}x</span>
                  </button>

                  {openMenu === 'speed' && (
                    <div className="absolute bottom-full right-0 mb-2 w-28 rounded-xl glass-panel p-1 shadow-card z-30">
                      {SPEEDS.map((spd) => (
                        <button
                          key={spd}
                          type="button"
                          onClick={() => handleSpeedChange(spd)}
                          className={`w-full text-left px-3 py-1.5 rounded-lg text-xs transition ${
                            playbackRate === spd
                              ? 'bg-blood text-white font-semibold'
                              : 'text-slate-300 hover:bg-white/10'
                          }`}
                        >
                          {spd}x
                        </button>
                      ))}
                    </div>
                  )}
                </div>

                {/* Quality Menu */}
                <div className="relative">
                  <button
                    type="button"
                    onClick={() => setOpenMenu((m) => (m === 'quality' ? null : 'quality'))}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 text-xs text-slate-200 transition"
                  >
                    <Settings className="w-3.5 h-3.5 text-ghost" />
                    <span className="hidden sm:inline">
                      {qualitySources[activeQuality]?.label?.split(' ')[0] || 'Auto'}
                    </span>
                  </button>

                  {openMenu === 'quality' && (
                    <div className="absolute bottom-full right-0 mb-2 w-44 rounded-xl glass-panel p-1 shadow-card z-30">
                      {qualitySources.map((src, idx) => (
                        <button
                          key={src.label}
                          type="button"
                          onClick={() => handleQualityChange(idx)}
                          className={`w-full text-left px-3 py-1.5 rounded-lg text-xs transition ${
                            activeQuality === idx
                              ? 'bg-blood text-white font-semibold'
                              : 'text-slate-300 hover:bg-white/10'
                          }`}
                        >
                          {src.label}
                        </button>
                      ))}
                    </div>
                  )}
                </div>

                {/* Fullscreen */}
                <button
                  type="button"
                  onClick={toggleFullscreen}
                  className="p-2 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 text-slate-200 transition"
                  aria-label="Toggle Fullscreen"
                >
                  {isFullscreen ? (
                    <Minimize className="w-4 h-4" />
                  ) : (
                    <Maximize className="w-4 h-4" />
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      ) : (
        /* TMDB Copyrighted Title — Legal Trailer + Public Domain Redirect */
        <div className="rounded-xl overflow-hidden border border-white/15 bg-[#120D1D] shadow-card">
          {movie.trailerKey ? (
            <div className="aspect-video bg-black">
              <iframe
                src={`https://www.youtube.com/embed/${movie.trailerKey}?rel=0`}
                title={`${movie.title} Official Trailer`}
                className="w-full h-full"
                allowFullScreen
              />
            </div>
          ) : (
            <div className="aspect-video flex flex-col items-center justify-center p-8 text-center bg-black/60">
              <Film className="w-12 h-12 text-ghost/60 mb-3" />
              <p className="text-white font-semibold">Trailer &amp; Metadata Preview</p>
            </div>
          )}
          <div className="p-5 bg-blood/15 border-t border-blood/35 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <p className="text-xs sm:text-sm text-slate-200">
              <span className="font-semibold text-ghost">Public-Domain Policy:</span> Full-length
              playback is exclusively available for verified public-domain vault classics. Enjoy the
              official trailer above or stream a full classic below.
            </p>
            {nextPlayable && (
              <Link
                to={`/watch/${nextPlayable.id}`}
                className="shrink-0 inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-blood hover:bg-blood-hover text-white text-xs font-semibold"
              >
                <Play className="w-3.5 h-3.5 fill-current" />
                Stream {nextPlayable.title}
              </Link>
            )}
          </div>
        </div>
      )}

      {/* MOVIE INFO + NEXT MOVIE SUGGESTION */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-8 space-y-4">
          <div className="flex flex-wrap items-center gap-3">
            <h1 className="font-display text-3xl sm:text-4xl tracking-wider text-white">
              {movie.title}
            </h1>
            <FearMeter level={movie.scareRating} showLabel />
          </div>
          <p className="text-sm text-slate-300 leading-relaxed">{movie.overview}</p>
          {!user && movie.videoUrl && (
            <p className="text-xs text-ghost/85">
              Tip: <Link to="/login" className="underline">Sign in</Link> to save your watch
              progress automatically every 10 seconds and unlock Continue Watching.
            </p>
          )}
        </div>

        {/* Next Movie Suggestion Card */}
        <div className="lg:col-span-4">
          {nextPlayable && (
            <div className="rounded-xl glass-panel p-4 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold uppercase tracking-widest text-ghost">
                  Next Movie
                </span>
                <ChevronRight className="w-4 h-4 text-ghost" />
              </div>

              <Link
                to={`/watch/${nextPlayable.id}`}
                className="flex gap-3.5 group items-center"
              >
                <div className="w-20 aspect-[2/3] rounded-lg overflow-hidden shrink-0 border border-white/10">
                  <MoviePoster
                    src={nextPlayable.posterUrl}
                    title={nextPlayable.title}
                    year={nextPlayable.releaseYear}
                    className="w-full h-full object-cover group-hover:scale-105 transition"
                  />
                </div>
                <div className="min-w-0 space-y-1">
                  <h3 className="font-semibold text-white group-hover:text-ghost transition line-clamp-2 text-sm">
                    {nextPlayable.title}
                  </h3>
                  <p className="text-xs text-slate-400">
                    {nextPlayable.releaseYear} · {(nextPlayable.genres || [])[0]}
                  </p>
                  <FearMeter level={nextPlayable.scareRating} />
                  <span className="inline-flex items-center gap-1 text-xs font-semibold text-blood-hover pt-1">
                    <Play className="w-3 h-3 fill-current" />
                    Watch Next
                  </span>
                </div>
              </Link>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
