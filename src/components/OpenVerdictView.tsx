import { useState } from 'react';
import { Check, Eye, Gavel, Scale } from 'lucide-react';
import type {
  CaseFile,
  CriterionEvaluation,
  PlayerRoster,
  SubmittedExhibit,
  TrialVerdict,
} from '../types/game';
import { RoleEmblem } from './RoleEmblem';
import { soundFX } from '../utils/sound';

interface OpenVerdictViewProps {
  caseFile: CaseFile;
  roster: PlayerRoster;
  submittedExhibits: SubmittedExhibit[];
  checks?: Record<string, boolean>;
  onToggleCheck?: (criterionId: string) => void;
  onDeliverVerdict: (verdict: TrialVerdict) => void;
}

export function OpenVerdictView({
  caseFile,
  roster,
  submittedExhibits,
  checks,
  onToggleCheck,
  onDeliverVerdict,
}: OpenVerdictViewProps) {
  const [localChecks, setLocalChecks] = useState<Record<string, boolean>>({});
  const [winner, setWinner] = useState<'plaintiff' | 'defense' | 'tie'>('plaintiff');
  const [rulingSummary, setRulingSummary] = useState('');
  const [opinion, setOpinion] = useState('');
  const [showSecrets, setShowSecrets] = useState(false);

  const activeChecks = checks ?? localChecks;

  const handleToggle = (criterionId: string) => {
    if (onToggleCheck) {
      onToggleCheck(criterionId);
    } else {
      setLocalChecks((prev) => ({
        ...prev,
        [criterionId]: !prev[criterionId],
      }));
    }
  };

  const defaultSummary =
    winner === 'plaintiff'
      ? caseFile.judge.rulingOptions.plaintiffWin[0] || `Judgment for ${roster.plaintiff}`
      : winner === 'defense'
        ? caseFile.judge.rulingOptions.defenseWin[0] || `Judgment for ${roster.defense}`
        : 'Split Settlement / Draw';

  const handleSubmit = () => {
    soundFX.playGavelStrike();
    const criteriaEvaluations: CriterionEvaluation[] = caseFile.judge.criteria.map((c) => ({
      criterionId: c.id,
      status: activeChecks[c.id] ? 'MET' : 'NOT_MET',
    }));

    const outcomeLabel =
      winner === 'tie'
        ? 'a Split Settlement'
        : winner === 'plaintiff'
          ? `${roster.plaintiff} (Plaintiff)`
          : `${roster.defense} (Defense)`;

    onDeliverVerdict({
      winner,
      rulingSummary: rulingSummary.trim() || defaultSummary,
      opinion:
        opinion.trim() ||
        `After unsealing the Hidden Truth and checking the 3 legal questions together, both counsels agreed on ${outcomeLabel}.`,
      criteriaEvaluations,
    });
  };

  return (
    <main className="max-w-5xl mx-auto px-6 py-8 space-y-6">
      <section className="bg-[#131C2E] border border-slate-800 rounded-xl p-6 space-y-2">
        <p className="text-xs font-mono uppercase tracking-wider text-amber-300">
          Open Verdict · Docket {caseFile.docketNumber}
        </p>
        <h1 className="font-display text-3xl font-semibold text-slate-50">{caseFile.title}</h1>
        <p className="text-sm text-slate-300 leading-relaxed">
          Oral arguments have closed ({submittedExhibits.length} exhibits admitted). Review the
          unsealed truth, check the 3 legal questions together, and agree on the final outcome.
        </p>
      </section>

      {/* Unsealed Hidden Truth & Optional Counsel Secrets */}
      <section className="bg-[#F8FAFC] text-slate-900 rounded-xl p-6 space-y-4 shadow-lg">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-amber-800">
            <Gavel className="w-4 h-4" />
            <span>The Hidden Truth Behind the Case</span>
          </div>
          <button
            type="button"
            onClick={() => setShowSecrets((s) => !s)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-slate-700 bg-slate-200/80 hover:bg-slate-200 rounded-lg cursor-pointer"
          >
            <Eye className="w-3.5 h-3.5" />
            <span>{showSecrets ? 'Hide Private Facts' : 'Compare Secret Facts'}</span>
          </button>
        </div>

        <p className="text-base font-medium text-slate-900 leading-relaxed">
          {caseFile.hiddenTruth}
        </p>

        {showSecrets && (
          <div className="space-y-4 pt-3 border-t border-slate-200">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <p className="text-xs font-semibold text-red-700">
                  Plaintiff Secrets ({roster.plaintiff})
                </p>
                <ul className="space-y-1.5 text-xs text-slate-700 list-disc pl-4">
                  {caseFile.plaintiff.confidentialFacts.map((fact, idx) => (
                    <li key={idx}>{fact}</li>
                  ))}
                </ul>
                <p className="text-xs text-amber-800">
                  Weakness: {caseFile.plaintiff.vulnerability}
                </p>
              </div>
              <div className="space-y-2">
                <p className="text-xs font-semibold text-blue-700">
                  Defense Secrets ({roster.defense})
                </p>
                <ul className="space-y-1.5 text-xs text-slate-700 list-disc pl-4">
                  {caseFile.defense.confidentialFacts.map((fact, idx) => (
                    <li key={idx}>{fact}</li>
                  ))}
                </ul>
                <p className="text-xs text-amber-800">
                  Weakness: {caseFile.defense.vulnerability}
                </p>
              </div>
            </div>

            {caseFile.witnesses && caseFile.witnesses.length > 0 && (
              <div className="pt-3 border-t border-slate-200 space-y-2">
                <p className="text-xs font-semibold text-slate-800">
                  Unsealed Witness Hooks
                </p>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
                  {caseFile.witnesses.map((w) => (
                    <div
                      key={w.id}
                      className="p-2.5 rounded bg-slate-100 border border-slate-200 text-xs text-slate-700 space-y-1"
                    >
                      <p className="font-semibold text-slate-900">
                        {w.name} ({w.role})
                      </p>
                      <p>{w.crossExamHook}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </section>

      {/* The 3 Legal Questions (Simple Yes/No Checkboxes) */}
      <section className="bg-[#131C2E] border border-slate-800 rounded-xl p-6 space-y-4">
        <div className="space-y-1">
          <h2 className="font-display text-xl font-semibold text-slate-100">
            The 3 Legal Questions
          </h2>
          <p className="text-xs text-slate-400">
            Governing Standard: {caseFile.judge.legalStandard} · Check each point Plaintiff proved
            based on the facts and Hidden Truth.
          </p>
        </div>

        {caseFile.statutes && caseFile.statutes.length > 0 && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {caseFile.statutes.map((st, idx) => (
              <div
                key={idx}
                className="p-3 rounded-lg bg-slate-900/70 border border-slate-800 space-y-1"
              >
                <p className="text-xs font-mono font-semibold text-amber-300">
                  {st.code} · {st.title}
                </p>
                <p className="text-xs text-slate-300 leading-relaxed">{st.summary}</p>
              </div>
            ))}
          </div>
        )}

        <div className="space-y-3">
          {caseFile.judge.criteria.map((c, idx) => {
            const checked = Boolean(activeChecks[c.id]);
            return (
              <button
                key={c.id}
                type="button"
                onClick={() => handleToggle(c.id)}
                className={`w-full text-left p-4 rounded-xl border transition-colors flex items-start justify-between gap-4 cursor-pointer ${
                  checked
                    ? 'bg-emerald-950/35 border-emerald-500/60'
                    : 'bg-slate-900/70 border-slate-800 hover:border-slate-700'
                }`}
              >
                <div className="space-y-1">
                  <p className="text-sm font-semibold text-slate-100">
                    0{idx + 1}. {c.label}
                  </p>
                  <p className="text-xs text-slate-300 leading-relaxed">{c.explanation}</p>
                </div>

                <span
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold shrink-0 border ${
                    checked
                      ? 'bg-emerald-600 border-emerald-500 text-white'
                      : 'bg-slate-800 border-slate-700 text-slate-300'
                  }`}
                >
                  <Check className="w-3.5 h-3.5" />
                  <span>{checked ? 'Yes — Proven' : 'No'}</span>
                </span>
              </button>
            );
          })}
        </div>
      </section>

      {/* Agreed Outcome & Final Record */}
      <section className="bg-[#131C2E] border border-slate-800 rounded-xl p-6 space-y-5">
        <div className="space-y-1">
          <h2 className="font-display text-xl font-semibold text-slate-100">Agreed Outcome</h2>
          <p className="text-xs text-slate-400">
            Pick the agreed result together to record this trial in the Court Ledger.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <button
            type="button"
            onClick={() => setWinner('plaintiff')}
            className={`p-4 rounded-xl border text-left flex items-center gap-3 transition-colors cursor-pointer ${
              winner === 'plaintiff'
                ? 'bg-red-950/40 border-red-400 text-slate-50'
                : 'bg-slate-900/70 border-slate-800 text-slate-300 hover:border-slate-700'
            }`}
          >
            <RoleEmblem role="plaintiff" size="sm" />
            <div className="min-w-0">
              <p className="text-xs font-semibold text-red-300">Plaintiff Prevails</p>
              <p className="text-sm font-semibold truncate">{roster.plaintiff}</p>
            </div>
          </button>

          <button
            type="button"
            onClick={() => setWinner('defense')}
            className={`p-4 rounded-xl border text-left flex items-center gap-3 transition-colors cursor-pointer ${
              winner === 'defense'
                ? 'bg-blue-950/40 border-blue-400 text-slate-50'
                : 'bg-slate-900/70 border-slate-800 text-slate-300 hover:border-slate-700'
            }`}
          >
            <RoleEmblem role="defense" size="sm" />
            <div className="min-w-0">
              <p className="text-xs font-semibold text-blue-300">Defense Prevails</p>
              <p className="text-sm font-semibold truncate">{roster.defense}</p>
            </div>
          </button>

          <button
            type="button"
            onClick={() => setWinner('tie')}
            className={`p-4 rounded-xl border text-left flex items-center gap-3 transition-colors cursor-pointer ${
              winner === 'tie'
                ? 'bg-amber-950/40 border-amber-400 text-slate-50'
                : 'bg-slate-900/70 border-slate-800 text-slate-300 hover:border-slate-700'
            }`}
          >
            <div className="w-9 h-9 rounded-full bg-amber-950/70 border border-amber-600/50 text-amber-300 flex items-center justify-center shrink-0">
              <Scale className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <p className="text-xs font-semibold text-amber-300">Split Settlement</p>
              <p className="text-sm font-semibold truncate">Tie / Compromise</p>
            </div>
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <label className="block space-y-1.5">
            <span className="block text-xs font-mono uppercase tracking-wider text-slate-400">
              Disposition Line (Optional)
            </span>
            <input
              type="text"
              value={rulingSummary}
              onChange={(e) => setRulingSummary(e.target.value)}
              placeholder={defaultSummary}
              maxLength={140}
              className="w-full px-3.5 py-2.5 text-sm rounded-lg bg-slate-900 border border-slate-700 text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-amber-400"
            />
          </label>

          <label className="block space-y-1.5">
            <span className="block text-xs font-mono uppercase tracking-wider text-slate-400">
              Joint Note (Optional)
            </span>
            <input
              type="text"
              value={opinion}
              onChange={(e) => setOpinion(e.target.value)}
              placeholder="What turned the case?"
              maxLength={300}
              className="w-full px-3.5 py-2.5 text-sm rounded-lg bg-slate-900 border border-slate-700 text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-amber-400"
            />
          </label>
        </div>

        <div className="pt-2 flex justify-end">
          <button
            type="button"
            onClick={handleSubmit}
            className="inline-flex items-center gap-2 px-6 py-3 text-sm font-semibold text-slate-950 bg-amber-400 rounded-lg hover:bg-amber-300 transition-colors cursor-pointer"
          >
            <Gavel className="w-4 h-4" />
            <span>Record Open Verdict</span>
          </button>
        </div>
      </section>
    </main>
  );
}
