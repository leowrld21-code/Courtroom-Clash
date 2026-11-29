import { Bell, Gavel, Volume2, Zap, OctagonAlert } from 'lucide-react';
import type { SoundCueId } from '../types/game';

interface JudgeSoundboardProps {
  onTriggerCue: (cue: SoundCueId) => void;
  compact?: boolean;
}

const CUES: {
  id: SoundCueId;
  label: string;
  sub: string;
  style: string;
  icon: typeof Gavel;
}[] = [
  {
    id: 'DOUBLE_GAVEL',
    label: 'Order in Court',
    sub: 'Double Gavel',
    style: 'bg-amber-950/60 border-amber-600/60 text-amber-200 hover:bg-amber-900/70',
    icon: Gavel,
  },
  {
    id: 'DRAMATIC_STING',
    label: 'Dramatic Sting',
    sub: 'Suspense Chord',
    style: 'bg-slate-800 border-slate-700 text-slate-100 hover:bg-slate-700',
    icon: Zap,
  },
  {
    id: 'SUSTAINED_CHIME',
    label: 'Sustained Chime',
    sub: 'Approve Point',
    style: 'bg-emerald-950/50 border-emerald-700/60 text-emerald-200 hover:bg-emerald-900/60',
    icon: Bell,
  },
  {
    id: 'SHOT_BUZZER',
    label: 'Time Buzzer',
    sub: 'Cut Off / Overrule',
    style: 'bg-red-950/50 border-red-700/60 text-red-200 hover:bg-red-900/60',
    icon: OctagonAlert,
  },
];

export function JudgeSoundboard({ onTriggerCue, compact = false }: JudgeSoundboardProps) {
  return (
    <div
      className={
        compact
          ? 'space-y-2.5'
          : 'bg-[#131C2E] border border-slate-800 rounded-xl p-5 space-y-3'
      }
    >
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Volume2 className="w-4 h-4 text-amber-300" />
          <h2 className="text-xs font-mono uppercase tracking-wider text-amber-300">
            Judge’s Courtroom Soundboard
          </h2>
        </div>
        <span className="text-[11px] text-slate-400">Plays live</span>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
        {CUES.map((cue) => {
          const Icon = cue.icon;
          return (
            <button
              key={cue.id}
              type="button"
              onClick={() => onTriggerCue(cue.id)}
              className={`px-3 py-2.5 rounded-lg border text-left transition-colors cursor-pointer space-y-0.5 ${cue.style}`}
            >
              <div className="flex items-center gap-1.5 text-xs font-semibold whitespace-nowrap">
                <Icon className="w-3.5 h-3.5 shrink-0" />
                <span className="truncate">{cue.label}</span>
              </div>
              <p className="text-[11px] opacity-75 truncate">{cue.sub}</p>
            </button>
          );
        })}
      </div>
    </div>
  );
}
