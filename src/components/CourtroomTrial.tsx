import { useEffect, useState } from 'react';
import {
  AlertCircle,
  ArrowRight,
  BookOpen,
  ChevronDown,
  ChevronUp,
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
  Users,
  X,
} from 'lucide-react';
import {
  CaseFile,
  CourtRecordEntry,
  Exhibit,
  HotSeatSession,
  MotionKind,
  ObjectionGrounds,
  ObjectionRecord,
  PlayedWildcard,
  PlayerRoster,
  PretrialMotion,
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
  pretrialMotions: PretrialMotion[];
  lateDiscoveryRevealed: boolean;
  submittedExhibits: SubmittedExhibit[];
  playedWildcards: PlayedWildcard[];
  hotSeat: HotSeatSession | null;
  objections: ObjectionRecord[];
  courtRecord: CourtRecordEntry[];
  judgeNotes: string;
  onUpdateJudgeNotes: (notes: string) => void;
  onFileMotion: (side: 'plaintiff' | 'defense', kind: MotionKind, argument?: string) => void;
  onRuleMotion: (motionId: string, decision: 'GRANTED' | 'DENIED') => void;
  onRevealLateDiscovery: () => void;
  onToggleStrikeExhibit: (exhibitId: string, reason?: string) => void;
  onAcceptSettlement: (offeredBy: 'plaintiff' | 'defense', terms: string) => void;
  onRejectSettlement: (offeredBy: 'plaintiff' | 'defense', terms: string) => void;
  onSubmitExhibit: (side: 'plaintiff' | 'defense', exhibit: Exhibit, stage: TrialStage) => void;
  onPlayWildcard: (side: 'plaintiff' | 'defense', stage: TrialStage) => void;
  onStartHotSeat: (
    calledBy: 'plaintiff' | 'defense' | 'judge',
    witnessSide: 'plaintiff' | 'defense' | 'neutral',
    promptNote?: string,
    witnessId?: string
  ) => void;
  onNextHotSeat: () => void;
  onEndHotSeat: () => void;
  onRecordObjection: (
    raisedBy: 'plaintiff' | 'defense',
    grounds: ObjectionGrounds,
    ruling: 'SUSTAINED' | 'OVERRULED',
    stage: TrialStage,
    strikeExhibitId?: string
  ) => void;
  onStageChange: (stage: TrialStage) => void;
  onFinishHearing: () => void;
}

const STAGES: { id: TrialStage; label: string; hint: string }[] = [
  {
    id: 'MOTIONS',
    label: '01. Motions',
    hint: 'Pre-trial hearing: either counsel may file 1 procedural motion, or skip straight to Opening.',
  },
  {
    id: 'OPENING',
    label: '02. Opening',
    hint: 'Plaintiff speaks first, then Defense outlines their counter-narrative.',
  },
  {
    id: 'EVIDENCE',
    label: '03. Evidence',
    hint: 'Present Exhibits, trigger Wildcards, call Hot Seat witnesses, and rule on Objections.',
  },
  {
    id: 'CLOSING',
    label: '04. Closing',
    hint: 'Late Discovery unseals; summarize why the governing legal standard favors your client.',
  },
];

