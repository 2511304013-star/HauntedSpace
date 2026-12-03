import { Zap } from 'lucide-react';

export default function JumpScareBadge({ compact = false }) {
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full border border-rose-500/50 bg-blood/90 text-white font-semibold tracking-wide shadow-[0_0_12px_rgba(179,18,45,0.65)] ${
        compact ? 'px-2 py-0.5 text-[10px]' : 'px-2.5 py-1 text-xs'
      }`}
      title="Contains sudden intense horror moments or jump scares"
    >
      <Zap className={compact ? 'w-2.5 h-2.5 text-amber-300' : 'w-3.5 h-3.5 text-amber-300'} />
      <span>{compact ? 'Jump-Scare' : 'Jump-Scare Warning'}</span>
    </span>
  );
}
