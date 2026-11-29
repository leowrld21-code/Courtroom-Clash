import { Volume2, VolumeX } from 'lucide-react';
import { GamePhase } from '../types/game';

interface TopBarProps {
  phase: GamePhase;
  soundMuted: boolean;
  onToggleSound: () => void;
  onOpenRules: () => void;
  onOpenCustomCase: () => void;
  onReturnToDocket: () => void;
}

export function TopBar({
  phase,
  soundMuted,
  onToggleSound,
  onOpenRules,
  onOpenCustomCase,
  onReturnToDocket,
}: TopBarProps) {
  const isPlaying = phase !== 'TITLE_MENU';

  return (
    <header className="border-b border-slate-800/90 bg-[#0D1424]/95 backdrop-blur-sm">
      <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between gap-8">
        <button
          type="button"
          onClick={onReturnToDocket}
          className="font-display text-xl font-semibold tracking-tight text-slate-100 hover:text-amber-400 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          Bench &amp; Bar
        </button>

        <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-400">
          <button
            type="button"
            onClick={onReturnToDocket}
            className="hover:text-slate-100 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            Docket
          </button>
          <button
            type="button"
            onClick={onOpenRules}
            className="hover:text-slate-100 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            Court Rules
          </button>
          <button
            type="button"
            onClick={onOpenCustomCase}
            className="hover:text-slate-100 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            Custom Case
          </button>
          <button
            type="button"
            onClick={onToggleSound}
            className="inline-flex items-center gap-1.5 hover:text-slate-100 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            aria-label={soundMuted ? 'Unmute courtroom audio' : 'Mute courtroom audio'}
          >
            {soundMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
            <span>{soundMuted ? 'Audio Off' : 'Audio On'}</span>
          </button>
        </nav>

        <div className="flex items-center gap-3 shrink-0">
          {isPlaying ? (
            <button
              type="button"
              onClick={onReturnToDocket}
              className="px-4 py-2 text-xs font-semibold text-slate-950 bg-amber-400 rounded-lg hover:bg-amber-300 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Exit Trial
            </button>
          ) : (
            <button
              type="button"
              onClick={onOpenRules}
              className="px-4 py-2 text-xs font-semibold text-slate-200 bg-slate-800 border border-slate-700 rounded-lg hover:bg-slate-700 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              How to Play
            </button>
          )}
        </div>
      </div>
    </header>
  );
}
