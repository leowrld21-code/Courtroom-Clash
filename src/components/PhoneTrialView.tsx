import { useEffect, useRef, useState } from 'react';
import {
  AlertCircle,
  AlertTriangle,
  CheckCircle2,
  Clock,
  FileText,
  Flame,
  Gavel,
  Pause,
  Play,
  RotateCcw,
  ShieldAlert,
  Sparkles,
  UserCheck,
  X,
} from 'lucide-react';
import type {
  CaseFile,
  ClientRoomView,
  CriterionEvaluation,
  ObjectionGrounds,
  SoundCueId,
  TrialStage,
} from '../types/game';
import { RoleEmblem } from './RoleEmblem';
import { VerdictReveal } from './VerdictReveal';
import { JudgeDeliberation } from './JudgeDeliberation';
import { OpenVerdictView } from './OpenVerdictView';
import { JudgeSoundboard } from './JudgeSoundboard';
import { soundFX } from '../utils/sound';

interface PhoneTrialViewProps {
  room: ClientRoomView;
  onMarkBriefReady: () => void;
  onForceOpenCourt: () => void;
  onSetStage: (stage: TrialStage) => void;
  onControlTimer: (action: 'start' | 'pause' | 'reset' | 'preset', seconds?: number) => void;
  onPresentExhibit: (exhibitId: string) => void;
  onPlayWildcard: () => void;
  onStartHotSeat: (witnessSide: 'plaintiff' | 'defense', promptNote?: string) => void;
  onNextHotSeat: () => void;
  onEndHotSeat: () => void;
  onRaiseObjection: (grounds: ObjectionGrounds) => void;
  onRuleObjection: (ruling: 'SUSTAINED' | 'OVERRULED') => void;
  onUpdateJudgeNotes: (notes: string) => void;
  onTriggerSoundCue: (cue: SoundCueId) => void;
  onToDeliberation: () => void;
  onToggleOpenVerdictCheck: (criterionId: string) => void;
  onDeliverVerdict: (payload: {
    winner: 'plaintiff' | 'defense' | 'tie';
    rulingSummary: string;
    opinion: string;
    criteriaEvaluations: CriterionEvaluation[];
  }) => void;
  onNextRound: (options: { rotate: boolean; goToLobby?: boolean }) => void;
  onLeaveRoom: () => void;
}

const OBJECTION_GROUNDS: ObjectionGrounds[] = [
  'Hearsay',
  'Relevance',
  'Speculation',
  'Leading Question',
  'Facts Not in Evidence',
];

