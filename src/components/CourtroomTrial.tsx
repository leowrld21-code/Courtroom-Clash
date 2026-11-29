import { useEffect, useState } from 'react';
import {
  AlertCircle,
  ArrowRight,
  Clock,
  Eye,
  FileCheck2,
  Flame,
  Gavel,
  Lock,
  Pause,
  Play,
  RotateCcw,
  ShieldAlert,
  Sparkles,
  UserCheck,
  X,
} from 'lucide-react';
import {
  CaseFile,
  CourtRecordEntry,
  Exhibit,
  HotSeatSession,
  ObjectionGrounds,
  ObjectionRecord,
  PlayedWildcard,
  PlayerRoster,
  SubmittedExhibit,
  TrialFormat,
  TrialStage,
} from '../types/game';
import { RoleEmblem } from './RoleEmblem';
import { JudgeSoundboard } from './JudgeSoundboard';
import { soundFX } from '../utils/sound';

interface CourtroomTrialProps {
  caseFile: CaseFile;
  roster: PlayerRoster;
  trialFormat?: TrialFormat;
  submittedExhibits: SubmittedExhibit[];
  playedWildcards: PlayedWildcard[];
  hotSeat: HotSeatSession | null;
  objections: ObjectionRecord[];
  courtRecord: CourtRecordEntry[];
  judgeNotes: string;
  onUpdateJudgeNotes: (notes: string) => void;
  onSubmitExhibit: (side: 'plaintiff' | 'defense', exhibit: Exhibit, stage: TrialStage) => void;
  onPlayWildcard: (side: 'plaintiff' | 'defense', stage: TrialStage) => void;
  onStartHotSeat: (
    calledBy: 'plaintiff' | 'defense' | 'judge',
    witnessSide: 'plaintiff' | 'defense',
    promptNote?: string
  ) => void;
  onNextHotSeat: () => void;
  onEndHotSeat: () => void;
  onRecordObjection: (
    raisedBy: 'plaintiff' | 'defense',
    grounds: ObjectionGrounds,
    ruling: 'SUSTAINED' | 'OVERRULED',
    stage: TrialStage
  ) => void;
  onStageChange: (stage: TrialStage) => void;
  onFinishHearing: () => void;
}

const STAGES: { id: TrialStage; label: string; hint: string }[] = [
  {
    id: 'OPENING',
    label: '01. Opening Statements',
    hint: 'Plaintiff speaks first, then Defense outlines their counter-narrative.',
  },
  {
    id: 'EVIDENCE',
    label: '02. Evidence & Rebuttal',
    hint: 'Present Exhibits, trigger Wildcards, call Hot Seat witnesses, and rule on Objections.',
  },
  {
    id: 'CLOSING',
    label: '03. Closing Arguments',
    hint: 'Summarize why the governing legal standard favors your client.',
  },
];

const OBJECTION_GROUNDS: ObjectionGrounds[] = [
  'Hearsay',
  'Relevance',
  'Speculation',
  'Leading Question',
  'Facts Not in Evidence',
];

