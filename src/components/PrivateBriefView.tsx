import { useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  BookOpen,
  CheckSquare,
  FileText,
  Sparkles,
  Square,
  Users,
} from 'lucide-react';
import { CaseFile } from '../types/game';
import { RoleEmblem } from './RoleEmblem';

interface PrivateBriefViewProps {
  side: 'plaintiff' | 'defense';
  playerName: string;
  caseFile: CaseFile;
  nextButtonLabel: string;
  onComplete: () => void;
}

export function PrivateBriefView({
  side,
  playerName,
  caseFile,
  nextButtonLabel,
  onComplete,
}: PrivateBriefViewProps) {
  const brief = side === 'plaintiff' ? caseFile.plaintiff : caseFile.defense;
  const [checkedFacts, setCheckedFacts] = useState<Record<number, boolean>>({});

  const toggleFact = (idx: number) => {
    setCheckedFacts((prev) => ({ ...prev, [idx]: !prev[idx] }));
  };

  const roleAccent = side === 'plaintiff' ? 'text-red-300' : 'text-blue-300';

  return (
    <main className="max-w-5xl mx-auto px-6 py-10 space-y-8">
      {/* Header Banner */}
      <div className="bg-[#131C2E] border border-slate-800 rounded-xl p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-6">
        <div className="flex items-start gap-4">
          <RoleEmblem role={side} size="md" />
          <div className="space-y-1">
            <p className="text-xs font-mono text-slate-400 tabular-nums">
              Confidential Case File · Docket {caseFile.docketNumber}
            </p>
            <h1 className="font-display text-2xl sm:text-3xl font-semibold text-slate-50">
              {caseFile.title}
            </h1>
            <p className="text-sm text-slate-300">
              <span className={`font-semibold ${roleAccent}`}>{brief.partyLabel}</span> ({playerName})
              · Representing {brief.clientName}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={onComplete}
          className="inline-flex items-center justify-center gap-2 px-5 py-3 text-sm font-semibold text-slate-950 bg-amber-400 rounded-lg hover:bg-amber-300 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          <span>{nextButtonLabel}</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left: Legal Brief */}
        <section className="lg:col-span-7 bg-[#F8FAFC] text-slate-900 rounded-xl p-6 sm:p-8 space-y-6 shadow-lg">
          <div className="space-y-2 pb-5 border-b border-slate-200">
            <p className="text-xs font-mono uppercase tracking-wider text-slate-500">
              Public Complaint &amp; Relief Sought
            </p>
            <p className="text-sm text-slate-700 leading-relaxed">{caseFile.publicSummary}</p>
            <p className="text-sm font-semibold text-slate-900 pt-1">
              Claim: {caseFile.claimOrCharge} · Seeking: {caseFile.reliefSought}
            </p>
          </div>

          <div className="space-y-2 pb-5 border-b border-slate-200">
            <p className="text-xs font-mono uppercase tracking-wider text-slate-500">
              Your Objective
            </p>
            <p className="text-base font-medium text-slate-900 leading-relaxed">
              {brief.objective}
            </p>
          </div>

          <div className="space-y-3">
            <div className="flex items-center justify-between gap-2">
              <h2 className="font-display text-xl font-semibold text-slate-900">
                Confidential Facts
              </h2>
              <span className="text-xs text-slate-500">Only you know these</span>
            </div>

            <ul className="space-y-2.5">
              {brief.confidentialFacts.map((fact, idx) => {
                const checked = !!checkedFacts[idx];
                return (
                  <li key={idx}>
                    <button
                      type="button"
                      onClick={() => toggleFact(idx)}
                      className={`w-full text-left p-3.5 rounded-lg border transition-colors flex items-start gap-3 cursor-pointer ${
                        checked
                          ? 'bg-slate-100 border-slate-200 text-slate-500'
                          : 'bg-white border-slate-200 text-slate-800 hover:border-slate-400'
                      }`}
                    >
                      {checked ? (
                        <CheckSquare className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" />
                      ) : (
                        <Square className="w-4 h-4 text-slate-400 shrink-0 mt-0.5" />
                      )}
                      <span className="text-sm leading-relaxed">{fact}</span>
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>

          <div className="p-4 rounded-lg bg-amber-50 border border-amber-200 text-amber-950 flex items-start gap-3">
            <AlertTriangle className="w-5 h-5 text-amber-700 shrink-0 mt-0.5" />
            <div className="space-y-1">
              <p className="text-xs font-semibold uppercase tracking-wider text-amber-800">
                Watch Out — Client Vulnerability
              </p>
              <p className="text-sm leading-relaxed">{brief.vulnerability}</p>
            </div>
          </div>

          {caseFile.statutes && caseFile.statutes.length > 0 && (
            <div className="space-y-3 pt-4 border-t border-slate-200">
              <div className="flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-slate-500">
                <BookOpen className="w-4 h-4 text-slate-600" />
                <span>Applicable Law &amp; Statutes</span>
              </div>
              <div className="space-y-2.5">
                {caseFile.statutes.map((st, idx) => (
                  <div
                    key={idx}
                    className="p-3.5 rounded-lg bg-white border border-slate-200 space-y-1"
                  >
                    <p className="text-xs font-mono font-semibold text-slate-900">
                      {st.code} · {st.title}
                    </p>
                    <p className="text-xs text-slate-700 leading-relaxed">{st.summary}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {caseFile.witnesses && caseFile.witnesses.length > 0 && (
            <div className="space-y-3 pt-4 border-t border-slate-200">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-slate-500">
                  <Users className="w-4 h-4 text-slate-600" />
                  <span>Witness Roster &amp; Cross-Exam Angles</span>
                </div>
                <span className="text-[11px] text-slate-500">Cite &amp; subpoena in open court</span>
              </div>
              <div className="space-y-2.5">
                {caseFile.witnesses.map((w) => {
                  const sideLabel =
                    w.side === 'plaintiff'
                      ? 'Plaintiff Witness'
                      : w.side === 'defense'
                        ? 'Defense Witness'
                        : 'Neutral / Court Witness';
                  const showHook = w.side !== side;
                  return (
                    <div
                      key={w.id}
                      className="p-3.5 rounded-lg bg-white border border-slate-200 space-y-1.5"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <p className="text-sm font-semibold text-slate-900">
                          {w.name}{' '}
                          <span className="font-normal text-slate-500">· {w.role}</span>
                        </p>
                        <span className="text-[11px] font-mono text-slate-500">{sideLabel}</span>
                      </div>
                      <p className="text-xs text-slate-700 leading-relaxed">
                        <span className="font-semibold text-slate-900">Sworn Statement: </span>
                        {w.directTestimony}
                      </p>
                      {showHook && (
                        <p className="p-2.5 rounded bg-slate-100 border border-slate-200 text-xs text-slate-800 leading-relaxed">
                          <span className="font-semibold text-amber-900">Cross-Exam Angle: </span>
                          {w.crossExamHook}
                        </p>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </section>

        {/* Right: Wildcard Motion & Exhibit Cards */}
        <section className="lg:col-span-5 space-y-5">
          <div className="bg-[#192338] border border-amber-500/50 rounded-xl p-5 space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 font-mono text-xs font-semibold text-amber-300">
                <Sparkles className="w-3.5 h-3.5" />
                <span>Secret Wildcard Motion</span>
              </span>
              <span className="text-[11px] font-mono text-slate-400">{brief.wildcard.category}</span>
            </div>
            <h2 className="font-display text-lg font-semibold text-slate-100">
              {brief.wildcard.title}
            </h2>
            <p className="text-sm text-slate-300 leading-relaxed">{brief.wildcard.description}</p>
            <p className="pt-2 border-t border-slate-800 text-xs text-amber-200/90">
              Effect: {brief.wildcard.effectText}
            </p>
          </div>

          <div className="space-y-3">
            <div className="space-y-1">
              <h2 className="font-display text-xl font-semibold text-slate-100">
                Your Exhibit Cards ({brief.exhibits.length})
              </h2>
              <p className="text-xs text-slate-400 leading-relaxed">
                Place these face-up into the official courtroom record during open trial.
              </p>
            </div>

            <div className="space-y-4">
              {brief.exhibits.map((exhibit) => (
                <article
                  key={exhibit.id}
                  className="bg-[#131C2E] border border-slate-700/80 rounded-xl p-5 space-y-3"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-xs font-semibold text-amber-300">
                      {exhibit.code}
                    </span>
                    <FileText className="w-4 h-4 text-slate-400" />
                  </div>
                  <h3 className="font-display text-base font-semibold text-slate-100">
                    {exhibit.title}
                  </h3>
                  <p className="text-sm text-slate-300 leading-relaxed">{exhibit.summary}</p>
                  <p className="pt-2 border-t border-slate-800 text-xs text-slate-400">
                    Strategy: {exhibit.tacticalNote}
                  </p>
                </article>
              ))}
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}