export function PhoneTrialView({
  room,
  onMarkBriefReady,
  onForceOpenCourt,
  onSetStage,
  onControlTimer,
  onPresentExhibit,
  onPlayWildcard,
  onStartHotSeat,
  onNextHotSeat,
  onEndHotSeat,
  onRaiseObjection,
  onRuleObjection,
  onUpdateJudgeNotes,
  onTriggerSoundCue,
  onToDeliberation,
  onToggleOpenVerdictCheck,
  onDeliverVerdict,
  onNextRound,
  onLeaveRoom,
}: PhoneTrialViewProps) {
  const [activeTab, setActiveTab] = useState<'my-file' | 'courtroom'>('my-file');
  const [objectionModalOpen, setObjectionModalOpen] = useState(false);
  const [hotSeatPromptInput, setHotSeatPromptInput] = useState('');
  const [hotSeatModalOpen, setHotSeatModalOpen] = useState(false);

  const prevObjectionIdRef = useRef<string | null>(null);
  const prevObjectionsLenRef = useRef<number>(room.objections.length);
  const prevPhaseRef = useRef<string>(room.phase);
  const prevTimerRef = useRef<number>(room.timer.secondsRemaining);
  const prevSoundIdRef = useRef<string | null>(room.lastSoundEvent?.id || null);
  const lastLocalSoundRef = useRef<{ cue: SoundCueId; at: number } | null>(null);

  useEffect(() => {
    if (room.pendingObjection && room.pendingObjection.id !== prevObjectionIdRef.current) {
      soundFX.playObjectionSting();
      prevObjectionIdRef.current = room.pendingObjection.id;
    } else if (!room.pendingObjection) {
      prevObjectionIdRef.current = null;
    }
  }, [room.pendingObjection]);

  useEffect(() => {
    if (
      room.trialFormat === 'OPEN_VERDICT_2P' &&
      room.objections.length > prevObjectionsLenRef.current
    ) {
      soundFX.playObjectionSting();
    }
    prevObjectionsLenRef.current = room.objections.length;
  }, [room.objections.length, room.trialFormat]);

  useEffect(() => {
    if (room.phase !== prevPhaseRef.current) {
      if (room.phase === 'TRIAL' || room.phase === 'VERDICT') {
        soundFX.playGavelStrike();
      }
      prevPhaseRef.current = room.phase;
    }
  }, [room.phase]);

  useEffect(() => {
    if (prevTimerRef.current > 0 && room.timer.secondsRemaining === 0) {
      soundFX.playBellChime();
    }
    prevTimerRef.current = room.timer.secondsRemaining;
  }, [room.timer.secondsRemaining]);

  useEffect(() => {
    const evt = room.lastSoundEvent;
    if (!evt || evt.id === prevSoundIdRef.current) return;
    prevSoundIdRef.current = evt.id;

    const recentLocal = lastLocalSoundRef.current;
    if (recentLocal && recentLocal.cue === evt.cue && Date.now() - recentLocal.at < 1500) {
      return;
    }
    soundFX.playSoundCue(evt.cue);
  }, [room.lastSoundEvent]);

  const handleJudgeSoundCue = (cue: SoundCueId) => {
    lastLocalSoundRef.current = { cue, at: Date.now() };
    soundFX.playSoundCue(cue);
    onTriggerSoundCue(cue);
  };

  const role = room.yourRole;
  const isTwoPlayer = room.trialFormat === 'OPEN_VERDICT_2P';
  const canControl = isTwoPlayer ? Boolean(role) || room.isHost : role === 'judge' || room.isHost;

  if (!role) {
    return (
      <main className="max-w-xl mx-auto px-6 py-16 text-center space-y-4">
        <h1 className="font-display text-2xl font-semibold text-slate-100">
          Trial Already in Progress
        </h1>
        <p className="text-sm text-slate-400">
          This room is currently active and all seats are assigned. Return to the main docket to
          start or join a fresh room.
        </p>
        <button
          type="button"
          onClick={onLeaveRoom}
          className="px-5 py-2.5 text-sm font-semibold bg-amber-400 text-slate-950 rounded-lg cursor-pointer"
        >
          Back to Docket
        </button>
      </main>
    );
  }

  const formatTime = (sec: number) => {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  };

  // PHASE: BRIEFING (Each phone privately shows its own brief)
  if (room.phase === 'BRIEFING') {
    const isReady = room.briefReady[role];
    const myBrief =
      role === 'plaintiff'
        ? room.plaintiffPrivate
        : role === 'defense'
          ? room.defensePrivate
          : null;
    const judgeBrief = role === 'judge' ? room.judgePrivate : null;

    return (
      <main className="max-w-3xl mx-auto px-5 py-8 space-y-6">
        <div className="bg-[#131C2E] border border-slate-800 rounded-xl p-6 space-y-4">
          <div className="flex items-center justify-between gap-4">
            <div className="flex items-center gap-3.5">
              <RoleEmblem role={role} size="md" />
              <div>
                <p className="text-xs font-mono text-amber-300">
                  Private Phone Brief · Room {room.roomCode}
                </p>
                <h1 className="font-display text-2xl font-semibold text-slate-50">
                  {room.casePublic.title}
                </h1>
                <p className="text-xs text-slate-300 mt-0.5">
                  {room.seats[role].name} ·{' '}
                  {role === 'plaintiff'
                    ? 'Plaintiff Counsel'
                    : role === 'defense'
                      ? 'Defense Counsel'
                      : 'Presiding Judge'}
                </p>
              </div>
            </div>
          </div>

          <div className="pt-3 border-t border-slate-800 flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-4 text-xs">
              {(isTwoPlayer ? (['plaintiff', 'defense'] as const) : (['plaintiff', 'defense', 'judge'] as const)).map((r) => (
                <span
                  key={r}
                  className={room.briefReady[r] ? 'text-emerald-400 font-medium' : 'text-slate-400'}
                >
                  {room.seats[r].name}: {room.briefReady[r] ? 'Ready' : 'Reading'}
                </span>
              ))}
            </div>

            <div className="flex items-center gap-2">
              {!isReady ? (
                <button
                  type="button"
                  onClick={onMarkBriefReady}
                  className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold bg-amber-400 text-slate-950 rounded-lg hover:bg-amber-300 cursor-pointer"
                >
                  <CheckCircle2 className="w-4 h-4" />
                  <span>Ready for Open Court</span>
                </button>
              ) : (
                <span className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold bg-emerald-950/60 border border-emerald-700/60 text-emerald-300 rounded-lg">
                  <CheckCircle2 className="w-4 h-4" />
                  <span>Waiting for {isTwoPlayer ? 'Opposing Counsel' : 'Others'}</span>
                </span>
              )}

              {canControl && (
                <button
                  type="button"
                  onClick={onForceOpenCourt}
                  className="px-4 py-2.5 text-xs font-semibold bg-slate-800 border border-slate-700 text-slate-200 rounded-lg hover:bg-slate-700 cursor-pointer"
                >
                  Open Court Now
                </button>
              )}
            </div>
          </div>
        </div>

        {myBrief && (
          <div className="space-y-6">
            <section className="bg-[#F8FAFC] text-slate-900 rounded-xl p-6 space-y-5 shadow-lg">
              <div className="space-y-1.5 pb-4 border-b border-slate-200">
                <p className="text-xs font-mono uppercase tracking-wider text-slate-500">
                  Public Summary
                </p>
                <p className="text-sm text-slate-700 leading-relaxed">
                  {room.casePublic.publicSummary}
                </p>
              </div>

              <div className="space-y-1.5 pb-4 border-b border-slate-200">
                <p className="text-xs font-mono uppercase tracking-wider text-slate-500">
                  Your Objective ({myBrief.clientName})
                </p>
                <p className="text-sm font-semibold text-slate-900 leading-relaxed">
                  {myBrief.objective}
                </p>
              </div>

              <div className="space-y-2.5">
                <h2 className="font-display text-lg font-semibold text-slate-900">
                  Confidential Facts
                </h2>
                <ul className="space-y-2 text-sm text-slate-800 list-disc pl-5">
                  {myBrief.confidentialFacts.map((f, idx) => (
                    <li key={idx} className="leading-relaxed">
                      {f}
                    </li>
                  ))}
                </ul>
              </div>

              <div className="p-4 rounded-lg bg-amber-50 border border-amber-200 text-amber-950 flex items-start gap-2.5">
                <AlertTriangle className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
                <p className="text-xs leading-relaxed">
                  <span className="font-semibold">Hidden Vulnerability: </span>
                  {myBrief.vulnerability}
                </p>
              </div>
            </section>

            {/* Wildcard Preview */}
            <section className="bg-[#131C2E] border border-amber-500/40 rounded-xl p-5 space-y-2">
              <div className="flex items-center gap-2 text-xs font-mono text-amber-300">
                <Sparkles className="w-4 h-4" />
                <span>Secret Wildcard Motion ({myBrief.wildcard.category})</span>
              </div>
              <h3 className="font-display text-lg font-semibold text-slate-100">
                {myBrief.wildcard.title}
              </h3>
              <p className="text-sm text-slate-300">{myBrief.wildcard.description}</p>
            </section>

            {/* Exhibits Preview */}
            <section className="space-y-3">
              <h2 className="font-display text-lg font-semibold text-slate-100">
                Your Exhibit Cards ({myBrief.exhibits.length})
              </h2>
              {myBrief.exhibits.map((ex) => (
                <article
                  key={ex.id}
                  className="bg-[#131C2E] border border-slate-800 rounded-xl p-4 space-y-1.5"
                >
                  <p className="text-xs font-mono text-amber-300">
                    {ex.code} · {ex.title}
                  </p>
                  <p className="text-sm text-slate-200">{ex.summary}</p>
                  <p className="text-xs text-slate-400">Strategy: {ex.tacticalNote}</p>
                </article>
              ))}
            </section>
          </div>
        )}

        {judgeBrief && (
          <div className="space-y-6">
            <section className="bg-[#F8FAFC] text-slate-900 rounded-xl p-6 space-y-4 shadow-lg">
              <p className="text-xs font-mono uppercase tracking-wider text-slate-500">
                Governing Legal Standard
              </p>
              <h2 className="font-display text-xl font-semibold text-slate-900">
                {judgeBrief.legalStandard}
              </h2>
              <p className="text-sm text-slate-700 leading-relaxed">
                {judgeBrief.standardExplanation}
              </p>
              <div className="pt-3 border-t border-slate-200 space-y-2">
                {judgeBrief.criteria.map((c, idx) => (
                  <div key={c.id} className="text-sm">
                    <span className="font-semibold text-slate-900">
                      0{idx + 1}. {c.label}:
                    </span>{' '}
                    <span className="text-slate-700">{c.explanation}</span>
                  </div>
                ))}
              </div>
            </section>

            <section className="bg-[#131C2E] border border-amber-500/40 rounded-xl p-5 space-y-3">
              <h3 className="font-display text-lg font-semibold text-amber-300">
                Your Secret Bench Questions
              </h3>
              <ul className="space-y-2 text-sm text-slate-200">
                {judgeBrief.benchQuestions.map((q, idx) => (
                  <li key={idx} className="p-3 rounded-lg bg-slate-900 border border-slate-800">
                    {q}
                  </li>
                ))}
              </ul>
            </section>
          </div>
        )}
      </main>
    );
  }

  // PHASE: DELIBERATION
  if (room.phase === 'DELIBERATION') {
    if (isTwoPlayer && room.unsealedCase) {
      const fullCase: CaseFile = {
        id: room.casePublic.id,
        docketNumber: room.casePublic.docketNumber,
        title: room.casePublic.title,
        category: room.casePublic.category,
        tone: room.casePublic.tone,
        difficulty: room.casePublic.difficulty,
        publicSummary: room.casePublic.publicSummary,
        claimOrCharge: room.casePublic.claimOrCharge,
        reliefSought: room.casePublic.reliefSought,
        plaintiff: room.unsealedCase.plaintiff,
        defense: room.unsealedCase.defense,
        judge: room.unsealedCase.judge,
        hiddenTruth: room.unsealedCase.hiddenTruth,
      };

      return (
        <OpenVerdictView
          caseFile={fullCase}
          roster={{
            plaintiff: room.seats.plaintiff.name,
            defense: room.seats.defense.name,
            judge: '',
          }}
          submittedExhibits={room.submittedExhibits}
          checks={room.openVerdictChecks}
          onToggleCheck={onToggleOpenVerdictCheck}
          onDeliverVerdict={(verdict) => onDeliverVerdict(verdict)}
        />
      );
    }

    if (role === 'judge' && room.judgePrivate) {
      const syntheticCase: CaseFile = {
        id: room.casePublic.id,
        docketNumber: room.casePublic.docketNumber,
        title: room.casePublic.title,
        category: room.casePublic.category,
        tone: room.casePublic.tone,
        difficulty: room.casePublic.difficulty,
        publicSummary: room.casePublic.publicSummary,
        claimOrCharge: room.casePublic.claimOrCharge,
        reliefSought: room.casePublic.reliefSought,
        plaintiff: {
          partyLabel: 'Plaintiff Counsel',
          clientName: room.casePublic.plaintiffClientName,
          objective: '',
          confidentialFacts: [],
          vulnerability: '',
          exhibits: [],
          wildcard: {
            id: '',
            title: '',
            category: 'Time Boost',
            description: '',
            effectText: '',
          },
        },
        defense: {
          partyLabel: 'Defense Counsel',
          clientName: room.casePublic.defenseClientName,
          objective: '',
          confidentialFacts: [],
          vulnerability: '',
          exhibits: [],
          wildcard: {
            id: '',
            title: '',
            category: 'Time Boost',
            description: '',
            effectText: '',
          },
        },
        judge: room.judgePrivate,
        hiddenTruth: '',
      };

      return (
        <JudgeDeliberation
          caseFile={syntheticCase}
          roster={{
            plaintiff: room.seats.plaintiff.name,
            defense: room.seats.defense.name,
            judge: room.seats.judge.name,
          }}
          submittedExhibits={room.submittedExhibits}
          judgeNotes={room.judgeNotes}
          onDeliverVerdict={(verdict) => onDeliverVerdict(verdict)}
        />
      );
    }

    return (
      <main className="max-w-xl mx-auto px-6 py-16 text-center space-y-5">
        <div className="flex justify-center">
          <RoleEmblem role="judge" size="lg" />
        </div>
        <h1 className="font-display text-3xl font-semibold text-slate-50">
          Judge {room.seats.judge.name} is Deliberating
        </h1>
        <p className="text-sm text-slate-300 leading-relaxed">
          All oral arguments and exhibits ({room.submittedExhibits.length} admitted) are before the
          Bench. Your phone will automatically reveal the Verdict and unseal all secret case files
          once the Judge strikes the gavel.
        </p>
      </main>
    );
  }

  // PHASE: VERDICT
  if (room.phase === 'VERDICT' && room.verdict && room.unsealedCase) {
    const fullCase: CaseFile = {
      id: room.casePublic.id,
      docketNumber: room.casePublic.docketNumber,
      title: room.casePublic.title,
      category: room.casePublic.category,
      tone: room.casePublic.tone,
      difficulty: room.casePublic.difficulty,
      publicSummary: room.casePublic.publicSummary,
      claimOrCharge: room.casePublic.claimOrCharge,
      reliefSought: room.casePublic.reliefSought,
      plaintiff: room.unsealedCase.plaintiff,
      defense: room.unsealedCase.defense,
      judge: room.unsealedCase.judge,
      hiddenTruth: room.unsealedCase.hiddenTruth,
    };

    return (
      <VerdictReveal
        caseFile={fullCase}
        roster={{
          plaintiff: room.seats.plaintiff.name,
          defense: room.seats.defense.name,
          judge: room.seats.judge.name,
        }}
        verdict={room.verdict}
        trialFormat={room.trialFormat}
        onNextCaseRotate={() => {
          if (canControl) {
            onNextRound({ rotate: true, goToLobby: true });
          } else {
            onLeaveRoom();
          }
        }}
        onReturnToDocket={onLeaveRoom}
      />
    );
  }

  // PHASE: TRIAL (Synchronized live courtroom across all 3 phones!)
  const counselSide = role === 'plaintiff' || role === 'defense' ? role : null;
  const myBrief =
    role === 'plaintiff'
      ? room.plaintiffPrivate
      : role === 'defense'
        ? room.defensePrivate
        : null;
  const myWildcardPlayed = counselSide
    ? room.playedWildcards.some((w) => w.side === counselSide)
    : false;
  const isSubmitted = (exId: string) => room.submittedExhibits.some((s) => s.exhibit.id === exId);

  return (
    <main className="max-w-5xl mx-auto px-4 sm:px-6 py-6 space-y-5">
      {/* Shared Synchronized Trial HUD */}
      <section className="bg-[#131C2E] border border-slate-800 rounded-xl p-4 sm:p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-[11px] font-mono text-amber-300 tabular-nums">
              Room {room.roomCode} · {room.casePublic.docketNumber} ·{' '}
              {role === 'judge'
                ? 'Judge Phone'
                : role === 'plaintiff'
                  ? 'Plaintiff Phone'
                  : 'Defense Phone'}
            </p>
            <h1 className="font-display text-xl sm:text-2xl font-semibold text-slate-50">
              {room.casePublic.title}
            </h1>
          </div>

          <div className="flex items-center gap-2 bg-slate-900 border border-slate-800 rounded-lg px-3 py-1.5">
            <Clock className="w-4 h-4 text-slate-400" />
            <span
              className={`font-mono text-base font-semibold tabular-nums ${
                room.timer.secondsRemaining <= 10 && room.timer.secondsRemaining > 0
                  ? 'text-red-400'
                  : room.timer.secondsRemaining === 0
                    ? 'text-amber-300'
                    : 'text-slate-100'
              }`}
            >
              {formatTime(room.timer.secondsRemaining)}
            </span>

            {canControl && (
              <div className="flex items-center gap-1 pl-2 border-l border-slate-800">
                <button
                  type="button"
                  onClick={() => onControlTimer(room.timer.running ? 'pause' : 'start')}
                  className="p-1.5 rounded hover:bg-slate-800 text-slate-200 cursor-pointer"
                  aria-label={room.timer.running ? 'Pause timer' : 'Start timer'}
                >
                  {room.timer.running ? (
                    <Pause className="w-3.5 h-3.5" />
                  ) : (
                    <Play className="w-3.5 h-3.5" />
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => onControlTimer('reset')}
                  className="p-1.5 rounded hover:bg-slate-800 text-slate-300 cursor-pointer"
                  aria-label="Reset timer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Stage Indicator */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-slate-800">
          <div className="flex flex-wrap items-center gap-1 p-1 bg-slate-900 border border-slate-800 rounded-lg">
            {(
              [
                { id: 'OPENING', label: '01. Opening' },
                { id: 'EVIDENCE', label: '02. Evidence' },
                { id: 'CLOSING', label: '03. Closing' },
              ] as const
            ).map((s) => {
              return (
                <button
                  key={s.id}
                  type="button"
                  disabled={!canControl}
                  onClick={() => onSetStage(s.id)}
                  className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                    room.stage === s.id
                      ? 'bg-slate-800 text-amber-300'
                      : canControl
                        ? 'text-slate-400 hover:text-slate-200 cursor-pointer'
                        : 'text-slate-500 cursor-default'
                  }`}
                >
                  {s.label}
                </button>
              );
            })}
          </div>

          {canControl && (
            <button
              type="button"
              onClick={onToDeliberation}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-slate-950 bg-amber-400 rounded-lg hover:bg-amber-300 transition-colors cursor-pointer"
            >
              <Gavel className="w-3.5 h-3.5" />
              <span>{isTwoPlayer ? 'Proceed to Open Verdict' : 'Close Hearing & Rule'}</span>
            </button>
          )}
        </div>
      </section>

      {/* Active Witness Hot Seat Banner */}
      {room.hotSeat && room.hotSeat.active && (
        <section className="bg-amber-950/50 border border-amber-500/70 rounded-xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <Flame className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
            <div className="space-y-1">
              <p className="text-xs font-mono uppercase tracking-wider text-amber-300">
                Witness Hot Seat · Question {room.hotSeat.questionNumber} of{' '}
                {room.hotSeat.maxQuestions}
              </p>
              <p className="text-sm font-semibold text-slate-100">
                {room.hotSeat.witnessSide === 'plaintiff'
                  ? `${room.seats.plaintiff.name} (${room.casePublic.plaintiffClientName})`
                  : `${room.seats.defense.name} (${room.casePublic.defenseClientName})`}{' '}
                is on the stand!
              </p>
              <p className="text-xs text-amber-100/90">{room.hotSeat.promptNote}</p>
            </div>
          </div>

          {(role === 'judge' || role === room.hotSeat.calledBy) && (
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={onNextHotSeat}
                className="px-3.5 py-2 text-xs font-semibold bg-amber-400 text-slate-950 rounded-lg hover:bg-amber-300 cursor-pointer"
              >
                {room.hotSeat.questionNumber < room.hotSeat.maxQuestions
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
          )}
        </section>
      )}

      {/* Mobile View Switcher (My Phone File vs Shared Courtroom) */}
      <div className="flex items-center gap-1 p-1 bg-slate-900 border border-slate-800 rounded-lg">
        <button
          type="button"
          onClick={() => setActiveTab('my-file')}
          className={`flex-1 py-2 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
            activeTab === 'my-file'
              ? 'bg-slate-800 text-amber-300'
              : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          {role === 'judge' ? 'Judge Chambers & Controls' : 'My Brief, Exhibits & Wildcard'}
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('courtroom')}
          className={`flex-1 py-2 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
            activeTab === 'courtroom'
              ? 'bg-slate-800 text-amber-300'
              : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          Admitted Evidence ({room.submittedExhibits.length}) &amp; Log
        </button>
      </div>

      {/* TAB 1: Private Phone Controls */}
      {activeTab === 'my-file' && (
        <div className="space-y-5">
          {counselSide && myBrief && (
            <>
              {/* Counsel Action Bar: Objection, Hot Seat, Wildcard */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <button
                  type="button"
                  disabled={Boolean(room.pendingObjection)}
                  onClick={() => setObjectionModalOpen(true)}
                  className="py-3 px-4 rounded-xl bg-red-600/20 border border-red-500/60 text-red-200 hover:bg-red-600/30 disabled:opacity-50 text-sm font-semibold flex items-center justify-center gap-2 cursor-pointer"
                >
                  <ShieldAlert className="w-4 h-4" />
                  <span>Raise Objection</span>
                </button>

                <button
                  type="button"
                  disabled={Boolean(room.hotSeat?.active)}
                  onClick={() => setHotSeatModalOpen(true)}
                  className="py-3 px-4 rounded-xl bg-slate-800 border border-slate-700 text-slate-100 hover:bg-slate-700 disabled:opacity-50 text-sm font-semibold flex items-center justify-center gap-2 cursor-pointer"
                >
                  <UserCheck className="w-4 h-4 text-amber-300" />
                  <span>Call Witness Hot Seat</span>
                </button>

                <button
                  type="button"
                  disabled={myWildcardPlayed}
                  onClick={() => {
                    soundFX.playObjectionSting();
                    onPlayWildcard();
                  }}
                  className={`py-3 px-4 rounded-xl border text-sm font-semibold flex items-center justify-center gap-2 transition-colors ${
                    myWildcardPlayed
                      ? 'bg-slate-900 border-slate-800 text-slate-500 cursor-default'
                      : 'bg-amber-950/50 border-amber-500/70 text-amber-200 hover:bg-amber-900/60 cursor-pointer'
                  }`}
                >
                  <Sparkles className="w-4 h-4" />
                  <span>{myWildcardPlayed ? 'Wildcard Played' : `Play: ${myBrief.wildcard.title}`}</span>
                </button>
              </div>

              {/* Counsel's Own Exhibit Cards */}
              <section className="bg-[#131C2E] border border-slate-800 rounded-xl p-5 space-y-3">
                <h2 className="font-display text-lg font-semibold text-slate-100">
                  Your Exhibit Cards (Tap to Present to Court)
                </h2>
                <div className="space-y-3">
                  {myBrief.exhibits.map((ex) => {
                    const played = isSubmitted(ex.id);
                    return (
                      <div
                        key={ex.id}
                        className="p-4 rounded-xl bg-slate-900 border border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                      >
                        <div className="space-y-1">
                          <p className="text-xs font-mono text-amber-300">
                            {ex.code} · {ex.title}
                          </p>
                          <p className="text-sm text-slate-200">{ex.summary}</p>
                        </div>
                        {played ? (
                          <span className="text-xs font-semibold text-emerald-400 shrink-0">
                            Admitted
                          </span>
                        ) : (
                          <button
                            type="button"
                            onClick={() => {
                              soundFX.playPaperFlip();
                              onPresentExhibit(ex.id);
                            }}
                            className="px-4 py-2 text-xs font-semibold bg-amber-400 text-slate-950 rounded-lg hover:bg-amber-300 shrink-0 cursor-pointer"
                          >
                            Present Exhibit
                          </button>
                        )}
                      </div>
                    );
                  })}
                </div>
              </section>

              {/* Confidential Facts Reminder */}
              <section className="bg-[#F8FAFC] text-slate-900 rounded-xl p-5 space-y-3">
                <h2 className="font-display text-lg font-semibold text-slate-900">
                  Your Private Facts &amp; Wildcard Details
                </h2>
                <ul className="space-y-2 text-sm text-slate-800 list-disc pl-5">
                  {myBrief.confidentialFacts.map((f, idx) => (
                    <li key={idx}>{f}</li>
                  ))}
                </ul>
                <p className="p-3 rounded-lg bg-amber-50 border border-amber-200 text-xs text-amber-950">
                  <span className="font-semibold">Client Vulnerability: </span>
                  {myBrief.vulnerability}
                </p>
                <p className="p-3 rounded-lg bg-slate-100 border border-slate-200 text-xs text-slate-700">
                  <span className="font-semibold">Wildcard ({myBrief.wildcard.title}): </span>
                  {myBrief.wildcard.description}
                </p>
              </section>
            </>
          )}

          {role === 'judge' && room.judgePrivate && (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <button
                  type="button"
                  disabled={Boolean(room.hotSeat?.active)}
                  onClick={() => setHotSeatModalOpen(true)}
                  className="py-3 px-4 rounded-xl bg-slate-800 border border-slate-700 text-slate-100 hover:bg-slate-700 disabled:opacity-50 text-sm font-semibold flex items-center justify-center gap-2 cursor-pointer"
                >
                  <UserCheck className="w-4 h-4 text-amber-300" />
                  <span>Call Sidebar / Witness Stand</span>
                </button>

                <button
                  type="button"
                  onClick={onToDeliberation}
                  className="py-3 px-4 rounded-xl bg-amber-400 text-slate-950 hover:bg-amber-300 text-sm font-semibold flex items-center justify-center gap-2 cursor-pointer"
                >
                  <Gavel className="w-4 h-4" />
                  <span>Close Hearing &amp; Deliberate</span>
                </button>
              </div>

              <JudgeSoundboard onTriggerCue={handleJudgeSoundCue} />

              <section className="bg-[#131C2E] border border-amber-500/40 rounded-xl p-5 space-y-3">
                <h2 className="font-display text-lg font-semibold text-amber-300">
                  Your Secret Bench Prompts
                </h2>
                <ul className="space-y-2 text-sm text-slate-200">
                  {room.judgePrivate.benchQuestions.map((q, idx) => (
                    <li key={idx} className="p-3 rounded-lg bg-slate-900 border border-slate-800">
                      {q}
                    </li>
                  ))}
                </ul>
              </section>

              <section className="bg-[#131C2E] border border-slate-800 rounded-xl p-5 space-y-2">
                <label
                  htmlFor="phone-judge-notes"
                  className="block text-xs font-mono uppercase tracking-wider text-slate-400"
                >
                  Judge’s Bench Notes
                </label>
                <textarea
                  id="phone-judge-notes"
                  rows={3}
                  value={room.judgeNotes}
                  onChange={(e) => onUpdateJudgeNotes(e.target.value)}
                  placeholder="Jot observations to include in your final bench opinion..."
                  className="w-full px-3.5 py-2.5 text-sm rounded-lg bg-slate-900 border border-slate-700 text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-amber-400"
                />
              </section>
            </>
          )}
        </div>
      )}

      {/* TAB 2: Shared Admitted Evidence & Record */}
      {activeTab === 'courtroom' && (
        <div className="space-y-5">
          {isTwoPlayer && (
            <section className="bg-[#131C2E] border border-slate-800 rounded-xl p-4">
              <JudgeSoundboard compact onTriggerCue={handleJudgeSoundCue} />
            </section>
          )}

          <section className="space-y-3">
            <h2 className="font-display text-lg font-semibold text-slate-100">
              Exhibits Entered into Evidence ({room.submittedExhibits.length})
            </h2>
            {room.submittedExhibits.length === 0 ? (
              <div className="bg-[#131C2E] border border-dashed border-slate-700 rounded-xl p-8 text-center text-sm text-slate-400">
                <FileText className="w-6 h-6 mx-auto mb-2 text-slate-500" />
                No exhibits presented yet.
              </div>
            ) : (
              room.submittedExhibits.map((item) => (
                <article
                  key={item.exhibit.id}
                  className="bg-[#F8FAFC] text-slate-900 rounded-xl p-5 space-y-1.5 shadow"
                >
                  <p className="text-xs font-mono text-slate-500">
                    {item.exhibit.code} ·{' '}
                    <span className={item.side === 'plaintiff' ? 'text-red-700' : 'text-blue-700'}>
                      {item.side === 'plaintiff'
                        ? `${room.seats.plaintiff.name} (Plaintiff)`
                        : `${room.seats.defense.name} (Defense)`}
                    </span>
                  </p>
                  <h3 className="font-display text-base font-semibold text-slate-950">
                    {item.exhibit.title}
                  </h3>
                  <p className="text-sm text-slate-700">{item.exhibit.summary}</p>
                </article>
              ))
            )}
          </section>

          <section className="bg-[#131C2E] border border-slate-800 rounded-xl p-5 space-y-3">
            <h2 className="text-xs font-mono uppercase tracking-wider text-slate-400">
              Official Court Record
            </h2>
            <ul className="space-y-2 text-xs">
              {room.courtRecord.map((entry) => (
                <li
                  key={entry.id}
                  className="flex items-start justify-between gap-3 py-1.5 border-b border-slate-800/70 last:border-0"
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
          </section>
        </div>
      )}

      {/* Modal: Counsel Selects Objection Grounds */}
      {objectionModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full max-w-md bg-[#131C2E] border border-slate-700 rounded-xl p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-xl font-semibold text-slate-100">
                Raise Objection
              </h2>
              <button
                type="button"
                onClick={() => setObjectionModalOpen(false)}
                className="p-1.5 text-slate-400 hover:text-slate-100 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="space-y-2">
              {OBJECTION_GROUNDS.map((g) => (
                <button
                  key={g}
                  type="button"
                  onClick={() => {
                    onRaiseObjection(g);
                    setObjectionModalOpen(false);
                  }}
                  className="w-full text-left px-4 py-3 rounded-lg bg-slate-900 border border-slate-700 hover:border-amber-400 text-sm font-medium text-slate-100 cursor-pointer"
                >
                  {g}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Modal: Summon Witness / Hot Seat */}
      {hotSeatModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full max-w-md bg-[#131C2E] border border-slate-700 rounded-xl p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-xl font-semibold text-slate-100">
                Summon Witness to Hot Seat
              </h2>
              <button
                type="button"
                onClick={() => setHotSeatModalOpen(false)}
                className="p-1.5 text-slate-400 hover:text-slate-100 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <input
              type="text"
              value={hotSeatPromptInput}
              onChange={(e) => setHotSeatPromptInput(e.target.value)}
              placeholder="Topic or opening question (optional)"
              className="w-full px-3.5 py-2.5 text-sm rounded-lg bg-slate-900 border border-slate-700 text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-amber-400"
            />

            <div className="grid grid-cols-1 gap-2.5">
              {role !== 'plaintiff' && (
                <button
                  type="button"
                  onClick={() => {
                    onStartHotSeat('plaintiff', hotSeatPromptInput.trim() || undefined);
                    setHotSeatPromptInput('');
                    setHotSeatModalOpen(false);
                  }}
                  className="w-full py-3 px-4 rounded-lg bg-red-950/60 border border-red-600/60 text-red-200 hover:bg-red-900/70 text-sm font-semibold cursor-pointer"
                >
                  Call {room.seats.plaintiff.name} (Plaintiff) to Stand
                </button>
              )}
              {role !== 'defense' && (
                <button
                  type="button"
                  onClick={() => {
                    onStartHotSeat('defense', hotSeatPromptInput.trim() || undefined);
                    setHotSeatPromptInput('');
                    setHotSeatModalOpen(false);
                  }}
                  className="w-full py-3 px-4 rounded-lg bg-blue-950/60 border border-blue-600/60 text-blue-200 hover:bg-blue-900/70 text-sm font-semibold cursor-pointer"
                >
                  Call {room.seats.defense.name} (Defense) to Stand
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Modal: Pending Objection Alert (Judge Rules, Counsels Wait) */}
      {room.pendingObjection && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full max-w-md bg-[#131C2E] border border-amber-500/70 rounded-xl p-6 text-center space-y-5 shadow-2xl">
            <div className="w-12 h-12 rounded-xl bg-amber-950/70 border border-amber-600/50 text-amber-300 flex items-center justify-center mx-auto">
              <AlertCircle className="w-6 h-6" />
            </div>

            <div className="space-y-1.5">
              <p className="text-xs font-mono uppercase tracking-wider text-amber-300">
                Objection on the Floor
              </p>
              <h2 className="font-display text-2xl font-semibold text-slate-50">
                {room.pendingObjection.grounds}
              </h2>
              <p className="text-sm text-slate-300">
                Raised by{' '}
                {room.pendingObjection.raisedBy === 'plaintiff'
                  ? `${room.seats.plaintiff.name} (Plaintiff)`
                  : `${room.seats.defense.name} (Defense)`}
              </p>
            </div>

            {role === 'judge' ? (
              <div className="grid grid-cols-2 gap-3 pt-1">
                <button
                  type="button"
                  onClick={() => {
                    soundFX.playGavelStrike();
                    onRuleObjection('SUSTAINED');
                  }}
                  className="py-3 px-4 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-sm font-semibold cursor-pointer"
                >
                  Sustained
                </button>
                <button
                  type="button"
                  onClick={() => {
                    soundFX.playGavelStrike();
                    onRuleObjection('OVERRULED');
                  }}
                  className="py-3 px-4 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-600 text-slate-100 text-sm font-semibold cursor-pointer"
                >
                  Overruled
                </button>
              </div>
            ) : (
              <p className="text-xs font-mono text-amber-300">
                Waiting for Judge {room.seats.judge.name} to rule...
              </p>
            )}
          </div>
        </div>
      )}
    </main>
  );
}