export function CourtroomTrial({
  caseFile,
  roster,
  trialFormat = 'STANDARD_3P',
  submittedExhibits,
  playedWildcards,
  hotSeat,
  objections,
  courtRecord,
  judgeNotes,
  onUpdateJudgeNotes,
  onSubmitExhibit,
  onPlayWildcard,
  onStartHotSeat,
  onNextHotSeat,
  onEndHotSeat,
  onRecordObjection,
  onStageChange,
  onFinishHearing,
}: CourtroomTrialProps) {
  const isTwoPlayer = trialFormat === 'OPEN_VERDICT_2P';
  const [stage, setStage] = useState<TrialStage>('OPENING');
  const [timerPreset, setTimerPreset] = useState<number>(90);
  const [secondsLeft, setSecondsLeft] = useState<number>(90);
  const [timerRunning, setTimerRunning] = useState<boolean>(false);

  const [objectionChooserSide, setObjectionChooserSide] = useState<'plaintiff' | 'defense' | null>(
    null
  );
  const [pendingObjection, setPendingObjection] = useState<{
    raisedBy: 'plaintiff' | 'defense';
    grounds: ObjectionGrounds;
  } | null>(null);

  const [hotSeatChooserCaller, setHotSeatChooserCaller] = useState<
    'plaintiff' | 'defense' | 'judge' | null
  >(null);
  const [hotSeatPrompt, setHotSeatPrompt] = useState('');

  const [peekTarget, setPeekTarget] = useState<'plaintiff' | 'defense' | 'judge' | null>(null);
  const [peekUnlocked, setPeekUnlocked] = useState<boolean>(false);

  useEffect(() => {
    if (!timerRunning) return;
    const interval = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          setTimerRunning(false);
          soundFX.playBellChime();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(interval);
  }, [timerRunning]);

  const formatTime = (sec: number) => {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  };

  const handleSelectStage = (nextStage: TrialStage) => {
    if (nextStage === stage) return;
    setStage(nextStage);
    onStageChange(nextStage);
    setTimerRunning(false);
    setSecondsLeft(timerPreset);
  };

  const handleSetPreset = (secs: number) => {
    setTimerPreset(secs);
    setSecondsLeft(secs);
    setTimerRunning(false);
  };

  const isSubmitted = (exhibitId: string) =>
    submittedExhibits.some((item) => item.exhibit.id === exhibitId);

  const isWildcardPlayed = (side: 'plaintiff' | 'defense') =>
    playedWildcards.some((w) => w.side === side);

  const handleTriggerWildcard = (side: 'plaintiff' | 'defense') => {
    if (isWildcardPlayed(side)) return;
    const wc = side === 'plaintiff' ? caseFile.plaintiff.wildcard : caseFile.defense.wildcard;
    soundFX.playObjectionSting();
    if (wc.bonusSeconds) {
      setSecondsLeft((prev) => prev + wc.bonusSeconds!);
    }
    onPlayWildcard(side, stage);
  };

  const handleRaiseObjection = (side: 'plaintiff' | 'defense', grounds: ObjectionGrounds) => {
    soundFX.playObjectionSting();
    setObjectionChooserSide(null);
    if (isTwoPlayer) {
      onRecordObjection(side, grounds, 'OVERRULED', stage);
      return;
    }
    setTimerRunning(false);
    setPendingObjection({ raisedBy: side, grounds });
  };

  const handleRuleObjection = (ruling: 'SUSTAINED' | 'OVERRULED') => {
    if (!pendingObjection) return;
    soundFX.playGavelStrike();
    onRecordObjection(pendingObjection.raisedBy, pendingObjection.grounds, ruling, stage);
    setPendingObjection(null);
  };

  const openPeek = (target: 'plaintiff' | 'defense' | 'judge') => {
    setPeekTarget(target);
    setPeekUnlocked(false);
  };

  const closePeek = () => {
    setPeekTarget(null);
    setPeekUnlocked(false);
  };

  const pSustained = objections.filter(
    (o) => o.raisedBy === 'plaintiff' && o.ruling === 'SUSTAINED'
  ).length;
  const dSustained = objections.filter(
    (o) => o.raisedBy === 'defense' && o.ruling === 'SUSTAINED'
  ).length;
  const pNoted = objections.filter((o) => o.raisedBy === 'plaintiff').length;
  const dNoted = objections.filter((o) => o.raisedBy === 'defense').length;

  const activeStageInfo = STAGES.find((s) => s.id === stage) || STAGES[0];

  return (
    <main className="max-w-7xl mx-auto px-6 py-8 space-y-6">
      {/* Top Trial Control Strip */}
      <section className="bg-[#131C2E] border border-slate-800 rounded-xl p-5 space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-1">
            <p className="text-xs font-mono text-amber-300 tabular-nums">
              Open Court · Docket {caseFile.docketNumber}
            </p>
            <h1 className="font-display text-2xl font-semibold text-slate-50">{caseFile.title}</h1>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="flex items-center gap-2 bg-slate-900 border border-slate-800 rounded-lg px-3 py-1.5">
              <Clock className="w-4 h-4 text-slate-400" />
              <span
                className={`font-mono text-base font-semibold tabular-nums ${
                  secondsLeft <= 10 && secondsLeft > 0
                    ? 'text-red-400'
                    : secondsLeft === 0
                      ? 'text-amber-300'
                      : 'text-slate-100'
                }`}
              >
                {formatTime(secondsLeft)}
              </span>

              <div className="flex items-center gap-1 pl-2 border-l border-slate-800">
                <button
                  type="button"
                  onClick={() => setTimerRunning((r) => !r)}
                  className="p-1.5 rounded hover:bg-slate-800 text-slate-200 cursor-pointer"
                  aria-label={timerRunning ? 'Pause timer' : 'Start timer'}
                >
                  {timerRunning ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setTimerRunning(false);
                    setSecondsLeft(timerPreset);
                  }}
                  className="p-1.5 rounded hover:bg-slate-800 text-slate-300 cursor-pointer"
                  aria-label="Reset timer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                </button>
              </div>

              <div className="hidden sm:flex items-center gap-1 pl-2 border-l border-slate-800 text-[11px] font-mono">
                {[60, 90, 120].map((preset) => (
                  <button
                    key={preset}
                    type="button"
                    onClick={() => handleSetPreset(preset)}
                    className={`px-1.5 py-0.5 rounded cursor-pointer ${
                      timerPreset === preset
                        ? 'bg-slate-700 text-amber-300'
                        : 'text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    {preset}s
                  </button>
                ))}
              </div>
            </div>

            <button
              type="button"
              onClick={onFinishHearing}
              className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-slate-950 bg-amber-400 rounded-lg hover:bg-amber-300 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Gavel className="w-4 h-4" />
              <span>{isTwoPlayer ? 'Proceed to Open Verdict' : 'Proceed to Ruling'}</span>
            </button>
          </div>
        </div>

        {/* Stage Stepper */}
        <div className="pt-3 border-t border-slate-800 flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-1.5 p-1 bg-slate-900 border border-slate-800 rounded-lg">
            {STAGES.map((s) => (
              <button
                key={s.id}
                type="button"
                onClick={() => handleSelectStage(s.id)}
                className={`px-3.5 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  stage === s.id
                    ? 'bg-slate-800 text-amber-300'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                {s.label}
              </button>
            ))}
          </div>
          <p className="text-xs text-slate-400">{activeStageInfo.hint}</p>
        </div>
      </section>

      {/* Active Witness Hot Seat Banner */}
      {hotSeat && hotSeat.active && (
        <section className="bg-amber-950/50 border border-amber-500/70 rounded-xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <Flame className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
            <div className="space-y-1">
              <p className="text-xs font-mono uppercase tracking-wider text-amber-300">
                Witness Hot Seat · Question {hotSeat.questionNumber} of {hotSeat.maxQuestions}
              </p>
              <p className="text-sm font-semibold text-slate-100">
                {hotSeat.witnessSide === 'plaintiff'
                  ? `${roster.plaintiff} (${caseFile.plaintiff.clientName})`
                  : `${roster.defense} (${caseFile.defense.clientName})`}{' '}
                is on the stand — answer in-character from your private brief!
              </p>
              <p className="text-xs text-amber-100/90">{hotSeat.promptNote}</p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={onNextHotSeat}
              className="px-4 py-2 text-xs font-semibold bg-amber-400 text-slate-950 rounded-lg hover:bg-amber-300 cursor-pointer"
            >
              {hotSeat.questionNumber < hotSeat.maxQuestions
                ? 'Next Question (2/2)'
                : 'Complete Hot Seat'}
            </button>
            <button
              type="button"
              onClick={onEndHotSeat}
              className="px-3 py-2 text-xs text-slate-300 hover:text-slate-100 cursor-pointer"
            >
              Dismiss
            </button>
          </div>
        </section>
      )}

      {/* 3-Column Courtroom Arena */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* LEFT COLUMN: Plaintiff Counsel */}
        <section className="lg:col-span-3 bg-[#131C2E] border border-slate-800 rounded-xl p-5 space-y-5">
          <div className="flex items-center gap-3 pb-4 border-b border-slate-800">
            <RoleEmblem role="plaintiff" size="sm" />
            <div className="min-w-0">
              <p className="text-xs font-semibold text-red-300">Plaintiff Counsel</p>
              <p className="text-base font-semibold text-slate-100 truncate">{roster.plaintiff}</p>
              <p className="text-xs text-slate-400 tabular-nums">
                {isTwoPlayer
                  ? `Objections Noted: ${pNoted}`
                  : `Sustained Objections: ${pSustained}`}
              </p>
            </div>
          </div>

          <div className="space-y-2.5">
            <div className="flex items-center justify-between">
              <h2 className="text-xs font-mono uppercase tracking-wider text-slate-400">
                Counsel Exhibits
              </h2>
              <button
                type="button"
                onClick={() => openPeek('plaintiff')}
                className="inline-flex items-center gap-1 text-xs font-medium text-red-300 hover:text-red-200 cursor-pointer"
              >
                <Eye className="w-3.5 h-3.5" />
                <span>Private Peek</span>
              </button>
            </div>

            <div className="space-y-2">
              {caseFile.plaintiff.exhibits.map((ex) => {
                const played = isSubmitted(ex.id);
                return (
                  <div
                    key={ex.id}
                    className={`p-3 rounded-lg border text-xs flex items-center justify-between gap-2 ${
                      played
                        ? 'bg-slate-900/40 border-slate-800/70 text-slate-500'
                        : 'bg-slate-900 border-slate-700/80 text-slate-200'
                    }`}
                  >
                    <div className="min-w-0">
                      <p className="font-mono font-semibold">{ex.code}</p>
                      <p className="truncate text-[11px] text-slate-400">
                        {played ? ex.title : 'Sealed until presented'}
                      </p>
                    </div>
                    {played ? (
                      <span className="text-[11px] font-medium text-emerald-400 shrink-0">
                        Admitted
                      </span>
                    ) : (
                      <button
                        type="button"
                        onClick={() => {
                          soundFX.playPaperFlip();
                          onSubmitExhibit('plaintiff', ex, stage);
                        }}
                        className="px-2.5 py-1.5 text-[11px] font-semibold bg-red-950/70 border border-red-700/60 text-red-200 rounded hover:bg-red-900/80 transition-colors shrink-0 cursor-pointer"
                      >
                        Present
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          <div className="space-y-2 pt-2 border-t border-slate-800">
            <button
              type="button"
              disabled={isWildcardPlayed('plaintiff')}
              onClick={() => handleTriggerWildcard('plaintiff')}
              className={`w-full py-2.5 px-3 rounded-lg border text-xs font-semibold flex items-center justify-center gap-2 transition-colors ${
                isWildcardPlayed('plaintiff')
                  ? 'bg-slate-900/40 border-slate-800 text-slate-500 cursor-default'
                  : 'bg-amber-950/40 border-amber-600/60 text-amber-200 hover:bg-amber-900/50 cursor-pointer'
              }`}
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>
                {isWildcardPlayed('plaintiff') ? 'Wildcard Played' : 'Trigger Secret Wildcard'}
              </span>
            </button>

            <button
              type="button"
              disabled={Boolean(hotSeat?.active)}
              onClick={() => setHotSeatChooserCaller('plaintiff')}
              className="w-full py-2.5 px-3 rounded-lg bg-slate-800 border border-slate-700 text-slate-200 hover:bg-slate-700 disabled:opacity-50 text-xs font-semibold flex items-center justify-center gap-2 transition-colors cursor-pointer"
            >
              <UserCheck className="w-3.5 h-3.5 text-amber-300" />
              <span>Call Witness Hot Seat</span>
            </button>

            <button
              type="button"
              onClick={() => setObjectionChooserSide('plaintiff')}
              className="w-full py-2.5 px-4 rounded-lg bg-red-600/20 border border-red-500/60 text-red-200 hover:bg-red-600/30 text-sm font-semibold flex items-center justify-center gap-2 transition-colors cursor-pointer"
            >
              <ShieldAlert className="w-4 h-4" />
              <span>Raise Objection</span>
            </button>
          </div>
        </section>

        {/* CENTER COLUMN: The Bench & Official Record */}
        <section className="lg:col-span-6 space-y-6">
          <div className="bg-[#131C2E] border border-slate-800 rounded-xl p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-slate-800">
              <div className="flex items-center gap-3">
                <RoleEmblem role="judge" size="sm" />
                <div>
                  <p className="text-xs font-semibold text-amber-300">
                    {isTwoPlayer ? 'Open Court (2-Player)' : 'Presiding Bench'}
                  </p>
                  <p className="text-sm font-semibold text-slate-100">
                    {isTwoPlayer ? 'Truth Unseals After Closing' : roster.judge}
                  </p>
                </div>
              </div>
              {!isTwoPlayer && (
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    disabled={Boolean(hotSeat?.active)}
                    onClick={() => setHotSeatChooserCaller('judge')}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-200 bg-slate-800 border border-slate-700 rounded-lg hover:bg-slate-700 disabled:opacity-50 transition-colors cursor-pointer"
                  >
                    <UserCheck className="w-3.5 h-3.5 text-amber-300" />
                    <span>Bench Sidebar</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => openPeek('judge')}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-amber-300 bg-amber-950/40 border border-amber-700/50 rounded-lg hover:bg-amber-950/70 transition-colors cursor-pointer"
                  >
                    <Lock className="w-3.5 h-3.5" />
                    <span>Chambers Peek</span>
                  </button>
                </div>
              )}
            </div>

            <div className="space-y-2 text-sm">
              <p className="text-slate-300 leading-relaxed">{caseFile.publicSummary}</p>
              <p className="text-xs text-slate-400">
                Governing Standard:{' '}
                <span className="text-slate-200 font-medium">{caseFile.judge.legalStandard}</span>
              </p>
            </div>

            <div className="pt-3 border-t border-slate-800">
              <JudgeSoundboard compact onTriggerCue={(cue) => soundFX.playSoundCue(cue)} />
            </div>
          </div>

          {/* Played Wildcards on the Record */}
          {playedWildcards.length > 0 && (
            <div className="space-y-2.5">
              {playedWildcards.map((pw) => (
                <div
                  key={pw.wildcard.id}
                  className="bg-amber-950/35 border border-amber-500/50 rounded-xl p-4 space-y-1"
                >
                  <div className="flex items-center justify-between text-xs font-mono text-amber-300">
                    <span className="inline-flex items-center gap-1.5">
                      <Sparkles className="w-3.5 h-3.5" />
                      <span>
                        Wildcard Motion ·{' '}
                        {pw.side === 'plaintiff' ? roster.plaintiff : roster.defense}
                      </span>
                    </span>
                    <span>{pw.timestamp}</span>
                  </div>
                  <p className="font-display text-base font-semibold text-slate-50">
                    {pw.wildcard.title}
                  </p>
                  <p className="text-xs text-slate-300">{pw.wildcard.description}</p>
                  <p className="text-xs font-medium text-amber-200">{pw.wildcard.effectText}</p>
                </div>
              ))}
            </div>
          )}

          {/* Admitted Exhibits */}
          <div className="space-y-3">
            <h2 className="font-display text-lg font-semibold text-slate-100">
              Exhibits Entered into Evidence ({submittedExhibits.length})
            </h2>

            {submittedExhibits.length === 0 ? (
              <div className="bg-[#131C2E]/60 border border-dashed border-slate-700 rounded-xl p-8 text-center space-y-2">
                <FileCheck2 className="w-6 h-6 text-slate-500 mx-auto" />
                <p className="text-sm font-medium text-slate-300">No exhibits admitted yet</p>
                <p className="text-xs text-slate-400 max-w-md mx-auto">
                  When either counsel clicks Present on an Exhibit Card (or submits it from Private
                  Peek), it appears face-up here for the whole courtroom.
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-3">
                {submittedExhibits.map((item) => (
                  <article
                    key={item.exhibit.id}
                    className="bg-[#F8FAFC] text-slate-900 rounded-xl p-5 border border-slate-200 shadow-md space-y-2"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                      <span className="font-mono font-semibold text-slate-700">
                        {item.exhibit.code} ·{' '}
                        <span
                          className={
                            item.side === 'plaintiff' ? 'text-red-700' : 'text-blue-700'
                          }
                        >
                          {item.side === 'plaintiff'
                            ? `${roster.plaintiff} (Plaintiff)`
                            : `${roster.defense} (Defense)`}
                        </span>
                      </span>
                      <span className="text-slate-500 font-mono tabular-nums">
                        {item.stage} · {item.timestamp}
                      </span>
                    </div>
                    <h3 className="font-display text-base font-semibold text-slate-950">
                      {item.exhibit.title}
                    </h3>
                    <p className="text-sm text-slate-700 leading-relaxed">{item.exhibit.summary}</p>
                  </article>
                ))}
              </div>
            )}
          </div>

          {/* Judge's Bench Notes & Official Record */}
          <div className="bg-[#131C2E] border border-slate-800 rounded-xl p-5 space-y-4">
            <div className="space-y-1.5">
              <label
                htmlFor="judge-notes"
                className="block text-xs font-mono uppercase tracking-wider text-slate-400"
              >
                {isTwoPlayer ? 'Shared Trial Notes' : 'Judge’s Public Bench Notes'}
              </label>
              <textarea
                id="judge-notes"
                rows={2}
                value={judgeNotes}
                onChange={(e) => onUpdateJudgeNotes(e.target.value)}
                placeholder="Optional courtroom observations or stipulated facts..."
                className="w-full px-3.5 py-2.5 text-sm rounded-lg bg-slate-900 border border-slate-700/80 text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-amber-400"
              />
            </div>

            <div className="space-y-2 pt-3 border-t border-slate-800">
              <h3 className="text-xs font-mono uppercase tracking-wider text-slate-400">
                Court Record Log
              </h3>
              <ul className="space-y-1.5 max-h-40 overflow-y-auto text-xs">
                {courtRecord.map((entry) => (
                  <li
                    key={entry.id}
                    className="flex items-start justify-between gap-3 py-1.5 border-b border-slate-800/60 last:border-0"
                  >
                    <span className="text-slate-300">
                      <span className="font-medium text-slate-100">{entry.message}</span>
                      {entry.detail ? ` — ${entry.detail}` : ''}
                    </span>
                    <span className="font-mono text-slate-500 tabular-nums shrink-0">
                      {entry.timestamp}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>

        {/* RIGHT COLUMN: Defense Counsel */}
        <section className="lg:col-span-3 bg-[#131C2E] border border-slate-800 rounded-xl p-5 space-y-5">
          <div className="flex items-center gap-3 pb-4 border-b border-slate-800">
            <RoleEmblem role="defense" size="sm" />
            <div className="min-w-0">
              <p className="text-xs font-semibold text-blue-300">Defense Counsel</p>
              <p className="text-base font-semibold text-slate-100 truncate">{roster.defense}</p>
              <p className="text-xs text-slate-400 tabular-nums">
                {isTwoPlayer
                  ? `Objections Noted: ${dNoted}`
                  : `Sustained Objections: ${dSustained}`}
              </p>
            </div>
          </div>

          <div className="space-y-2.5">
            <div className="flex items-center justify-between">
              <h2 className="text-xs font-mono uppercase tracking-wider text-slate-400">
                Counsel Exhibits
              </h2>
              <button
                type="button"
                onClick={() => openPeek('defense')}
                className="inline-flex items-center gap-1 text-xs font-medium text-blue-300 hover:text-blue-200 cursor-pointer"
              >
                <Eye className="w-3.5 h-3.5" />
                <span>Private Peek</span>
              </button>
            </div>

            <div className="space-y-2">
              {caseFile.defense.exhibits.map((ex) => {
                const played = isSubmitted(ex.id);
                return (
                  <div
                    key={ex.id}
                    className={`p-3 rounded-lg border text-xs flex items-center justify-between gap-2 ${
                      played
                        ? 'bg-slate-900/40 border-slate-800/70 text-slate-500'
                        : 'bg-slate-900 border-slate-700/80 text-slate-200'
                    }`}
                  >
                    <div className="min-w-0">
                      <p className="font-mono font-semibold">{ex.code}</p>
                      <p className="truncate text-[11px] text-slate-400">
                        {played ? ex.title : 'Sealed until presented'}
                      </p>
                    </div>
                    {played ? (
                      <span className="text-[11px] font-medium text-emerald-400 shrink-0">
                        Admitted
                      </span>
                    ) : (
                      <button
                        type="button"
                        onClick={() => {
                          soundFX.playPaperFlip();
                          onSubmitExhibit('defense', ex, stage);
                        }}
                        className="px-2.5 py-1.5 text-[11px] font-semibold bg-blue-950/70 border border-blue-700/60 text-blue-200 rounded hover:bg-blue-900/80 transition-colors shrink-0 cursor-pointer"
                      >
                        Present
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          <div className="space-y-2 pt-2 border-t border-slate-800">
            <button
              type="button"
              disabled={isWildcardPlayed('defense')}
              onClick={() => handleTriggerWildcard('defense')}
              className={`w-full py-2.5 px-3 rounded-lg border text-xs font-semibold flex items-center justify-center gap-2 transition-colors ${
                isWildcardPlayed('defense')
                  ? 'bg-slate-900/40 border-slate-800 text-slate-500 cursor-default'
                  : 'bg-amber-950/40 border-amber-600/60 text-amber-200 hover:bg-amber-900/50 cursor-pointer'
              }`}
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>
                {isWildcardPlayed('defense') ? 'Wildcard Played' : 'Trigger Secret Wildcard'}
              </span>
            </button>

            <button
              type="button"
              disabled={Boolean(hotSeat?.active)}
              onClick={() => setHotSeatChooserCaller('defense')}
              className="w-full py-2.5 px-3 rounded-lg bg-slate-800 border border-slate-700 text-slate-200 hover:bg-slate-700 disabled:opacity-50 text-xs font-semibold flex items-center justify-center gap-2 transition-colors cursor-pointer"
            >
              <UserCheck className="w-3.5 h-3.5 text-amber-300" />
              <span>Call Witness Hot Seat</span>
            </button>

            <button
              type="button"
              onClick={() => setObjectionChooserSide('defense')}
              className="w-full py-2.5 px-4 rounded-lg bg-blue-600/20 border border-blue-500/60 text-blue-200 hover:bg-blue-600/30 text-sm font-semibold flex items-center justify-center gap-2 transition-colors cursor-pointer"
            >
              <ShieldAlert className="w-4 h-4" />
              <span>Raise Objection</span>
            </button>
          </div>
        </section>
      </div>

      {/* Modal: Choose Witness for Hot Seat */}
      {hotSeatChooserCaller && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full max-w-md bg-[#131C2E] border border-slate-700 rounded-xl p-6 space-y-4 shadow-2xl">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-xl font-semibold text-slate-100">
                Summon Witness to Hot Seat
              </h2>
              <button
                type="button"
                onClick={() => setHotSeatChooserCaller(null)}
                className="p-1.5 text-slate-400 hover:text-slate-100 rounded-lg cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <input
              type="text"
              value={hotSeatPrompt}
              onChange={(e) => setHotSeatPrompt(e.target.value)}
              placeholder="Topic or opening question (optional)"
              className="w-full px-3.5 py-2.5 text-sm rounded-lg bg-slate-900 border border-slate-700 text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-amber-400"
            />
            <div className="space-y-2.5">
              {hotSeatChooserCaller !== 'plaintiff' && (
                <button
                  type="button"
                  onClick={() => {
                    soundFX.playObjectionSting();
                    onStartHotSeat(
                      hotSeatChooserCaller,
                      'plaintiff',
                      hotSeatPrompt.trim() || undefined
                    );
                    setHotSeatPrompt('');
                    setHotSeatChooserCaller(null);
                  }}
                  className="w-full py-3 px-4 rounded-lg bg-red-950/60 border border-red-600/60 text-red-200 hover:bg-red-900/70 text-sm font-semibold cursor-pointer"
                >
                  Call {roster.plaintiff} (Plaintiff) to Stand
                </button>
              )}
              {hotSeatChooserCaller !== 'defense' && (
                <button
                  type="button"
                  onClick={() => {
                    soundFX.playObjectionSting();
                    onStartHotSeat(
                      hotSeatChooserCaller,
                      'defense',
                      hotSeatPrompt.trim() || undefined
                    );
                    setHotSeatPrompt('');
                    setHotSeatChooserCaller(null);
                  }}
                  className="w-full py-3 px-4 rounded-lg bg-blue-950/60 border border-blue-600/60 text-blue-200 hover:bg-blue-900/70 text-sm font-semibold cursor-pointer"
                >
                  Call {roster.defense} (Defense) to Stand
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Modal 1: Choose Grounds for Objection */}
      {objectionChooserSide && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full max-w-md bg-[#131C2E] border border-slate-700 rounded-xl p-6 space-y-4 shadow-2xl">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-xl font-semibold text-slate-100">
                Select Objection Grounds
              </h2>
              <button
                type="button"
                onClick={() => setObjectionChooserSide(null)}
                className="p-1.5 text-slate-400 hover:text-slate-100 rounded-lg cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <p className="text-xs text-slate-400">
              Raised by{' '}
              <span className="font-semibold text-slate-200">
                {objectionChooserSide === 'plaintiff' ? roster.plaintiff : roster.defense}
              </span>
            </p>
            <div className="space-y-2">
              {OBJECTION_GROUNDS.map((grounds) => (
                <button
                  key={grounds}
                  type="button"
                  onClick={() => handleRaiseObjection(objectionChooserSide, grounds)}
                  className="w-full text-left px-4 py-3 rounded-lg bg-slate-900 border border-slate-700 hover:border-amber-400 text-sm font-medium text-slate-100 flex items-center justify-between transition-colors cursor-pointer"
                >
                  <span>{grounds}</span>
                  <ArrowRight className="w-4 h-4 text-slate-400" />
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Modal 2: Judge Rules on Pending Objection */}
      {pendingObjection && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full max-w-md bg-[#131C2E] border border-amber-500/60 rounded-xl p-6 space-y-5 shadow-2xl text-center">
            <div className="w-12 h-12 rounded-xl bg-amber-950/70 border border-amber-600/50 text-amber-300 flex items-center justify-center mx-auto">
              <AlertCircle className="w-6 h-6" />
            </div>

            <div className="space-y-1.5">
              <p className="text-xs font-mono uppercase tracking-wider text-amber-300">
                Objection Raised
              </p>
              <h2 className="font-display text-2xl font-semibold text-slate-50">
                {pendingObjection.grounds}
              </h2>
              <p className="text-sm text-slate-300">
                {pendingObjection.raisedBy === 'plaintiff'
                  ? `${roster.plaintiff} (Plaintiff)`
                  : `${roster.defense} (Defense)`}{' '}
                objects. Judge {roster.judge}, how do you rule?
              </p>
            </div>

            <div className="grid grid-cols-2 gap-3 pt-2">
              <button
                type="button"
                onClick={() => handleRuleObjection('SUSTAINED')}
                className="py-3 px-4 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-sm font-semibold transition-colors cursor-pointer"
              >
                Sustained
              </button>
              <button
                type="button"
                onClick={() => handleRuleObjection('OVERRULED')}
                className="py-3 px-4 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-600 text-slate-100 text-sm font-semibold transition-colors cursor-pointer"
              >
                Overruled
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal 3: Privacy-Guarded Peek for Counsel or Judge */}
      {peekTarget && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full max-w-2xl bg-[#131C2E] border border-slate-700 rounded-xl overflow-hidden shadow-2xl">
            <div className="px-6 py-4 border-b border-slate-800 flex items-center justify-between">
              <h2 className="font-display text-lg font-semibold text-slate-100">
                {peekTarget === 'plaintiff'
                  ? `Private Brief · ${roster.plaintiff} (Plaintiff)`
                  : peekTarget === 'defense'
                    ? `Private Brief · ${roster.defense} (Defense)`
                    : `Judicial Chambers · ${roster.judge}`}
              </h2>
              <button
                type="button"
                onClick={closePeek}
                className="p-1.5 text-slate-400 hover:text-slate-100 rounded-lg cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {!peekUnlocked ? (
              <div className="p-8 text-center space-y-5">
                <Lock className="w-8 h-8 text-amber-400 mx-auto" />
                <div className="space-y-1.5">
                  <p className="text-base font-semibold text-slate-100">
                    Privacy Shield Active
                  </p>
                  <p className="text-sm text-slate-400 max-w-md mx-auto">
                    Make sure the other two players have looked away before revealing confidential
                    notes.
                  </p>
                </div>
                <div className="flex items-center justify-center gap-3">
                  <button
                    type="button"
                    onClick={closePeek}
                    className="px-4 py-2 text-sm text-slate-300 hover:text-slate-100 cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    onClick={() => setPeekUnlocked(true)}
                    className="px-5 py-2.5 text-sm font-semibold text-slate-950 bg-amber-400 rounded-lg hover:bg-amber-300 cursor-pointer"
                  >
                    Reveal Confidential Notes
                  </button>
                </div>
              </div>
            ) : (
              <div className="p-6 space-y-5 max-h-[75vh] overflow-y-auto">
                {peekTarget === 'judge' ? (
                  <>
                    <div className="space-y-2">
                      <h3 className="text-xs font-mono uppercase tracking-wider text-amber-300">
                        Secret Bench Questions
                      </h3>
                      <ul className="space-y-2 text-sm text-slate-200">
                        {caseFile.judge.benchQuestions.map((q, idx) => (
                          <li key={idx} className="p-3 rounded-lg bg-slate-900 border border-slate-800">
                            {q}
                          </li>
                        ))}
                      </ul>
                    </div>
                    <div className="space-y-2">
                      <h3 className="text-xs font-mono uppercase tracking-wider text-slate-400">
                        Criteria Checklist
                      </h3>
                      <ul className="space-y-2 text-sm text-slate-300">
                        {caseFile.judge.criteria.map((c) => (
                          <li key={c.id} className="p-3 rounded-lg bg-slate-900/60 border border-slate-800">
                            <span className="font-semibold text-slate-100">{c.label}:</span>{' '}
                            {c.explanation}
                          </li>
                        ))}
                      </ul>
                    </div>
                  </>
                ) : (
                  <>
                    {(() => {
                      const sideBrief =
                        peekTarget === 'plaintiff' ? caseFile.plaintiff : caseFile.defense;
                      const wcPlayed = isWildcardPlayed(peekTarget);
                      return (
                        <>
                          <div className="space-y-2">
                            <h3 className="text-xs font-mono uppercase tracking-wider text-slate-400">
                              Confidential Facts
                            </h3>
                            <ul className="space-y-2 text-sm text-slate-200">
                              {sideBrief.confidentialFacts.map((fact, idx) => (
                                <li
                                  key={idx}
                                  className="p-3 rounded-lg bg-slate-900 border border-slate-800"
                                >
                                  {fact}
                                </li>
                              ))}
                            </ul>
                          </div>

                          <div className="p-3.5 rounded-lg bg-amber-950/40 border border-amber-700/50 text-sm text-amber-200">
                            <span className="font-semibold">Vulnerability: </span>
                            {sideBrief.vulnerability}
                          </div>

                          {/* Wildcard inside Private Peek */}
                          <div className="p-4 rounded-lg bg-slate-900 border border-amber-500/40 flex items-start justify-between gap-4">
                            <div className="space-y-1">
                              <p className="text-xs font-mono text-amber-300">
                                Wildcard · {sideBrief.wildcard.title}
                              </p>
                              <p className="text-sm text-slate-200">
                                {sideBrief.wildcard.description}
                              </p>
                            </div>
                            {!wcPlayed ? (
                              <button
                                type="button"
                                onClick={() => {
                                  handleTriggerWildcard(peekTarget);
                                  closePeek();
                                }}
                                className="px-3 py-1.5 text-xs font-semibold text-slate-950 bg-amber-400 rounded-lg hover:bg-amber-300 shrink-0 cursor-pointer"
                              >
                                Play
                              </button>
                            ) : (
                              <span className="text-xs text-emerald-400 shrink-0">Played</span>
                            )}
                          </div>

                          <div className="space-y-2">
                            <h3 className="text-xs font-mono uppercase tracking-wider text-slate-400">
                              Your Exhibit Cards
                            </h3>
                            <div className="space-y-2">
                              {sideBrief.exhibits.map((ex) => {
                                const played = isSubmitted(ex.id);
                                return (
                                  <div
                                    key={ex.id}
                                    className="p-3.5 rounded-lg bg-slate-900 border border-slate-800 flex items-start justify-between gap-4"
                                  >
                                    <div className="space-y-1">
                                      <p className="text-xs font-mono text-amber-300">
                                        {ex.code} · {ex.title}
                                      </p>
                                      <p className="text-sm text-slate-200">{ex.summary}</p>
                                    </div>
                                    {!played ? (
                                      <button
                                        type="button"
                                        onClick={() => {
                                          soundFX.playPaperFlip();
                                          onSubmitExhibit(peekTarget, ex, stage);
                                          closePeek();
                                        }}
                                        className="px-3 py-1.5 text-xs font-semibold text-slate-950 bg-amber-400 rounded-lg hover:bg-amber-300 shrink-0 cursor-pointer"
                                      >
                                        Submit
                                      </button>
                                    ) : (
                                      <span className="text-xs text-emerald-400 shrink-0">
                                        Admitted
                                      </span>
                                    )}
                                  </div>
                                );
                              })}
                            </div>
                          </div>
                        </>
                      );
                    })()}
                  </>
                )}

                <div className="pt-2 flex justify-end">
                  <button
                    type="button"
                    onClick={closePeek}
                    className="px-5 py-2 text-sm font-semibold text-slate-100 bg-slate-800 border border-slate-700 rounded-lg hover:bg-slate-700 cursor-pointer"
                  >
                    Hide &amp; Return to Court
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </main>
  );
}