const MOTION_PRESETS: { kind: MotionKind; title: string; summary: string }[] = [
  {
    kind: 'EXCLUDE_SCOPE',
    title: 'Motion in Limine (Limit Scope)',
    summary: 'Restrict speculative character attacks or unrelated side tangents.',
  },
  {
    kind: 'EXPEDITED_CLOCK',
    title: 'Motion for +30s Argument Time',
    summary: 'Add 30 bonus seconds to the speaking timer once granted.',
  },
  {
    kind: 'COMPEL_THEORY',
    title: 'Motion to Compel 1-Sentence Theory',
    summary: 'Require opposing counsel to commit to a 1-sentence core claim.',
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
  pretrialMotions,
  lateDiscoveryRevealed,
  submittedExhibits,
  playedWildcards,
  hotSeat,
  objections,
  courtRecord,
  judgeNotes,
  onUpdateJudgeNotes,
  onFileMotion,
  onRuleMotion,
  onRevealLateDiscovery,
  onToggleStrikeExhibit,
  onAcceptSettlement,
  onRejectSettlement,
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
  const [stage, setStage] = useState<TrialStage>('MOTIONS');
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

  const [motionModalSide, setMotionModalSide] = useState<'plaintiff' | 'defense' | null>(null);
  const [motionArgumentInput, setMotionArgumentInput] = useState('');

  const [pendingStrikeProposal, setPendingStrikeProposal] = useState<{
    exhibitId: string;
    code: string;
    title: string;
  } | null>(null);

  const [settlementModalSide, setSettlementModalSide] = useState<'plaintiff' | 'defense' | null>(
    null
  );
  const [settlementTermsInput, setSettlementTermsInput] = useState('');
  const [pendingSettlementOffer, setPendingSettlementOffer] = useState<{
    offeredBy: 'plaintiff' | 'defense';
    terms: string;
  } | null>(null);

  const [peekTarget, setPeekTarget] = useState<'plaintiff' | 'defense' | 'judge' | null>(null);
  const [peekUnlocked, setPeekUnlocked] = useState<boolean>(false);
  const [showLaws, setShowLaws] = useState<boolean>(false);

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
    if (nextStage === 'CLOSING' && !lateDiscoveryRevealed && caseFile.lateDiscovery) {
      soundFX.playDramaticSting();
      onRevealLateDiscovery();
    }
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

  const hasFiledMotion = (side: 'plaintiff' | 'defense') =>
    pretrialMotions.some((m) => m.filedBy === side);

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

  const handleRuleObjection = (
    ruling: 'SUSTAINED' | 'OVERRULED',
    strikeExhibitId?: string
  ) => {
    if (!pendingObjection) return;
    soundFX.playGavelStrike();
    onRecordObjection(
      pendingObjection.raisedBy,
      pendingObjection.grounds,
      ruling,
      stage,
      strikeExhibitId
    );
    setPendingObjection(null);
  };

  const latestUnstruckExhibit = [...submittedExhibits].reverse().find((s) => !s.struck);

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
                {hotSeat.witnessName
                  ? `Witness ${hotSeat.witnessName} (${hotSeat.witnessRole}) is on the stand!`
                  : `${
                      hotSeat.witnessSide === 'plaintiff'
                        ? `${roster.plaintiff} (${caseFile.plaintiff.clientName})`
                        : `${roster.defense} (${caseFile.defense.clientName})`
                    } is on the stand — answer in-character from your private brief!`}
              </p>
              {hotSeat.witnessTestimony && (
                <p className="text-xs text-slate-200 leading-relaxed">
                  <span className="font-semibold text-amber-200">Sworn Statement: </span>
                  {hotSeat.witnessTestimony}
                </p>
              )}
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

            {stage === 'MOTIONS' && (
              <button
                type="button"
                disabled={hasFiledMotion('plaintiff')}
                onClick={() => {
                  setMotionArgumentInput('');
                  setMotionModalSide('plaintiff');
                }}
                className="w-full py-2 px-3 rounded-lg bg-slate-900 border border-slate-700 text-slate-200 hover:border-amber-400 disabled:opacity-50 text-xs font-semibold transition-colors cursor-pointer"
              >
                {hasFiledMotion('plaintiff') ? 'Motion Filed' : 'File Pre-Trial Motion'}
              </button>
            )}

            <button
              type="button"
              disabled={stage === 'CLOSING'}
              onClick={() => {
                setSettlementTermsInput('');
                setSettlementModalSide('plaintiff');
              }}
              className="w-full py-2 px-3 rounded-lg bg-emerald-950/35 border border-emerald-700/50 text-emerald-200 hover:bg-emerald-950/60 disabled:opacity-45 text-xs font-semibold transition-colors cursor-pointer"
            >
              {stage === 'CLOSING' ? 'Settlements Closed' : 'Offer Settlement'}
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
              <div className="flex flex-wrap items-center gap-2">
                {!lateDiscoveryRevealed && caseFile.lateDiscovery && (
                  <button
                    type="button"
                    onClick={() => {
                      soundFX.playDramaticSting();
                      onRevealLateDiscovery();
                    }}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-amber-200 bg-amber-950/50 border border-amber-600/60 rounded-lg hover:bg-amber-950/80 transition-colors cursor-pointer"
                  >
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>Unseal Late Discovery</span>
                  </button>
                )}
                {!isTwoPlayer && (
                  <>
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
                  </>
                )}
              </div>
            </div>

            <div className="space-y-2 text-sm">
              <p className="text-slate-300 leading-relaxed">{caseFile.publicSummary}</p>
              <p className="text-xs text-slate-400">
                Governing Standard:{' '}
                <span className="text-slate-200 font-medium">{caseFile.judge.legalStandard}</span>
              </p>
            </div>

            {caseFile.statutes && caseFile.statutes.length > 0 && (
              <div className="pt-2 border-t border-slate-800 space-y-2">
                <button
                  type="button"
                  onClick={() => setShowLaws((prev) => !prev)}
                  className="w-full flex items-center justify-between text-xs font-mono text-amber-300 hover:text-amber-200 cursor-pointer"
                >
                  <span className="inline-flex items-center gap-1.5">
                    <BookOpen className="w-3.5 h-3.5" />
                    <span>
                      Applicable Laws &amp; Statutes ({caseFile.statutes.length})
                    </span>
                  </span>
                  {showLaws ? (
                    <ChevronUp className="w-4 h-4" />
                  ) : (
                    <ChevronDown className="w-4 h-4" />
                  )}
                </button>
                {showLaws && (
                  <div className="space-y-2 pt-1">
                    {caseFile.statutes.map((st, idx) => (
                      <div
                        key={idx}
                        className="p-3 rounded-lg bg-slate-900 border border-slate-800 space-y-1"
                      >
                        <p className="text-xs font-mono font-semibold text-amber-300">
                          {st.code} · {st.title}
                        </p>
                        <p className="text-xs text-slate-300 leading-relaxed">{st.summary}</p>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            <div className="pt-3 border-t border-slate-800">
              <JudgeSoundboard compact onTriggerCue={(cue) => soundFX.playSoundCue(cue)} />
            </div>
          </div>

          {/* Pre-Trial Hearing & Motions Panel */}
          {(stage === 'MOTIONS' || pretrialMotions.length > 0) && (
            <div className="bg-[#131C2E] border border-slate-800 rounded-xl p-5 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="font-display text-lg font-semibold text-slate-100">
                    Pre-Trial Hearing &amp; Motions
                  </h2>
                  <p className="text-xs text-slate-400">
                    Each counsel may file 1 procedural motion before Opening Statements.
                  </p>
                </div>
                {stage === 'MOTIONS' && (
                  <button
                    type="button"
                    onClick={() => handleSelectStage('OPENING')}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold bg-amber-400 text-slate-950 rounded-lg hover:bg-amber-300 whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <span>Begin Opening Statements</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>

              {pretrialMotions.length === 0 ? (
                <p className="text-xs text-slate-400 p-3 rounded-lg bg-slate-900/70 border border-slate-800">
                  No motions filed yet. Counsels can use &ldquo;File Pre-Trial Motion&rdquo; in
                  their side panel, or skip straight to Opening Statements.
                </p>
              ) : (
                <div className="space-y-2.5">
                  {pretrialMotions.map((motion) => (
                    <div
                      key={motion.id}
                      className="p-3.5 rounded-lg bg-slate-900 border border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                    >
                      <div className="space-y-1">
                        <p className="text-xs font-mono text-amber-300">
                          {motion.filedBy === 'plaintiff'
                            ? `${roster.plaintiff} (Plaintiff)`
                            : `${roster.defense} (Defense)`}{' '}
                          · {motion.title} ·{' '}
                          <span
                            className={
                              motion.status === 'GRANTED'
                                ? 'text-emerald-400'
                                : motion.status === 'DENIED'
                                  ? 'text-red-400'
                                  : 'text-slate-300'
                            }
                          >
                            {motion.status}
                          </span>
                        </p>
                        <p className="text-sm text-slate-200">{motion.argument}</p>
                      </div>

                      {motion.status === 'PENDING' && (
                        <div className="flex items-center gap-2 shrink-0">
                          <button
                            type="button"
                            onClick={() => {
                              soundFX.playGavelStrike();
                              if (motion.kind === 'EXPEDITED_CLOCK') {
                                setSecondsLeft((prev) => prev + 30);
                              }
                              onRuleMotion(motion.id, 'GRANTED');
                            }}
                            className="px-3 py-1.5 text-xs font-semibold bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg cursor-pointer"
                          >
                            {isTwoPlayer ? 'Stipulate (Grant)' : 'Grant'}
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              soundFX.playGavelStrike();
                              onRuleMotion(motion.id, 'DENIED');
                            }}
                            className="px-3 py-1.5 text-xs font-semibold bg-slate-800 hover:bg-slate-700 border border-slate-600 text-slate-200 rounded-lg cursor-pointer"
                          >
                            {isTwoPlayer ? 'Note & Deny' : 'Deny'}
                          </button>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Late Discovery Surprise Drop */}
          {lateDiscoveryRevealed && caseFile.lateDiscovery && (
            <div className="bg-amber-950/35 border border-amber-500/60 rounded-xl p-5 space-y-2">
              <div className="flex items-center justify-between text-xs font-mono text-amber-300">
                <span className="inline-flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>{caseFile.lateDiscovery.code} · Late Discovery Unsealed</span>
                </span>
                <span>Neutral Court Filing</span>
              </div>
              <h3 className="font-display text-lg font-semibold text-slate-50">
                {caseFile.lateDiscovery.title}
              </h3>
              <p className="text-sm text-slate-200 leading-relaxed">
                {caseFile.lateDiscovery.summary}
              </p>
              <p className="text-xs font-medium text-amber-200">
                Impact: {caseFile.lateDiscovery.impactNote}
              </p>
            </div>
          )}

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

          {/* Subpoenaed Witness Stand Roster */}
          {caseFile.witnesses && caseFile.witnesses.length > 0 && (
            <div className="bg-[#131C2E] border border-slate-800 rounded-xl p-5 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <Users className="w-4 h-4 text-amber-300" />
                  <h2 className="font-display text-lg font-semibold text-slate-100">
                    Subpoenaed Witnesses ({caseFile.witnesses.length})
                  </h2>
                </div>
                <span className="text-xs text-slate-400">
                  Cross-exam hooks live in Private Peek
                </span>
              </div>
              <div className="space-y-2.5">
                {caseFile.witnesses.map((w) => {
                  const sideLabel =
                    w.side === 'plaintiff'
                      ? 'Plaintiff Witness'
                      : w.side === 'defense'
                        ? 'Defense Witness'
                        : 'Neutral Witness';
                  return (
                    <div
                      key={w.id}
                      className="p-3.5 rounded-lg bg-slate-900/90 border border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                    >
                      <div className="space-y-1">
                        <p className="text-xs font-mono text-slate-400">
                          {sideLabel} · {w.role}
                        </p>
                        <p className="text-sm font-semibold text-slate-100">{w.name}</p>
                        <p className="text-xs text-slate-300 leading-relaxed">{w.directTestimony}</p>
                      </div>
                      <button
                        type="button"
                        disabled={Boolean(hotSeat?.active)}
                        onClick={() => {
                          soundFX.playObjectionSting();
                          onStartHotSeat(
                            isTwoPlayer ? 'plaintiff' : 'judge',
                            w.side,
                            undefined,
                            w.id
                          );
                        }}
                        className="px-3 py-1.5 text-xs font-semibold bg-amber-950/60 border border-amber-600/60 text-amber-200 hover:bg-amber-900/70 disabled:opacity-45 rounded-lg shrink-0 cursor-pointer"
                      >
                        Call to Stand
                      </button>
                    </div>
                  );
                })}
              </div>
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
                    className={`bg-[#F8FAFC] text-slate-900 rounded-xl p-5 border shadow-md space-y-2 ${
                      item.struck ? 'opacity-65 border-red-300' : 'border-slate-200'
                    }`}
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
                        {item.struck && (
                          <span className="ml-2 font-mono font-semibold text-red-700">
                            · STRUCK FROM RECORD
                          </span>
                        )}
                      </span>
                      <div className="flex items-center gap-2">
                        <span className="text-slate-500 font-mono tabular-nums">
                          {item.stage} · {item.timestamp}
                        </span>
                        {!isTwoPlayer ? (
                          <button
                            type="button"
                            onClick={() => {
                              soundFX.playGavelStrike();
                              onToggleStrikeExhibit(item.exhibit.id);
                            }}
                            className="px-2.5 py-1 text-[11px] font-semibold rounded border border-slate-300 bg-slate-100 hover:bg-slate-200 text-slate-800 cursor-pointer"
                          >
                            {item.struck ? 'Reinstate' : 'Strike from Record'}
                          </button>
                        ) : (
                          !item.struck && (
                            <button
                              type="button"
                              onClick={() =>
                                setPendingStrikeProposal({
                                  exhibitId: item.exhibit.id,
                                  code: item.exhibit.code,
                                  title: item.exhibit.title,
                                })
                              }
                              className="px-2.5 py-1 text-[11px] font-semibold rounded border border-slate-300 bg-slate-100 hover:bg-slate-200 text-slate-800 cursor-pointer"
                            >
                              Propose Strike
                            </button>
                          )
                        )}
                      </div>
                    </div>
                    <h3
                      className={`font-display text-base font-semibold text-slate-950 ${
                        item.struck ? 'line-through' : ''
                      }`}
                    >
                      {item.exhibit.title}
                    </h3>
                    <p className="text-sm text-slate-700 leading-relaxed">{item.exhibit.summary}</p>
                    {item.struck && item.struckReason && (
                      <p className="text-xs font-medium text-red-700">
                        Reason: {item.struckReason}
                      </p>
                    )}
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

            {stage === 'MOTIONS' && (
              <button
                type="button"
                disabled={hasFiledMotion('defense')}
                onClick={() => {
                  setMotionArgumentInput('');
                  setMotionModalSide('defense');
                }}
                className="w-full py-2 px-3 rounded-lg bg-slate-900 border border-slate-700 text-slate-200 hover:border-amber-400 disabled:opacity-50 text-xs font-semibold transition-colors cursor-pointer"
              >
                {hasFiledMotion('defense') ? 'Motion Filed' : 'File Pre-Trial Motion'}
              </button>
            )}

            <button
              type="button"
              disabled={stage === 'CLOSING'}
              onClick={() => {
                setSettlementTermsInput('');
                setSettlementModalSide('defense');
              }}
              className="w-full py-2 px-3 rounded-lg bg-emerald-950/35 border border-emerald-700/50 text-emerald-200 hover:bg-emerald-950/60 disabled:opacity-45 text-xs font-semibold transition-colors cursor-pointer"
            >
              {stage === 'CLOSING' ? 'Settlements Closed' : 'Offer Settlement'}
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
            <div className="space-y-2.5 max-h-[55vh] overflow-y-auto pr-1">
              {caseFile.witnesses && caseFile.witnesses.length > 0 && (
                <div className="space-y-2 pb-2 border-b border-slate-800">
                  <p className="text-[11px] font-mono uppercase tracking-wider text-slate-400">
                    Case Witnesses
                  </p>
                  {caseFile.witnesses.map((w) => (
                    <button
                      key={w.id}
                      type="button"
                      onClick={() => {
                        soundFX.playObjectionSting();
                        onStartHotSeat(
                          hotSeatChooserCaller,
                          w.side,
                          hotSeatPrompt.trim() || undefined,
                          w.id
                        );
                        setHotSeatPrompt('');
                        setHotSeatChooserCaller(null);
                      }}
                      className="w-full text-left py-2.5 px-3.5 rounded-lg bg-slate-900 border border-slate-700 hover:border-amber-400 text-slate-100 space-y-0.5 cursor-pointer"
                    >
                      <p className="text-sm font-semibold">
                        Call {w.name} <span className="font-normal text-slate-400">({w.role})</span>
                      </p>
                      <p className="text-xs text-slate-400 line-clamp-1">{w.publicSummary}</p>
                    </button>
                  ))}
                </div>
              )}

              <p className="text-[11px] font-mono uppercase tracking-wider text-slate-400">
                Opposing Counsel / Party
              </p>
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

            <div className="space-y-3 pt-2">
              <div className="grid grid-cols-2 gap-3">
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
              {latestUnstruckExhibit && (
                <button
                  type="button"
                  onClick={() =>
                    handleRuleObjection('SUSTAINED', latestUnstruckExhibit.exhibit.id)
                  }
                  className="w-full py-2.5 px-4 rounded-lg bg-red-950/70 hover:bg-red-900/80 border border-red-600/60 text-red-200 text-xs font-semibold transition-colors cursor-pointer"
                >
                  Sustain &amp; Strike Latest ({latestUnstruckExhibit.exhibit.code}:{' '}
                  {latestUnstruckExhibit.exhibit.title})
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Modal: File Pre-Trial Motion */}
      {motionModalSide && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full max-w-md bg-[#131C2E] border border-slate-700 rounded-xl p-6 space-y-4 shadow-2xl">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-xl font-semibold text-slate-100">
                File Pre-Trial Motion
              </h2>
              <button
                type="button"
                onClick={() => setMotionModalSide(null)}
                className="p-1.5 text-slate-400 hover:text-slate-100 rounded-lg cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <p className="text-xs text-slate-400">
              Filed by{' '}
              <span className="font-semibold text-slate-200">
                {motionModalSide === 'plaintiff' ? roster.plaintiff : roster.defense}
              </span>
            </p>
            <input
              type="text"
              value={motionArgumentInput}
              onChange={(e) => setMotionArgumentInput(e.target.value)}
              placeholder="Optional 1-line argument for the Bench..."
              className="w-full px-3.5 py-2.5 text-sm rounded-lg bg-slate-900 border border-slate-700 text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-amber-400"
            />
            <div className="space-y-2">
              {MOTION_PRESETS.map((preset) => (
                <button
                  key={preset.kind}
                  type="button"
                  onClick={() => {
                    onFileMotion(
                      motionModalSide,
                      preset.kind,
                      motionArgumentInput.trim() || undefined
                    );
                    setMotionArgumentInput('');
                    setMotionModalSide(null);
                  }}
                  className="w-full text-left p-3.5 rounded-lg bg-slate-900 border border-slate-700 hover:border-amber-400 space-y-1 transition-colors cursor-pointer"
                >
                  <p className="text-sm font-semibold text-slate-100">{preset.title}</p>
                  <p className="text-xs text-slate-400">{preset.summary}</p>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Modal: 2-Player Agree/Decline Exhibit Strike */}
      {pendingStrikeProposal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full max-w-md bg-[#131C2E] border border-amber-500/60 rounded-xl p-6 space-y-4 shadow-2xl text-center">
            <h2 className="font-display text-xl font-semibold text-slate-100">
              Strike {pendingStrikeProposal.code} from the Record?
            </h2>
            <p className="text-sm text-slate-300">
              Both counsels agree whether <span className="font-semibold">{pendingStrikeProposal.title}</span>{' '}
              should be stamped Struck from Record for Open Verdict review.
            </p>
            <div className="grid grid-cols-2 gap-3 pt-1">
              <button
                type="button"
                onClick={() => {
                  soundFX.playGavelStrike();
                  onToggleStrikeExhibit(
                    pendingStrikeProposal.exhibitId,
                    'Struck by Mutual Agreement'
                  );
                  setPendingStrikeProposal(null);
                }}
                className="py-2.5 px-4 rounded-lg bg-red-600 hover:bg-red-500 text-white text-sm font-semibold cursor-pointer"
              >
                Agree to Strike
              </button>
              <button
                type="button"
                onClick={() => setPendingStrikeProposal(null)}
                className="py-2.5 px-4 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-600 text-slate-100 text-sm font-semibold cursor-pointer"
              >
                Keep on Record
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal: Offer Settlement */}
      {settlementModalSide && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full max-w-md bg-[#131C2E] border border-emerald-600/50 rounded-xl p-6 space-y-4 shadow-2xl">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-xl font-semibold text-slate-100">
                Propose Settlement
              </h2>
              <button
                type="button"
                onClick={() => setSettlementModalSide(null)}
                className="p-1.5 text-slate-400 hover:text-slate-100 rounded-lg cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <p className="text-xs text-slate-400">
              Offer from{' '}
              <span className="font-semibold text-slate-200">
                {settlementModalSide === 'plaintiff' ? roster.plaintiff : roster.defense}
              </span>
              . Accepting ends the trial immediately as Settled Out of Court.
            </p>
            <div className="flex flex-wrap gap-1.5">
              {[
                `50% Split Compromise (${caseFile.reliefSought})`,
                'Mutual Apology & Drop Claims',
                'Public Correction & Shared Costs',
              ].map((preset) => (
                <button
                  key={preset}
                  type="button"
                  onClick={() => setSettlementTermsInput(preset)}
                  className="px-2.5 py-1.5 text-xs rounded-lg bg-slate-900 border border-slate-700 hover:border-emerald-400 text-slate-200 cursor-pointer"
                >
                  {preset}
                </button>
              ))}
            </div>
            <input
              type="text"
              value={settlementTermsInput}
              onChange={(e) => setSettlementTermsInput(e.target.value)}
              placeholder="Write 1-line settlement terms..."
              className="w-full px-3.5 py-2.5 text-sm rounded-lg bg-slate-900 border border-slate-700 text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-emerald-400"
            />
            <button
              type="button"
              disabled={!settlementTermsInput.trim()}
              onClick={() => {
                setPendingSettlementOffer({
                  offeredBy: settlementModalSide,
                  terms: settlementTermsInput.trim(),
                });
                setSettlementModalSide(null);
              }}
              className="w-full py-2.5 px-4 rounded-lg bg-emerald-500 hover:bg-emerald-400 disabled:opacity-50 text-slate-950 text-sm font-semibold cursor-pointer"
            >
              Present Settlement Offer
            </button>
          </div>
        </div>
      )}

      {/* Modal: Respond to Settlement Offer */}
      {pendingSettlementOffer && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full max-w-md bg-[#131C2E] border border-emerald-500/70 rounded-xl p-6 space-y-5 shadow-2xl text-center">
            <div className="space-y-1.5">
              <p className="text-xs font-mono uppercase tracking-wider text-emerald-300">
                Settlement Offer on the Table
              </p>
              <h2 className="font-display text-xl font-semibold text-slate-50">
                {pendingSettlementOffer.offeredBy === 'plaintiff'
                  ? `${roster.plaintiff} (Plaintiff)`
                  : `${roster.defense} (Defense)`}{' '}
                Offers Terms
              </h2>
              <p className="p-3 rounded-lg bg-slate-900 border border-slate-800 text-sm text-slate-200">
                {pendingSettlementOffer.terms}
              </p>
              <p className="text-xs text-slate-400">
                {pendingSettlementOffer.offeredBy === 'plaintiff'
                  ? `${roster.defense} (Defense)`
                  : `${roster.plaintiff} (Plaintiff)`}
                , accept to end the trial now or reject to keep arguing.
              </p>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => {
                  soundFX.playGavelStrike();
                  onAcceptSettlement(
                    pendingSettlementOffer.offeredBy,
                    pendingSettlementOffer.terms
                  );
                  setPendingSettlementOffer(null);
                }}
                className="py-3 px-4 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-sm font-semibold cursor-pointer"
              >
                Accept Settlement
              </button>
              <button
                type="button"
                onClick={() => {
                  onRejectSettlement(
                    pendingSettlementOffer.offeredBy,
                    pendingSettlementOffer.terms
                  );
                  setPendingSettlementOffer(null);
                }}
                className="py-3 px-4 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-600 text-slate-100 text-sm font-semibold cursor-pointer"
              >
                Reject Offer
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
                    {caseFile.witnesses && caseFile.witnesses.length > 0 && (
                      <div className="space-y-2">
                        <h3 className="text-xs font-mono uppercase tracking-wider text-amber-300">
                          Witness Cross-Exam Hooks
                        </h3>
                        <ul className="space-y-2 text-xs text-slate-200">
                          {caseFile.witnesses.map((w) => (
                            <li key={w.id} className="p-3 rounded-lg bg-slate-900 border border-slate-800 space-y-1">
                              <p className="font-semibold text-slate-100">
                                {w.name} ({w.role})
                              </p>
                              <p className="text-amber-200/95">{w.crossExamHook}</p>
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}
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

                          {caseFile.witnesses &&
                            caseFile.witnesses.some((w) => w.side !== peekTarget) && (
                              <div className="space-y-2">
                                <h3 className="text-xs font-mono uppercase tracking-wider text-amber-300">
                                  Witness Cross-Exam Angles
                                </h3>
                                <div className="space-y-2">
                                  {caseFile.witnesses
                                    .filter((w) => w.side !== peekTarget)
                                    .map((w) => (
                                      <div
                                        key={w.id}
                                        className="p-3 rounded-lg bg-slate-900 border border-slate-800 space-y-1 text-xs"
                                      >
                                        <p className="font-semibold text-slate-100">
                                          {w.name} ({w.role})
                                        </p>
                                        <p className="text-slate-300">{w.crossExamHook}</p>
                                      </div>
                                    ))}
                                </div>
                              </div>
                            )}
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
