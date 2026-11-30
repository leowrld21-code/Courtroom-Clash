import { useEffect, useState } from 'react';
import {
  ArrowRight,
  Plus,
  RefreshCw,
  Shuffle,
  Smartphone,
  Sparkles,
  Users,
} from 'lucide-react';
import type {
  CaseFile,
  CaseTone,
  PlayMode,
  PlayerRoster,
  RoundHistoryItem,
  TrialFormat,
} from '../types/game';
import { RoleEmblem } from './RoleEmblem';

interface TitleMenuProps {
  cases: CaseFile[];
  selectedCaseId: string;
  onSelectCase: (id: string) => void;
  trialFormat: TrialFormat;
  onSetTrialFormat: (format: TrialFormat) => void;
  roster: PlayerRoster;
  onUpdateRoster: (roster: PlayerRoster) => void;
  onRotateRoles: () => void;
  onStartTrial: () => void;
  onOpenCustomCase: () => void;
  onGenerateImprovCase: (tone: CaseTone) => void;
  onCreateMultiRoom: () => Promise<void> | void;
  onJoinMultiRoom: (code: string) => Promise<void> | void;
  roomError: string;
  history: RoundHistoryItem[];
}

export function TitleMenu({
  cases,
  selectedCaseId,
  onSelectCase,
  trialFormat,
  onSetTrialFormat,
  roster,
  onUpdateRoster,
  onRotateRoles,
  onStartTrial,
  onOpenCustomCase,
  onGenerateImprovCase,
  onCreateMultiRoom,
  onJoinMultiRoom,
  roomError,
  history,
}: TitleMenuProps) {
  const [heroImgError, setHeroImgError] = useState(false);
  const [playMode, setPlayMode] = useState<PlayMode>('PASS_AND_PLAY');
  const [toneFilter, setToneFilter] = useState<'All' | CaseTone>('All');
  const [joinCode, setJoinCode] = useState('');
  const [multiBusy, setMultiBusy] = useState<'create' | 'join' | null>(null);

  useEffect(() => {
    if (roomError) {
      setPlayMode('MULTI_DEVICE');
    }
  }, [roomError]);

  const filteredCases =
    toneFilter === 'All' ? cases : cases.filter((c) => c.tone === toneFilter);
  const selectedCase = cases.find((c) => c.id === selectedCaseId) || cases[0];

  const handleRandomCase = () => {
    const pool =
      filteredCases.length > 1
        ? filteredCases.filter((c) => c.id !== selectedCaseId)
        : cases;
    const pick = pool[Math.floor(Math.random() * pool.length)];
    if (pick) onSelectCase(pick.id);
  };

  const handleImprov = () => {
    const allTones: CaseTone[] = ['Criminal', 'Drama', 'Everyday', 'SciFiFantasy'];
    const tone: CaseTone =
      toneFilter === 'All'
        ? allTones[Math.floor(Math.random() * allTones.length)]
        : toneFilter;
    onGenerateImprovCase(tone);
  };

  return (
    <main className="max-w-7xl mx-auto px-6 py-10 space-y-12">
      {/* Split Hero & Setup */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
        <div className="lg:col-span-7 flex flex-col justify-between bg-[#131C2E] border border-slate-800 rounded-xl p-8 space-y-6">
          <div className="space-y-4">
            <p className="text-xs font-mono uppercase tracking-wider text-amber-400">
              {trialFormat === 'OPEN_VERDICT_2P'
                ? 'Two-Player Open Verdict Mode'
                : 'Three-Player Local Courtroom Game'}
            </p>
            <h1 className="font-display text-4xl sm:text-5xl font-semibold tracking-tight text-slate-50 text-balance leading-[1.12]">
              {trialFormat === 'OPEN_VERDICT_2P'
                ? 'Two counsels. Unseal the truth together.'
                : 'Two counsels. One bench. Every fact is contested.'}
            </h1>
            <p className="text-base text-slate-300 leading-relaxed max-w-2xl">
              {trialFormat === 'OPEN_VERDICT_2P'
                ? 'Play head-to-head with no Judge needed. Argue your case from secret briefs and exhibits, then unseal the Hidden Truth and 3 legal questions to agree on the verdict.'
                : 'Play together on one shared screen or sync across 3 separate phones so Plaintiff, Defense, and the Judge each hold private files, secret wildcard motions, and witness cross-examinations.'}
            </p>
          </div>

          {/* Format & Device Switcher */}
          <div className="space-y-4 pt-4 border-t border-slate-800">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-1 p-1 bg-slate-900 border border-slate-800 rounded-lg">
                <button
                  type="button"
                  onClick={() => onSetTrialFormat('STANDARD_3P')}
                  className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
                    trialFormat === 'STANDARD_3P'
                      ? 'bg-slate-800 text-amber-300'
                      : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  3 Players (With Judge)
                </button>
                <button
                  type="button"
                  onClick={() => onSetTrialFormat('OPEN_VERDICT_2P')}
                  className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
                    trialFormat === 'OPEN_VERDICT_2P'
                      ? 'bg-slate-800 text-amber-300'
                      : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  2 Players (Open Verdict)
                </button>
              </div>

              {playMode === 'PASS_AND_PLAY' && (
                <button
                  type="button"
                  onClick={onRotateRoles}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-300 bg-slate-800/80 border border-slate-700 rounded-lg hover:bg-slate-800 hover:text-slate-100 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                  <span>{trialFormat === 'OPEN_VERDICT_2P' ? 'Swap Sides' : 'Rotate Roles'}</span>
                </button>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-1 p-1 bg-slate-900 border border-slate-800 rounded-lg w-fit">
              <button
                type="button"
                onClick={() => setPlayMode('PASS_AND_PLAY')}
                className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
                  playMode === 'PASS_AND_PLAY'
                    ? 'bg-slate-800 text-amber-300'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                <Users className="w-3.5 h-3.5" />
                <span>Single Device (Pass &amp; Play)</span>
              </button>
              <button
                type="button"
                onClick={() => setPlayMode('MULTI_DEVICE')}
                className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
                  playMode === 'MULTI_DEVICE'
                    ? 'bg-slate-800 text-amber-300'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                <Smartphone className="w-3.5 h-3.5" />
                <span>
                  {trialFormat === 'OPEN_VERDICT_2P' ? '2-Phone Live Room' : '3-Phone Live Room'}
                </span>
              </button>
            </div>

            {playMode === 'PASS_AND_PLAY' ? (
              <div
                className={`grid grid-cols-1 gap-4 ${
                  trialFormat === 'OPEN_VERDICT_2P' ? 'sm:grid-cols-2' : 'sm:grid-cols-3'
                }`}
              >
                <label className="block bg-slate-900/70 border border-slate-800 rounded-xl p-3.5 space-y-2.5 focus-within:border-red-500/70 transition-colors">
                  <div className="flex items-center gap-2.5">
                    <RoleEmblem role="plaintiff" size="sm" />
                    <div className="min-w-0">
                      <span className="block text-xs font-semibold text-red-300">Plaintiff</span>
                      <span className="block text-[11px] text-slate-400">Brings the Claim</span>
                    </div>
                  </div>
                  <input
                    type="text"
                    value={roster.plaintiff}
                    onChange={(e) => onUpdateRoster({ ...roster, plaintiff: e.target.value })}
                    maxLength={24}
                    placeholder="Player 1 Name"
                    className="w-full px-3 py-2 text-sm bg-slate-950/70 border border-slate-700/80 rounded-lg text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-red-400"
                  />
                </label>

                <label className="block bg-slate-900/70 border border-slate-800 rounded-xl p-3.5 space-y-2.5 focus-within:border-blue-500/70 transition-colors">
                  <div className="flex items-center gap-2.5">
                    <RoleEmblem role="defense" size="sm" />
                    <div className="min-w-0">
                      <span className="block text-xs font-semibold text-blue-300">Defense</span>
                      <span className="block text-[11px] text-slate-400">Rebuts &amp; Shields</span>
                    </div>
                  </div>
                  <input
                    type="text"
                    value={roster.defense}
                    onChange={(e) => onUpdateRoster({ ...roster, defense: e.target.value })}
                    maxLength={24}
                    placeholder="Player 2 Name"
                    className="w-full px-3 py-2 text-sm bg-slate-950/70 border border-slate-700/80 rounded-lg text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-blue-400"
                  />
                </label>

                {trialFormat === 'STANDARD_3P' && (
                  <label className="block bg-slate-900/70 border border-slate-800 rounded-xl p-3.5 space-y-2.5 focus-within:border-amber-500/70 transition-colors">
                    <div className="flex items-center gap-2.5">
                      <RoleEmblem role="judge" size="sm" />
                      <div className="min-w-0">
                        <span className="block text-xs font-semibold text-amber-300">The Judge</span>
                        <span className="block text-[11px] text-slate-400">Rules &amp; Decides</span>
                      </div>
                    </div>
                    <input
                      type="text"
                      value={roster.judge}
                      onChange={(e) => onUpdateRoster({ ...roster, judge: e.target.value })}
                      maxLength={24}
                      placeholder="Player 3 Name"
                      className="w-full px-3 py-2 text-sm bg-slate-950/70 border border-slate-700/80 rounded-lg text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-amber-400"
                    />
                  </label>
                )}
              </div>
            ) : (
              <div className="bg-slate-900/70 border border-slate-800 rounded-xl p-5 space-y-4">
                <p className="text-sm text-slate-300 leading-relaxed">
                  {trialFormat === 'OPEN_VERDICT_2P'
                    ? 'Host a 2-phone live room to get a scannable QR code and Room Code. Plaintiff and Defense join on their own phones, then unseal the Hidden Truth together at the end.'
                    : 'Host a live room to get a scannable QR code and 4-letter Room Code. Plaintiff, Defense, and the Judge each join on their own phone with isolated private briefs.'}
                </p>

                {roomError && (
                  <div className="p-3 rounded-lg bg-red-950/60 border border-red-700/60 text-xs text-red-200">
                    {roomError}
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <button
                    type="button"
                    disabled={multiBusy !== null}
                    onClick={async () => {
                      setMultiBusy('create');
                      try {
                        await onCreateMultiRoom();
                      } finally {
                        setMultiBusy(null);
                      }
                    }}
                    className="py-3 px-4 rounded-lg bg-amber-400 text-slate-950 hover:bg-amber-300 disabled:opacity-60 text-sm font-semibold flex items-center justify-center gap-2 transition-colors cursor-pointer"
                  >
                    <Smartphone className="w-4 h-4" />
                    <span>
                      {multiBusy === 'create'
                        ? 'Creating Room...'
                        : trialFormat === 'OPEN_VERDICT_2P'
                          ? 'Create 2-Phone Room'
                          : 'Create 3-Phone Room'}
                    </span>
                  </button>

                  <form
                    onSubmit={async (e) => {
                      e.preventDefault();
                      if (multiBusy !== null) return;
                      setMultiBusy('join');
                      try {
                        await onJoinMultiRoom(joinCode);
                      } finally {
                        setMultiBusy(null);
                      }
                    }}
                    className="flex items-center gap-2"
                  >
                    <input
                      type="text"
                      value={joinCode}
                      onChange={(e) => setJoinCode(e.target.value.toUpperCase())}
                      maxLength={4}
                      placeholder="Code (e.g. K7M2)"
                      className="flex-1 min-w-0 px-3 py-3 text-sm font-mono uppercase rounded-lg bg-slate-950 border border-slate-700 text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-amber-400"
                    />
                    <button
                      type="submit"
                      disabled={multiBusy !== null}
                      className="px-4 py-3 rounded-lg bg-slate-800 border border-slate-700 text-slate-100 hover:bg-slate-700 disabled:opacity-60 text-sm font-semibold shrink-0 cursor-pointer"
                    >
                      {multiBusy === 'join' ? 'Joining...' : 'Join'}
                    </button>
                  </form>
                </div>
              </div>
            )}
          </div>

          <div className="pt-2 flex flex-wrap items-center justify-between gap-4">
            <div className="text-xs text-slate-400">
              <span>Selected Docket:</span>{' '}
              <span className="text-slate-200 font-medium">{selectedCase.title}</span>
            </div>

            {playMode === 'PASS_AND_PLAY' && (
              <button
                type="button"
                onClick={onStartTrial}
                className="inline-flex items-center gap-2 px-6 py-3 text-sm font-semibold text-slate-950 bg-amber-400 rounded-lg hover:bg-amber-300 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <span>Start Trial</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>

        {/* Hero Visual */}
        <div className="lg:col-span-5 relative rounded-xl overflow-hidden border border-slate-800 bg-[#131C2E] min-h-[280px]">
          {heroImgError ? (
            <div className="h-full w-full flex flex-col items-center justify-center p-8 text-center bg-gradient-to-br from-slate-900 via-[#131C2E] to-slate-950">
              <RoleEmblem role="judge" size="lg" />
              <p className="mt-4 font-display text-lg text-slate-200">Presiding Courtroom</p>
              <p className="mt-1 text-xs text-slate-400">
                {trialFormat === 'OPEN_VERDICT_2P'
                  ? 'Oral advocacy for 2 players'
                  : 'Oral advocacy for 3 players'}
              </p>
            </div>
          ) : (
            <img
              src="/src/assets/images/courtroom_bench_hero_1795898379990.jpg"
              alt="Mahogany courtroom bench with brass scales of justice, wooden gavel, and legal briefs"
              referrerPolicy="no-referrer"
              onError={() => setHeroImgError(true)}
              className="w-full h-full object-cover lg:h-full"
            />
          )}
          <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/85 via-black/45 to-transparent p-6">
            <p className="text-xs font-mono text-amber-300 tabular-nums">
              Docket {selectedCase.docketNumber}
            </p>
            <p className="font-display text-lg font-medium text-white mt-0.5">
              {selectedCase.title}
            </p>
            <p className="text-xs text-slate-300 mt-1 line-clamp-2">
              {selectedCase.statutes?.[0]
                ? `${selectedCase.statutes[0].code} · ${selectedCase.claimOrCharge}`
                : selectedCase.claimOrCharge}
            </p>
          </div>
        </div>
      </section>

      {/* Case Docket & Tone Packs */}
      <section className="space-y-6">
        <div className="flex flex-wrap items-end justify-between gap-4 border-b border-slate-800 pb-4">
          <div className="space-y-1">
            <h2 className="font-display text-2xl font-semibold text-slate-100">
              Case Tone Packs &amp; Docket
            </h2>
            <p className="text-sm text-slate-400">
              Filter by tone pack, generate an instant improv case, or draft your own dispute.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="flex items-center gap-1 p-1 bg-slate-900 border border-slate-800 rounded-lg overflow-x-auto">
              {(
                [
                  { id: 'All', label: 'All Packs' },
                  { id: 'Criminal', label: 'Murder & Criminal' },
                  { id: 'Everyday', label: 'Everyday Disputes' },
                  { id: 'Drama', label: 'Legal Drama' },
                  { id: 'SciFiFantasy', label: 'Sci-Fi & Fantasy' },
                ] as const
              ).map((pack) => (
                <button
                  key={pack.id}
                  type="button"
                  onClick={() => setToneFilter(pack.id)}
                  className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    toneFilter === pack.id
                      ? 'bg-slate-800 text-amber-300'
                      : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  {pack.label}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={handleImprov}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-amber-300 bg-amber-950/40 border border-amber-700/50 rounded-lg hover:bg-amber-950/70 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>Generate Improv Case</span>
            </button>

            <button
              type="button"
              onClick={handleRandomCase}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-slate-200 bg-slate-800 border border-slate-700 rounded-lg hover:bg-slate-700 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Shuffle className="w-3.5 h-3.5" />
              <span>Random</span>
            </button>

            <button
              type="button"
              onClick={onOpenCustomCase}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-slate-200 bg-slate-800 border border-slate-700 rounded-lg hover:bg-slate-700 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Custom Case</span>
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredCases.map((c) => {
            const isSelected = c.id === selectedCase.id;
            return (
              <button
                key={c.id}
                type="button"
                onClick={() => onSelectCase(c.id)}
                className={`text-left rounded-xl p-6 transition-all border flex flex-col justify-between gap-4 cursor-pointer ${
                  isSelected
                    ? 'bg-[#192338] border-amber-400 shadow-lg shadow-amber-950/20'
                    : 'bg-[#131C2E] border-slate-800 hover:border-slate-600'
                }`}
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-2 text-xs text-slate-400">
                    <span className="font-mono tabular-nums text-slate-400">
                      {c.docketNumber} · {c.category}
                    </span>
                    <span className={isSelected ? 'text-amber-300 font-semibold' : 'text-slate-400'}>
                      {isSelected ? 'Selected' : c.difficulty}
                    </span>
                  </div>

                  <h3 className="font-display text-lg font-semibold text-slate-100 leading-snug">
                    {c.title}
                  </h3>

                  <p className="text-sm text-slate-300 leading-relaxed line-clamp-3">
                    {c.publicSummary}
                  </p>
                </div>

                <div className="pt-3 border-t border-slate-800/80 text-xs text-slate-400 flex items-center justify-between gap-2">
                  <span className="truncate font-mono text-[11px] text-amber-300/90">
                    {c.statutes?.[0]?.code || c.claimOrCharge}
                  </span>
                  <span className="shrink-0 font-mono text-slate-300">
                    {c.witnesses?.length ? `${c.witnesses.length} Witnesses · ` : ''}
                    {c.plaintiff.exhibits.length + c.defense.exhibits.length} Exhibits
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Session Verdict Ledger */}
      {history.length > 0 && (
        <section className="space-y-4 pt-4 border-t border-slate-800">
          <h2 className="font-display text-xl font-semibold text-slate-100">
            Session Court Ledger
          </h2>
          <div className="bg-[#131C2E] border border-slate-800 rounded-xl overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-slate-800 text-xs text-slate-400 bg-slate-900/50">
                  <tr>
                    <th className="py-3 px-4 font-medium">Docket</th>
                    <th className="py-3 px-4 font-medium">Case</th>
                    <th className="py-3 px-4 font-medium">Prevailing Counsel</th>
                    <th className="py-3 px-4 font-medium">Presiding Judge</th>
                    <th className="py-3 px-4 font-medium">Ruling</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/70 text-slate-300">
                  {history.map((item) => (
                    <tr key={item.id}>
                      <td className="py-3 px-4 font-mono text-xs tabular-nums text-slate-400">
                        {item.docketNumber}
                      </td>
                      <td className="py-3 px-4 font-medium text-slate-100">{item.caseTitle}</td>
                      <td className="py-3 px-4">
                        <span
                          className={
                            item.settled
                              ? 'text-emerald-300'
                              : item.winner === 'plaintiff'
                                ? 'text-red-300'
                                : item.winner === 'defense'
                                  ? 'text-blue-300'
                                  : 'text-amber-300'
                          }
                        >
                          {item.settled
                            ? 'Settled Out of Court'
                            : item.winner === 'tie'
                              ? 'Split Settlement (Tie)'
                              : `${item.winnerName} (${item.winner === 'plaintiff' ? 'Plaintiff' : 'Defense'})`}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-amber-300">{item.judgeName}</td>
                      <td className="py-3 px-4 text-slate-300">{item.rulingSummary}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </section>
      )}
    </main>
  );
}
