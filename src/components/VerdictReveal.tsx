import { useState } from 'react';
import { Eye, Gavel, RefreshCw, ArrowLeft, Scale } from 'lucide-react';
import { CaseFile, PlayerRoster, TrialFormat, TrialVerdict } from '../types/game';
import { RoleEmblem } from './RoleEmblem';

interface VerdictRevealProps {
  caseFile: CaseFile;
  roster: PlayerRoster;
  verdict: TrialVerdict;
  trialFormat?: TrialFormat;
  onNextCaseRotate: () => void;
  onReturnToDocket: () => void;
}

export function VerdictReveal({
  caseFile,
  roster,
  verdict,
  trialFormat = 'STANDARD_3P',
  onNextCaseRotate,
  onReturnToDocket,
}: VerdictRevealProps) {
  const [unsealed, setUnsealed] = useState(true);

  const isTie = verdict.winner === 'tie';
  const isSettled = Boolean(verdict.settled);
  const winnerName = isSettled
    ? 'Settled Out of Court'
    : isTie
      ? 'Split Settlement'
      : verdict.winner === 'plaintiff'
        ? roster.plaintiff
        : roster.defense;
  const winnerRoleLabel = isSettled
    ? 'Pre-Verdict Settlement'
    : isTie
      ? 'Agreed Compromise'
      : verdict.winner === 'plaintiff'
        ? 'Plaintiff Counsel'
        : 'Defense Counsel';
  const winnerAccent = isSettled
    ? 'text-emerald-300'
    : isTie
      ? 'text-amber-300'
      : verdict.winner === 'plaintiff'
        ? 'text-red-300'
        : 'text-blue-300';
  const isTwoPlayer = trialFormat === 'OPEN_VERDICT_2P' || !roster.judge;

  return (
    <main className="max-w-5xl mx-auto px-6 py-10 space-y-8">
      {/* Official Judgment Banner */}
      <section className="bg-[#131C2E] border border-amber-500/50 rounded-xl p-8 space-y-6 shadow-2xl">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6 pb-6 border-b border-slate-800">
          <div className="flex items-center gap-4">
            {verdict.winner === 'tie' ? (
              <div className="w-14 h-14 rounded-full bg-amber-950/70 border border-amber-500/60 text-amber-300 flex items-center justify-center shrink-0">
                <Scale className="w-7 h-7" />
              </div>
            ) : (
              <RoleEmblem role={verdict.winner} size="lg" />
            )}
            <div className="space-y-1">
              <p className="text-xs font-mono uppercase tracking-wider text-amber-300">
                {isSettled ? 'Settlement Entered' : 'Verdict Entered'} · Docket{' '}
                {caseFile.docketNumber}
              </p>
              <h1 className="font-display text-3xl sm:text-4xl font-semibold text-slate-50">
                {isSettled
                  ? 'Settled Out of Court'
                  : isTie
                    ? 'Split Settlement / Draw'
                    : `${winnerName} Prevails`}
              </h1>
              <p className="text-sm text-slate-300">
                <span className={`font-semibold ${winnerAccent}`}>{winnerRoleLabel}</span> ·{' '}
                {isTwoPlayer ? 'Open Verdict (2P)' : `Ruled by Judge ${roster.judge}`}
              </p>
            </div>
          </div>

          <div className="bg-slate-900 border border-slate-700 rounded-xl px-5 py-3.5 text-left sm:text-right">
            <p className="text-xs font-mono text-slate-400">Official Disposition</p>
            <p className="text-sm font-semibold text-amber-300 mt-0.5">{verdict.rulingSummary}</p>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-7 space-y-2">
            <h2 className="text-xs font-mono uppercase tracking-wider text-slate-400">
              Bench Opinion
            </h2>
            <p className="text-base text-slate-100 leading-relaxed">{verdict.opinion}</p>
          </div>

          <div className="lg:col-span-5 space-y-2">
            <h2 className="text-xs font-mono uppercase tracking-wider text-slate-400">
              {isSettled ? 'Settlement Status' : 'Criteria Scorecard'}
            </h2>
            {isSettled ? (
              <div className="p-4 rounded-lg bg-emerald-950/35 border border-emerald-700/50 text-xs text-emerald-200 leading-relaxed">
                Trial resolved prior to judgment by mutual stipulation between {roster.plaintiff} and{' '}
                {roster.defense}. All case files are unsealed below for review.
              </div>
            ) : (
              <div className="space-y-2">
                {caseFile.judge.criteria.map((c) => {
                  const evalItem = verdict.criteriaEvaluations.find((e) => e.criterionId === c.id);
                  const status = evalItem?.status || 'PARTIAL';
                  const statusText =
                    status === 'MET' ? 'Met' : status === 'NOT_MET' ? 'Not Met' : 'Partial';
                  const statusClass =
                    status === 'MET'
                      ? 'text-emerald-300'
                      : status === 'NOT_MET'
                        ? 'text-red-300'
                        : 'text-amber-300';
                  return (
                    <div
                      key={c.id}
                      className="flex items-center justify-between gap-3 px-3.5 py-2 rounded-lg bg-slate-900/70 border border-slate-800 text-xs"
                    >
                      <span className="text-slate-200 font-medium">{c.label}</span>
                      <span className={`font-semibold shrink-0 ${statusClass}`}>{statusText}</span>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Unsealed Case Files & Hidden Truth */}
      <section className="space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="space-y-0.5">
            <h2 className="font-display text-2xl font-semibold text-slate-100">
              Unsealed Case Files
            </h2>
            <p className="text-xs text-slate-400">
              Compare every secret fact both counsels held—and what actually happened.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setUnsealed((u) => !u)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-slate-200 bg-slate-800 border border-slate-700 rounded-lg hover:bg-slate-700 cursor-pointer"
          >
            <Eye className="w-3.5 h-3.5" />
            <span>{unsealed ? 'Collapse Files' : 'Expand Files'}</span>
          </button>
        </div>

        {unsealed && (
          <div className="space-y-6">
            <div className="bg-[#F8FAFC] text-slate-900 rounded-xl p-6 space-y-2 shadow-lg">
              <div className="flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-amber-800">
                <Gavel className="w-4 h-4" />
                <span>The Hidden Truth Behind the Case</span>
              </div>
              <p className="text-base font-medium text-slate-900 leading-relaxed">
                {caseFile.hiddenTruth}
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="bg-[#131C2E] border border-slate-800 rounded-xl p-6 space-y-4">
                <div className="flex items-center gap-2.5 pb-3 border-b border-slate-800">
                  <RoleEmblem role="plaintiff" size="sm" />
                  <div>
                    <p className="text-xs font-semibold text-red-300">
                      Plaintiff Secrets ({roster.plaintiff})
                    </p>
                    <p className="text-xs text-slate-400">{caseFile.plaintiff.clientName}</p>
                  </div>
                </div>
                <ul className="space-y-2 text-sm text-slate-300 leading-relaxed list-disc pl-4">
                  {caseFile.plaintiff.confidentialFacts.map((fact, idx) => (
                    <li key={idx}>{fact}</li>
                  ))}
                </ul>
                <p className="pt-3 border-t border-slate-800 text-xs text-amber-300">
                  Hidden Weakness: {caseFile.plaintiff.vulnerability}
                </p>
              </div>

              <div className="bg-[#131C2E] border border-slate-800 rounded-xl p-6 space-y-4">
                <div className="flex items-center gap-2.5 pb-3 border-b border-slate-800">
                  <RoleEmblem role="defense" size="sm" />
                  <div>
                    <p className="text-xs font-semibold text-blue-300">
                      Defense Secrets ({roster.defense})
                    </p>
                    <p className="text-xs text-slate-400">{caseFile.defense.clientName}</p>
                  </div>
                </div>
                <ul className="space-y-2 text-sm text-slate-300 leading-relaxed list-disc pl-4">
                  {caseFile.defense.confidentialFacts.map((fact, idx) => (
                    <li key={idx}>{fact}</li>
                  ))}
                </ul>
                <p className="pt-3 border-t border-slate-800 text-xs text-amber-300">
                  Hidden Weakness: {caseFile.defense.vulnerability}
                </p>
              </div>
            </div>
          </div>
        )}
      </section>

      {/* Post-Trial Actions */}
      <section className="pt-4 border-t border-slate-800 flex flex-wrap items-center justify-between gap-4">
        <button
          type="button"
          onClick={onReturnToDocket}
          className="inline-flex items-center gap-2 px-5 py-3 text-sm font-medium text-slate-200 bg-slate-800 border border-slate-700 rounded-lg hover:bg-slate-700 transition-colors cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Return to Docket</span>
        </button>

        <button
          type="button"
          onClick={onNextCaseRotate}
          className="inline-flex items-center gap-2 px-6 py-3 text-sm font-semibold text-slate-950 bg-amber-400 rounded-lg hover:bg-amber-300 transition-colors cursor-pointer"
        >
          <RefreshCw className="w-4 h-4" />
          <span>
            {isTwoPlayer ? 'Play Next Case & Swap Sides' : 'Play Next Case & Rotate Judge'}
          </span>
        </button>
      </section>
    </main>
  );
}
