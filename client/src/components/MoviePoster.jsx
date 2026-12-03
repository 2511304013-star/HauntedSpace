import { useState } from 'react';
import { Ghost } from 'lucide-react';

export default function MoviePoster({
  src,
  title,
  year,
  className = '',
  alt,
}) {
  const [failed, setFailed] = useState(false);

  if (!src || failed) {
    return (
      <div
        className={`relative flex flex-col items-center justify-center p-4 text-center bg-gradient-to-br from-[#191129] via-[#0e0a16] to-[#230913] border border-white/10 overflow-hidden ${className}`}
      >
        <div
          className="absolute inset-0 opacity-30"
          style={{
            backgroundImage:
              'radial-gradient(circle at 50% 30%, rgba(159,232,224,0.22), transparent 65%)',
          }}
        />
        <Ghost className="w-10 h-10 text-ghost/60 mb-3 relative z-10" />
        <p className="font-display text-lg tracking-wider text-slate-100 line-clamp-3 relative z-10 leading-snug">
          {title}
        </p>
        {year && (
          <span className="mt-2 text-xs text-slate-400 tracking-widest relative z-10">
            {year}
          </span>
        )}
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt || title}
      loading="lazy"
      onError={() => setFailed(true)}
      className={className}
    />
  );
}
