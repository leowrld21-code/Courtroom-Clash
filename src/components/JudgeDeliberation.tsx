import { useState } from 'react';
import { Gavel } from 'lucide-react';
import {
  CaseFile,
  CriterionEvaluation,
  PlayerRoster,
  SubmittedExhibit,
  TrialVerdict,
} from '../types/game';
import { RoleEmblem } from './RoleEmblem';
import { soundFX } from '../utils/sound';

interface JudgeDeliberationProps {
  caseFile: CaseFile;
  roster: PlayerRoster;
  submittedExhibits: SubmittedExhibit[];
  judgeNotes: string;
  onDeliverVerdict: (verdict: TrialVerdict) => void;
}

export function JudgeDeliberation({
  caseFile,
  roster,
  submittedExhibits,
  judgeNotes,
  onDeliverVerdict,
}: JudgeDeliberationProps) {
  const [winner, setWinner] = useState<'plaintiff' | 'defense'>('plaintiff');
  const [selectedRuling, setSelectedRuling] = useState<string>(
    caseFile.judge.rulingOptions.plaintiffWin[0]
  );
  const [customRuling, setCustomRuling] = useState<string>('');
  const [opinion, setOpinion] = useState<string>(judgeNotes);
  const [evaluations, setEvaluations] = useState<Record<string, 'MET' | 'NOT_MET' | 'PARTIAL'>>(
    () =>
      Object.fromEntries(caseFile.judge.criteria.map((c) => [c.id, 'PARTIAL'])) as Record<
        string,
        'MET' | 'NOT_MET' | 'PARTIAL'
      >
  );

  const handleWinnerChange = (side: 'plaintiff' | 'defense') => {
    setWinner(side);
    const options =
      side === 'plaintiff'
        ? caseFile.judge.rulingOptions.plaintiffWin
        : caseFile.judge.rulingOptions.defenseWin;
    setSelectedRuling(options[0] || '');
    setCustomRuling('');
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    soundFX.playGavelStrike();

    const criteriaEvaluations: CriterionEvaluation[] = caseFile.judge.criteria.map((c) => ({
      criterionId: c.id,
      status: evaluations[c.id] || 'PARTIAL',
    }));

    const finalRuling =
      customRuling.trim() ||
      selectedRuling ||
      (winner === 'plaintiff' ? 'Judgment for Plaintiff' : 'Judgment for Defense');

    onDeliverVerdict({
      winner,
      rulingSummary: finalRuling,
      opinion:
        opinion.trim() ||
        `After weighing the oral arguments and ${submittedExhibits.length} admitted exhibits under ${caseFile.judge.legalStandard}, the Court rules for ${winner === 'plaintiff' ? roster.plaintiff : roster.defense}.`,
      criteriaEvaluations,
    });
  };

  const rulingChoices =
    winner === 'plaintiff'
      ? caseFile.judge.rulingOptions.plaintiffWin
      : caseFile.judge.rulingOptions.defenseWin;

  return (
    <main className="max-w-4xl mx-auto px-6 py-10 space-y-8">
      <div className="bg-[#131C2E] border border-slate-800 rounded-xl p-6 sm:p-8 flex items-center gap-4">
        <RoleEmblem role="judge" size="md" />
        <div>
          <p className="text-xs font-mono text-amber-300 tabular-nums">
            Judicial Deliberation · Docket {caseFile.docketNumber}
          </p>
          <h1 className="font-display text-2xl sm:text-3xl font-semibold text-slate-50">
            Render Final Judgment
          </h1>
          <p className="text-sm text-slate-300">
            Judge {roster.judge} · Standard: {caseFile.judge.legalStandard}
          </p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Step 1: Evaluate Elements */}
        <section className="bg-[#131C2E] border border-slate-800 rounded-xl p-6 space-y-4">
          <h2 className="font-display text-lg font-semibold text-slate-100">
            01. Evaluate Case Elements
          </h2>
          <div className="space-y-3">
            {caseFile.judge.criteria.map((c) => (
              <div
                key={c.id}
                className="p-4 rounded-lg bg-slate-900/70 border border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              >
                <div className="space-y-1">
                  <p className="text-sm font-semibold text-slate-100">{c.label}</p>
                  <p className="text-xs text-slate-400">{c.explanation}</p>
                </div>

                <div className="flex items-center gap-1 p-1 bg-slate-950 border border-slate-800 rounded-lg shrink-0">
                  {(
                    [
                      { id: 'MET', label: 'Met' },
                      { id: 'PARTIAL', label: 'Partial' },
                      { id: 'NOT_MET', label: 'Not Met' },
                    ] as const
                  ).map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setEvaluations((prev) => ({ ...prev, [c.id]: opt.id }))}
                      className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer ${
                        evaluations[c.id] === opt.id
                          ? opt.id === 'MET'
                            ? 'bg-emerald-600 text-white'
                            : opt.id === 'NOT_MET'
                              ? 'bg-red-600 text-white'
                              : 'bg-amber-500 text-slate-950'
                          : 'text-slate-400 hover:text-slate-200'
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Step 2: Select Prevailing Party & Remedy */}
        <section className="bg-[#131C2E] border border-slate-800 rounded-xl p-6 space-y-5">
          <h2 className="font-display text-lg font-semibold text-slate-100">
            02. Prevailing Counsel &amp; Order
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <button
              type="button"
              onClick={() => handleWinnerChange('plaintiff')}
              className={`p-4 rounded-xl border text-left transition-all flex items-center gap-3.5 cursor-pointer ${
                winner === 'plaintiff'
                  ? 'bg-red-950/40 border-red-400'
                  : 'bg-slate-900/70 border-slate-800 hover:border-slate-600'
              }`}
            >
              <RoleEmblem role="plaintiff" size="sm" />
              <div>
                <p className="text-xs font-semibold text-red-300">Rule for Plaintiff</p>
                <p className="text-base font-semibold text-slate-100">{roster.plaintiff}</p>
              </div>
            </button>

            <button
              type="button"
              onClick={() => handleWinnerChange('defense')}
              className={`p-4 rounded-xl border text-left transition-all flex items-center gap-3.5 cursor-pointer ${
                winner === 'defense'
                  ? 'bg-blue-950/40 border-blue-400'
                  : 'bg-slate-900/70 border-slate-800 hover:border-slate-600'
              }`}
            >
              <RoleEmblem role="defense" size="sm" />
              <div>
                <p className="text-xs font-semibold text-blue-300">Rule for Defense</p>
                <p className="text-base font-semibold text-slate-100">{roster.defense}</p>
              </div>
            </button>
          </div>

          <div className="space-y-2">
            <p className="text-xs font-mono uppercase tracking-wider text-slate-400">
              Select Disposition
            </p>
            <div className="grid grid-cols-1 gap-2">
              {rulingChoices.map((choice) => (
                <button
                  key={choice}
                  type="button"
                  onClick={() => {
                    setSelectedRuling(choice);
                    setCustomRuling('');
                  }}
                  className={`text-left px-4 py-3 rounded-lg border text-sm font-medium transition-colors cursor-pointer ${
                    selectedRuling === choice && !customRuling.trim()
                      ? 'bg-amber-950/40 border-amber-400 text-amber-100'
                      : 'bg-slate-900 border-slate-800 text-slate-300 hover:border-slate-600'
                  }`}
                >
                  {choice}
                </button>
              ))}
            </div>
          </div>

          <label className="block space-y-1.5">
            <span className="text-xs text-slate-400">
              Or write a custom order / sentence (optional)
            </span>
            <input
              type="text"
              value={customRuling}
              onChange={(e) => setCustomRuling(e.target.value)}
              placeholder="e.g., Judgment for Defense, plus Plaintiff owes $50 apology pastries"
              className="w-full px-3.5 py-2.5 text-sm rounded-lg bg-slate-900 border border-slate-700 text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-amber-400"
            />
          </label>
        </section>

        {/* Step 3: Bench Opinion */}
        <section className="bg-[#131C2E] border border-slate-800 rounded-xl p-6 space-y-4">
          <h2 className="font-display text-lg font-semibold text-slate-100">
            03. Written Bench Opinion (Optional)
          </h2>
          <textarea
            rows={3}
            value={opinion}
            onChange={(e) => setOpinion(e.target.value)}
            placeholder="Explain which evidence or argument tipped the scales..."
            className="w-full px-3.5 py-2.5 text-sm rounded-lg bg-slate-900 border border-slate-700 text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-amber-400"
          />

          <div className="pt-2 flex justify-end">
            <button
              type="submit"
              className="inline-flex items-center gap-2.5 px-7 py-3.5 text-sm font-semibold text-slate-950 bg-amber-400 rounded-lg hover:bg-amber-300 transition-colors cursor-pointer"
            >
              <Gavel className="w-4 h-4" />
              <span>Deliver Verdict</span>
            </button>
          </div>
        </section>
      </form>
    </main>
  );
}
