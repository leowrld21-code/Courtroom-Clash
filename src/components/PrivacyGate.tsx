import { Eye, Lock } from 'lucide-react';
import { RoleId } from '../types/game';
import { RoleEmblem } from './RoleEmblem';

interface PrivacyGateProps {
  role: RoleId;
  playerName: string;
  caseTitle: string;
  docketNumber: string;
  heading: string;
  instruction: string;
  buttonLabel: string;
  onReveal: () => void;
}

export function PrivacyGate({
  role,
  playerName,
  caseTitle,
  docketNumber,
  heading,
  instruction,
  buttonLabel,
  onReveal,
}: PrivacyGateProps) {
  const roleLabel =
    role === 'plaintiff'
      ? 'Plaintiff Counsel'
      : role === 'defense'
        ? 'Defense Counsel'
        : 'Presiding Judge';

  const accentText =
    role === 'plaintiff'
      ? 'text-red-300'
      : role === 'defense'
        ? 'text-blue-300'
        : 'text-amber-300';

  return (
    <main className="max-w-2xl mx-auto px-6 py-16">
      <div className="bg-[#131C2E] border border-slate-800 rounded-xl p-8 sm:p-10 text-center space-y-6 shadow-xl">
        <div className="flex justify-center">
          <RoleEmblem role={role} size="lg" />
        </div>

        <div className="space-y-2">
          <p className="text-xs font-mono text-slate-400 tabular-nums">
            Docket {docketNumber} · {caseTitle}
          </p>
          <p className={`text-sm font-semibold ${accentText}`}>
            {roleLabel} · {playerName}
          </p>
          <h1 className="font-display text-3xl font-semibold text-slate-50 text-balance">
            {heading}
          </h1>
        </div>

        <div className="bg-slate-900/80 border border-slate-800 rounded-xl p-5 text-sm text-slate-300 leading-relaxed flex items-start gap-3 text-left">
          <Lock className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
          <p>{instruction}</p>
        </div>

        <div className="pt-2">
          <button
            type="button"
            onClick={onReveal}
            className="inline-flex items-center justify-center gap-2.5 px-7 py-3.5 text-sm font-semibold text-slate-950 bg-amber-400 rounded-lg hover:bg-amber-300 transition-colors cursor-pointer"
          >
            <Eye className="w-4 h-4" />
            <span>{buttonLabel}</span>
          </button>
        </div>
      </div>
    </main>
  );
}
