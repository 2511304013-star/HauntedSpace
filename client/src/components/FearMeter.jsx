import { Skull } from 'lucide-react';

export default function FearMeter({ level = 3, showLabel = false, size = 'sm' }) {
  const safeLevel = Math.max(1, Math.min(5, Math.round(level)));
  const iconSize = size === 'lg' ? 'w-5 h-5' : size === 'md' ? 'w-4 h-4' : 'w-3.5 h-3.5';

  const labels = {
    1: 'Eerie Whisper',
    2: 'Creeping Dread',
    3: 'Chilling Terror',
    4: 'Heart-Pounding',
    5: 'Pure Nightmare',
  };

  return (
    <div className="inline-flex items-center gap-1.5" title={`Fear Meter: ${safeLevel}/5 — ${labels[safeLevel]}`}>
      <div className="flex items-center gap-0.5">
        {[1, 2, 3, 4, 5].map((idx) => {
          const active = idx <= safeLevel;
          return (
            <Skull
              key={idx}
              className={`${iconSize} transition-colors ${
                active
                  ? safeLevel >= 4
                    ? 'text-[#E11D48] drop-shadow-[0_0_6px_rgba(225,29,72,0.85)]'
                    : 'text-ghost drop-shadow-[0_0_5px_rgba(159,232,224,0.65)]'
                  : 'text-slate-700'
              }`}
            />
          );
        })}
      </div>
      {showLabel && (
        <span className="text-xs font-medium text-slate-300">
          {safeLevel}/5 · {labels[safeLevel]}
        </span>
      )}
    </div>
  );
}
