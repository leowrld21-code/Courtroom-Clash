import { Gavel, Scale, HelpCircle } from 'lucide-react';
import { CaseFile } from '../types/game';
import { RoleEmblem } from './RoleEmblem';

interface JudgeBriefViewProps {
  playerName: string;
  caseFile: CaseFile;
  onStartCourt: () => void;
}

export function JudgeBriefView({ playerName, caseFile, onStartCourt }: JudgeBriefViewProps) {
  const { judge } = caseFile;

  return (
    <main className="max-w-5xl mx-auto px-6 py-10 space-y-8">
      {/* Header Banner */}
      <div className="bg-[#131C2E] border border-slate-800 rounded-xl p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-6">
        <div className="flex items-start gap-4">
          <RoleEmblem role="judge" size="md" />
          <div className="space-y-1">
            <p className="text-xs font-mono text-amber-300 tabular-nums">
              Judicial Chambers Brief · Docket {caseFile.docketNumber}
            </p>
            <h1 className="font-display text-2xl sm:text-3xl font-semibold text-slate-50">
              {caseFile.title}
            </h1>
            <p className="text-sm text-slate-300">
              Presiding Magistrate: <span className="font-semibold text-amber-300">{playerName}</span>
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={onStartCourt}
          className="inline-flex items-center justify-center gap-2 px-6 py-3 text-sm font-semibold text-slate-950 bg-amber-400 rounded-lg hover:bg-amber-300 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          <Gavel className="w-4 h-4" />
          <span>Call Court to Order</span>
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left: Governing Law & Criteria */}
        <section className="lg:col-span-7 bg-[#F8FAFC] text-slate-900 rounded-xl p-6 sm:p-8 space-y-6 shadow-lg">
          <div className="space-y-2 pb-5 border-b border-slate-200">
            <div className="flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-slate-500">
              <Scale className="w-4 h-4 text-amber-700" />
              <span>Governing Legal Standard</span>
            </div>
            <h2 className="font-display text-xl font-semibold text-slate-900">
              {judge.legalStandard}
            </h2>
            <p className="text-sm text-slate-700 leading-relaxed">{judge.standardExplanation}</p>
          </div>

          <div className="space-y-3">
            <h3 className="font-display text-lg font-semibold text-slate-900">
              Elements You Will Evaluate
            </h3>
            <div className="space-y-3">
              {judge.criteria.map((item, idx) => (
                <div
                  key={item.id}
                  className="p-4 rounded-lg bg-white border border-slate-200 space-y-1"
                >
                  <p className="text-sm font-semibold text-slate-900">
                    0{idx + 1}. {item.label}
                  </p>
                  <p className="text-sm text-slate-600 leading-relaxed">{item.explanation}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Right: Secret Bench Questions */}
        <section className="lg:col-span-5 space-y-4">
          <div className="bg-[#131C2E] border border-slate-700/80 rounded-xl p-6 space-y-4">
            <div className="flex items-center gap-2 text-amber-300">
              <HelpCircle className="w-5 h-5" />
              <h2 className="font-display text-lg font-semibold">Secret Bench Prompts</h2>
            </div>
            <p className="text-xs text-slate-400 leading-relaxed">
              Both lawyers have hidden weaknesses. Use these prompts during open trial to test
              their stories under pressure.
            </p>
            <ul className="space-y-3 pt-2">
              {judge.benchQuestions.map((q, idx) => (
                <li
                  key={idx}
                  className="p-3.5 rounded-lg bg-slate-900/80 border border-slate-800 text-sm text-slate-200 leading-relaxed"
                >
                  {q}
                </li>
              ))}
            </ul>
          </div>

          <div className="bg-[#131C2E] border border-slate-800 rounded-xl p-5 space-y-2 text-xs text-slate-400 leading-relaxed">
            <p className="font-semibold text-slate-200">Your Authority in Open Court</p>
            <p>
              You control the argument timer, rule Sustained or Overruled on any counsel objection,
              and ask direct bench questions before delivering the final judgment.
            </p>
          </div>
        </section>
      </div>
    </main>
  );
}
