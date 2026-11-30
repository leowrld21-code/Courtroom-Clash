import { useEffect, useState } from 'react';
import { CURATED_CASES } from './data/cases';
import { generateImprovCase } from './data/improvGenerator';
import {
  CaseFile,
  CaseTone,
  CourtRecordEntry,
  Exhibit,
  GamePhase,
  HotSeatSession,
  MotionKind,
  ObjectionGrounds,
  ObjectionRecord,
  PlayedWildcard,
  PlayerRoster,
  PretrialMotion,
  RoundHistoryItem,
  SubmittedExhibit,
  TrialFormat,
  TrialStage,
  TrialVerdict,
} from './types/game';
import { soundFX } from './utils/sound';
import { useCourtroomSocket } from './hooks/useCourtroomSocket';
import { TopBar } from './components/TopBar';
import { TitleMenu } from './components/TitleMenu';
import { RoomLobbyView } from './components/RoomLobbyView';
import { PhoneTrialView } from './components/PhoneTrialView';
import { PrivacyGate } from './components/PrivacyGate';
import { PrivateBriefView } from './components/PrivateBriefView';
import { JudgeBriefView } from './components/JudgeBriefView';
import { CourtroomTrial } from './components/CourtroomTrial';
import { JudgeDeliberation } from './components/JudgeDeliberation';
import { OpenVerdictView } from './components/OpenVerdictView';
import { VerdictReveal } from './components/VerdictReveal';
import { HowToPlayModal } from './components/HowToPlayModal';
import { CustomCaseModal } from './components/CustomCaseModal';

function nowStamp(): string {
  const d = new Date();
  return d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}

export default function App() {
  const [cases, setCases] = useState<CaseFile[]>(CURATED_CASES);
  const [selectedCaseId, setSelectedCaseId] = useState<string>(CURATED_CASES[0].id);
  const [roster, setRoster] = useState<PlayerRoster>({
    plaintiff: 'Player 1',
    defense: 'Player 2',
    judge: 'Player 3',
  });

  const [trialFormat, setTrialFormat] = useState<TrialFormat>('STANDARD_3P');
  const [phase, setPhase] = useState<GamePhase>('TITLE_MENU');
  const [soundMuted, setSoundMuted] = useState<boolean>(false);
  const [rulesOpen, setRulesOpen] = useState<boolean>(false);
  const [customModalOpen, setCustomModalOpen] = useState<boolean>(false);

  // Single-Device Trial State
  const [pretrialMotions, setPretrialMotions] = useState<PretrialMotion[]>([]);
  const [lateDiscoveryRevealed, setLateDiscoveryRevealed] = useState<boolean>(false);
  const [submittedExhibits, setSubmittedExhibits] = useState<SubmittedExhibit[]>([]);
  const [playedWildcards, setPlayedWildcards] = useState<PlayedWildcard[]>([]);
  const [hotSeat, setHotSeat] = useState<HotSeatSession | null>(null);
  const [objections, setObjections] = useState<ObjectionRecord[]>([]);
  const [courtRecord, setCourtRecord] = useState<CourtRecordEntry[]>([]);
  const [judgeNotes, setJudgeNotes] = useState<string>('');
  const [verdict, setVerdict] = useState<TrialVerdict | null>(null);
  const [history, setHistory] = useState<RoundHistoryItem[]>([]);

  // 3-Phone Live Room Socket
  const socket = useCourtroomSocket();

  // Auto-join ?room=XXXX from QR code scan or invite link
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const roomParam = params.get('room');
    if (roomParam) {
      socket.joinRoomByCode(roomParam).then((ok) => {
        if (ok) {
          setPhase('ROOM_LOBBY');
        }
      });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const activeCase = cases.find((c) => c.id === selectedCaseId) || cases[0];

  const cleanRoster: PlayerRoster = {
    plaintiff: roster.plaintiff.trim() || 'Player 1',
    defense: roster.defense.trim() || 'Player 2',
    judge: roster.judge.trim() || 'Player 3',
  };

  const resetTrialState = (caseTitle: string) => {
    setPretrialMotions([]);
    setLateDiscoveryRevealed(false);
    setSubmittedExhibits([]);
    setPlayedWildcards([]);
    setHotSeat(null);
    setObjections([]);
    setJudgeNotes('');
    setVerdict(null);
    setCourtRecord([
      {
        id: `rec-init-${Date.now()}`,
        type: 'STAGE',
        message: 'Court Called to Order',
        detail: `${caseTitle} — Stage: Pre-Trial Hearing & Motions`,
        timestamp: nowStamp(),
      },
    ]);
  };

  const handleToggleSound = () => {
    const next = !soundMuted;
    soundFX.muted = next;
    setSoundMuted(next);
  };

  const handleRotateRoles = () => {
    setRoster((prev) =>
      trialFormat === 'OPEN_VERDICT_2P'
        ? {
            plaintiff: prev.defense,
            defense: prev.plaintiff,
            judge: prev.judge,
          }
        : {
            plaintiff: prev.judge,
            defense: prev.plaintiff,
            judge: prev.defense,
          }
    );
  };

  const handleStartTrial = () => {
    soundFX.playPaperFlip();
    resetTrialState(activeCase.title);
    setPhase('GATE_PLAINTIFF');
  };

  const handleReturnToDocket = () => {
    if (socket.roomState) {
      socket.leaveRoom();
      const url = new URL(window.location.href);
      url.searchParams.delete('room');
      window.history.replaceState({}, '', url.toString());
    }
    setPhase('TITLE_MENU');
  };

  const handleCreateMultiRoom = async () => {
    const code = await socket.createRoom(activeCase, trialFormat);
    if (code) {
      const url = new URL(window.location.href);
      url.searchParams.set('room', code);
      window.history.replaceState({}, '', url.toString());
      setPhase('ROOM_LOBBY');
    }
  };

  const handleJoinMultiRoom = async (code: string) => {
    const ok = await socket.joinRoomByCode(code);
    if (ok) {
      const clean = code.trim().toUpperCase();
      const url = new URL(window.location.href);
      url.searchParams.set('room', clean);
      window.history.replaceState({}, '', url.toString());
      setPhase('ROOM_LOBBY');
    }
  };

  const handleGenerateImprov = (tone: CaseTone) => {
    const generated = generateImprovCase(tone);
    setCases((prev) => [generated, ...prev]);
    setSelectedCaseId(generated.id);
    soundFX.playPaperFlip();
  };

  const handleSubmitExhibit = (
    side: 'plaintiff' | 'defense',
    exhibit: Exhibit,
    stage: TrialStage
  ) => {
    setSubmittedExhibits((prev) => {
      if (prev.some((item) => item.exhibit.id === exhibit.id)) return prev;
      return [...prev, { exhibit, side, stage, timestamp: nowStamp() }];
    });

    const counselName = side === 'plaintiff' ? cleanRoster.plaintiff : cleanRoster.defense;
    setCourtRecord((prev) => [
      {
        id: `rec-ex-${Date.now()}-${exhibit.id}`,
        type: 'EXHIBIT',
        message: `${counselName} admitted ${exhibit.code}`,
        detail: exhibit.title,
        timestamp: nowStamp(),
      },
      ...prev,
    ]);
  };

  const handlePlayWildcard = (side: 'plaintiff' | 'defense', stage: TrialStage) => {
    if (playedWildcards.some((w) => w.side === side)) return;
    const wildcard = side === 'plaintiff' ? activeCase.plaintiff.wildcard : activeCase.defense.wildcard;
    const counselName = side === 'plaintiff' ? cleanRoster.plaintiff : cleanRoster.defense;
    const timestamp = nowStamp();

    setPlayedWildcards((prev) => [...prev, { wildcard, side, stage, timestamp }]);

    if (wildcard.summonHotSeat) {
      const targetSide = side === 'plaintiff' ? 'defense' : 'plaintiff';
      setHotSeat({
        active: true,
        calledBy: side,
        witnessSide: targetSide,
        questionNumber: 1,
        maxQuestions: 2,
        promptNote: `${wildcard.title}: Answer directly from your confidential facts.`,
      });
    }

    setCourtRecord((prev) => [
      {
        id: `rec-wc-${Date.now()}-${side}`,
        type: 'WILDCARD',
        message: `${counselName} played Wildcard: ${wildcard.title}`,
        detail: wildcard.effectText,
        timestamp,
      },
      ...prev,
    ]);
  };

  const handleStartHotSeat = (
    calledBy: 'plaintiff' | 'defense' | 'judge',
    witnessSide: 'plaintiff' | 'defense' | 'neutral',
    promptNote?: string,
    witnessId?: string
  ) => {
    const callerName =
      calledBy === 'plaintiff'
        ? cleanRoster.plaintiff
        : calledBy === 'defense'
          ? cleanRoster.defense
          : `Judge ${cleanRoster.judge}`;
    const matchedWitness = witnessId
      ? activeCase.witnesses?.find((w) => w.id === witnessId)
      : undefined;
    const resolvedSide = matchedWitness ? matchedWitness.side : witnessSide;
    const targetLabel = matchedWitness
      ? `Witness ${matchedWitness.name} (${matchedWitness.role})`
      : resolvedSide === 'plaintiff'
        ? cleanRoster.plaintiff
        : cleanRoster.defense;
    const defaultNote = matchedWitness
      ? `Examine ${matchedWitness.name} (${matchedWitness.role}) on their sworn statement.`
      : 'Rapid 2-question cross-examination on the stand.';
    const note = promptNote || defaultNote;

    setHotSeat({
      active: true,
      calledBy,
      witnessSide: resolvedSide,
      witnessId: matchedWitness?.id,
      witnessName: matchedWitness?.name,
      witnessRole: matchedWitness?.role,
      witnessTestimony: matchedWitness?.directTestimony,
      questionNumber: 1,
      maxQuestions: 2,
      promptNote: note,
    });

    setCourtRecord((prev) => [
      {
        id: `rec-hs-${Date.now()}`,
        type: 'HOT_SEAT',
        message: `${callerName} called ${targetLabel} to the Stand`,
        detail: note,
        timestamp: nowStamp(),
      },
      ...prev,
    ]);
  };

  const handleNextHotSeat = () => {
    setHotSeat((prev) => {
      if (!prev) return null;
      if (prev.questionNumber < prev.maxQuestions) {
        return { ...prev, questionNumber: prev.questionNumber + 1 };
      }
      return null;
    });
  };

  const handleFilePretrialMotion = (
    side: 'plaintiff' | 'defense',
    kind: MotionKind,
    argument?: string
  ) => {
    if (pretrialMotions.some((m) => m.filedBy === side)) return;
    const title =
      kind === 'EXCLUDE_SCOPE'
        ? 'Motion in Limine (Limit Scope)'
        : kind === 'EXPEDITED_CLOCK'
          ? 'Motion for +30s Argument Time'
          : 'Motion to Compel 1-Sentence Theory';
    const defaultArg =
      kind === 'EXCLUDE_SCOPE'
        ? 'Request strict relevance limits on speculative testimony before Opening.'
        : kind === 'EXPEDITED_CLOCK'
          ? 'Request 30 bonus seconds on the speaking clock for complex facts.'
          : 'Require opposing counsel to state their core legal theory in one sentence.';
    const finalArg = argument?.trim() || defaultArg;
    const counselName = side === 'plaintiff' ? cleanRoster.plaintiff : cleanRoster.defense;
    const timestamp = nowStamp();

    setPretrialMotions((prev) => [
      ...prev,
      {
        id: `mot-${Date.now()}-${side}`,
        filedBy: side,
        kind,
        title,
        argument: finalArg,
        status: 'PENDING',
        timestamp,
      },
    ]);

    setCourtRecord((prev) => [
      {
        id: `rec-mot-${Date.now()}`,
        type: 'MOTION',
        message: `${counselName} filed ${title}`,
        detail: finalArg,
        timestamp,
      },
      ...prev,
    ]);
  };

  const handleRulePretrialMotion = (motionId: string, decision: 'GRANTED' | 'DENIED') => {
    const target = pretrialMotions.find((m) => m.id === motionId);
    if (!target || target.status !== 'PENDING') return;
    const counselName = target.filedBy === 'plaintiff' ? cleanRoster.plaintiff : cleanRoster.defense;

    setPretrialMotions((prev) =>
      prev.map((m) => (m.id === motionId ? { ...m, status: decision } : m))
    );

    setCourtRecord((prev) => [
      {
        id: `rec-mot-rule-${Date.now()}`,
        type: 'MOTION',
        message: `${target.title} (${counselName}) — ${decision}`,
        detail:
          trialFormat === 'OPEN_VERDICT_2P'
            ? 'Stipulated between counsels'
            : `Ruled by Judge ${cleanRoster.judge}`,
        timestamp: nowStamp(),
      },
      ...prev,
    ]);
  };

  const handleRevealLateDiscovery = () => {
    if (lateDiscoveryRevealed) return;
    setLateDiscoveryRevealed(true);
    const title = activeCase.lateDiscovery?.title || 'Supplemental Court Clerk Addendum';
    setCourtRecord((prev) => [
      {
        id: `rec-disc-${Date.now()}`,
        type: 'DISCOVERY',
        message: `Late Discovery Unsealed: ${title}`,
        detail: 'Court Exhibit C-1 added face-up to the record',
        timestamp: nowStamp(),
      },
      ...prev,
    ]);
  };

  const handleToggleExhibitStrike = (exhibitId: string, reason?: string) => {
    const target = submittedExhibits.find((s) => s.exhibit.id === exhibitId);
    if (!target) return;
    const nextStruck = !target.struck;
    const finalReason = nextStruck
      ? reason?.trim() || 'Ordered Struck by the Bench'
      : undefined;

    setSubmittedExhibits((prev) =>
      prev.map((s) =>
        s.exhibit.id === exhibitId
          ? { ...s, struck: nextStruck, struckReason: finalReason }
          : s
      )
    );

    setCourtRecord((prev) => [
      {
        id: `rec-str-${Date.now()}`,
        type: 'STRIKE',
        message: nextStruck
          ? `${target.exhibit.code} Struck from the Record`
          : `${target.exhibit.code} Reinstated to the Record`,
        detail: finalReason || `Ordered by Judge ${cleanRoster.judge}`,
        timestamp: nowStamp(),
      },
      ...prev,
    ]);
  };

  const handleAcceptSettlement = (offeredBy: 'plaintiff' | 'defense', terms: string) => {
    const responder = offeredBy === 'plaintiff' ? cleanRoster.defense : cleanRoster.plaintiff;
    const proposer = offeredBy === 'plaintiff' ? cleanRoster.plaintiff : cleanRoster.defense;
    const summary = `Settled Out of Court: ${terms}`;

    setCourtRecord((prev) => [
      {
        id: `rec-set-acc-${Date.now()}`,
        type: 'SETTLEMENT',
        message: `Settlement Accepted by ${responder}`,
        detail: terms,
        timestamp: nowStamp(),
      },
      ...prev,
    ]);

    const settledVerdict: TrialVerdict = {
      winner: 'tie',
      settled: true,
      rulingSummary: summary,
      opinion: `${proposer} proposed and ${responder} accepted an out-of-court settlement.`,
      criteriaEvaluations: [],
    };

    setVerdict(settledVerdict);
    setHistory((prev) => [
      {
        id: `hist-${Date.now()}`,
        caseTitle: activeCase.title,
        docketNumber: activeCase.docketNumber,
        winner: 'tie',
        settled: true,
        winnerName: 'Settled Out of Court',
        judgeName: trialFormat === 'OPEN_VERDICT_2P' ? 'Open Verdict (2P)' : cleanRoster.judge,
        rulingSummary: summary,
      },
      ...prev,
    ]);
    setPhase('VERDICT_REVEAL');
  };

  const handleRejectSettlement = (offeredBy: 'plaintiff' | 'defense', terms: string) => {
    const responder = offeredBy === 'plaintiff' ? cleanRoster.defense : cleanRoster.plaintiff;
    setCourtRecord((prev) => [
      {
        id: `rec-set-rej-${Date.now()}`,
        type: 'SETTLEMENT',
        message: `Settlement Offer Rejected by ${responder}`,
        detail: terms,
        timestamp: nowStamp(),
      },
      ...prev,
    ]);
  };

  const handleRecordObjection = (
    raisedBy: 'plaintiff' | 'defense',
    grounds: ObjectionGrounds,
    ruling: 'SUSTAINED' | 'OVERRULED',
    stage: TrialStage,
    strikeExhibitId?: string
  ) => {
    const timestamp = nowStamp();
    setObjections((prev) => [
      ...prev,
      {
        id: `obj-${Date.now()}`,
        raisedBy,
        grounds,
        ruling,
        stage,
        timestamp,
      },
    ]);

    const counselName = raisedBy === 'plaintiff' ? cleanRoster.plaintiff : cleanRoster.defense;
    const isTwoPlayer = trialFormat === 'OPEN_VERDICT_2P';
    setCourtRecord((prev) => [
      {
        id: `rec-obj-${Date.now()}`,
        type: 'OBJECTION',
        message: isTwoPlayer
          ? `Objection (${grounds}) noted on the record by ${counselName}`
          : `Objection (${grounds}) by ${counselName} — ${ruling}`,
        detail: isTwoPlayer
          ? '2-Player Open Verdict — logged for final review'
          : `Ruled by Judge ${cleanRoster.judge}`,
        timestamp,
      },
      ...prev,
    ]);

    if (ruling === 'SUSTAINED' && strikeExhibitId) {
      const target = submittedExhibits.find((s) => s.exhibit.id === strikeExhibitId);
      if (target && !target.struck) {
        handleToggleExhibitStrike(strikeExhibitId, `Sustained Objection (${grounds})`);
      }
    }
  };

  const handleStageChange = (nextStage: TrialStage) => {
    const label =
      nextStage === 'MOTIONS'
        ? 'Pre-Trial Hearing & Motions'
        : nextStage === 'OPENING'
          ? 'Opening Statements'
          : nextStage === 'EVIDENCE'
            ? 'Evidence & Rebuttal'
            : 'Closing Arguments';

    setCourtRecord((prev) => [
      {
        id: `rec-stg-${Date.now()}`,
        type: 'STAGE',
        message: `Stage Advanced: ${label}`,
        timestamp: nowStamp(),
      },
      ...prev,
    ]);
  };

  const handleDeliverVerdict = (finalVerdict: TrialVerdict) => {
    setVerdict(finalVerdict);
    const winnerName = finalVerdict.settled
      ? 'Settled Out of Court'
      : finalVerdict.winner === 'tie'
        ? 'Split Settlement'
        : finalVerdict.winner === 'plaintiff'
          ? cleanRoster.plaintiff
          : cleanRoster.defense;

    setHistory((prev) => [
      {
        id: `hist-${Date.now()}`,
        caseTitle: activeCase.title,
        docketNumber: activeCase.docketNumber,
        winner: finalVerdict.winner,
        settled: finalVerdict.settled,
        winnerName,
        judgeName:
          trialFormat === 'OPEN_VERDICT_2P' ? 'Open Verdict (2P)' : cleanRoster.judge,
        rulingSummary: finalVerdict.rulingSummary,
      },
      ...prev,
    ]);

    setPhase('VERDICT_REVEAL');
  };

  const handleNextCaseRotate = () => {
    handleRotateRoles();
    const currentIndex = cases.findIndex((c) => c.id === activeCase.id);
    const nextCase = cases[(currentIndex + 1) % cases.length] || cases[0];
    setSelectedCaseId(nextCase.id);
    resetTrialState(nextCase.title);
    setPhase('GATE_PLAINTIFF');
  };

  const handleCreateCustomCase = (newCase: CaseFile) => {
    setCases((prev) => [newCase, ...prev]);
    setSelectedCaseId(newCase.id);
    if (socket.roomState && socket.roomState.phase === 'LOBBY') {
      socket.selectCase(newCase);
    } else {
      setPhase('TITLE_MENU');
    }
  };

  // Determine if we are rendering a live synchronized 3-Phone room
  const activeRoom = socket.roomState;

  return (
    <div className="min-h-screen flex flex-col bg-[#0B111E] text-slate-100">
      <TopBar
        phase={activeRoom ? 'ROOM_LOBBY' : phase}
        soundMuted={soundMuted}
        onToggleSound={handleToggleSound}
        onOpenRules={() => setRulesOpen(true)}
        onOpenCustomCase={() => setCustomModalOpen(true)}
        onReturnToDocket={handleReturnToDocket}
      />

      <div className="flex-1">
        {activeRoom ? (
          activeRoom.phase === 'LOBBY' ? (
            <RoomLobbyView
              room={activeRoom}
              connected={socket.connected}
              error={socket.error}
              cases={cases}
              onClaimSeat={socket.claimSeat}
              onSetTrialFormat={socket.setTrialFormat}
              onSelectCase={socket.selectCase}
              onAddCustomCaseModal={() => setCustomModalOpen(true)}
              onStartTrial={socket.startTrial}
              onLeaveRoom={handleReturnToDocket}
            />
          ) : (
            <PhoneTrialView
              room={activeRoom}
              onMarkBriefReady={socket.markBriefReady}
              onForceOpenCourt={socket.forceOpenCourt}
              onSetStage={socket.setStage}
              onControlTimer={socket.controlTimer}
              onPresentExhibit={socket.presentExhibit}
              onPlayWildcard={socket.playWildcard}
              onStartHotSeat={socket.startHotSeat}
              onNextHotSeat={socket.nextHotSeat}
              onEndHotSeat={socket.endHotSeat}
              onRaiseObjection={socket.raiseObjection}
              onRuleObjection={socket.ruleObjection}
              onRevealLateDiscovery={socket.revealLateDiscovery}
              onFilePretrialMotion={socket.filePretrialMotion}
              onRulePretrialMotion={socket.rulePretrialMotion}
              onToggleExhibitStrike={socket.toggleExhibitStrike}
              onRespondStrike={socket.respondStrike}
              onOfferSettlement={socket.offerSettlement}
              onRespondSettlement={socket.respondSettlement}
              onUpdateJudgeNotes={socket.updateJudgeNotes}
              onTriggerSoundCue={socket.triggerSoundCue}
              onToDeliberation={socket.toDeliberation}
              onToggleOpenVerdictCheck={socket.toggleOpenVerdictCheck}
              onDeliverVerdict={socket.deliverVerdict}
              onNextRound={socket.nextRound}
              onLeaveRoom={handleReturnToDocket}
            />
          )
        ) : (
          <>
            {phase === 'TITLE_MENU' && (
              <TitleMenu
                cases={cases}
                selectedCaseId={activeCase.id}
                onSelectCase={setSelectedCaseId}
                trialFormat={trialFormat}
                onSetTrialFormat={setTrialFormat}
                roster={roster}
                onUpdateRoster={setRoster}
                onRotateRoles={handleRotateRoles}
                onStartTrial={handleStartTrial}
                onOpenCustomCase={() => setCustomModalOpen(true)}
                onGenerateImprovCase={handleGenerateImprov}
                onCreateMultiRoom={handleCreateMultiRoom}
                onJoinMultiRoom={handleJoinMultiRoom}
                roomError={socket.error}
                history={history}
              />
            )}

            {phase === 'GATE_PLAINTIFF' && (
              <PrivacyGate
                role="plaintiff"
                playerName={cleanRoster.plaintiff}
                caseTitle={activeCase.title}
                docketNumber={activeCase.docketNumber}
                heading={`Pass the device to ${cleanRoster.plaintiff}`}
                instruction={
                  trialFormat === 'OPEN_VERDICT_2P'
                    ? 'Defense Counsel must look away. You are about to read Plaintiff’s confidential facts, Wildcard Motion, client vulnerability, and 3 Exhibit Cards.'
                    : 'Defense Counsel and the Judge must look away. You are about to read Plaintiff’s confidential facts, Wildcard Motion, client vulnerability, and 3 Exhibit Cards.'
                }
                buttonLabel="Reveal Plaintiff Brief"
                onReveal={() => {
                  soundFX.playPaperFlip();
                  setPhase('BRIEF_PLAINTIFF');
                }}
              />
            )}

            {phase === 'BRIEF_PLAINTIFF' && (
              <PrivateBriefView
                side="plaintiff"
                playerName={cleanRoster.plaintiff}
                caseFile={activeCase}
                nextButtonLabel={`Lock Brief & Pass to ${cleanRoster.defense}`}
                onComplete={() => {
                  soundFX.playPaperFlip();
                  setPhase('GATE_DEFENSE');
                }}
              />
            )}

            {phase === 'GATE_DEFENSE' && (
              <PrivacyGate
                role="defense"
                playerName={cleanRoster.defense}
                caseTitle={activeCase.title}
                docketNumber={activeCase.docketNumber}
                heading={`Pass the device to ${cleanRoster.defense}`}
                instruction={
                  trialFormat === 'OPEN_VERDICT_2P'
                    ? 'Plaintiff Counsel must look away. You are about to read Defense’s confidential facts, Wildcard Motion, client vulnerability, and 3 Exhibit Cards.'
                    : 'Plaintiff Counsel and the Judge must look away. You are about to read Defense’s confidential facts, Wildcard Motion, client vulnerability, and 3 Exhibit Cards.'
                }
                buttonLabel="Reveal Defense Brief"
                onReveal={() => {
                  soundFX.playPaperFlip();
                  setPhase('BRIEF_DEFENSE');
                }}
              />
            )}

            {phase === 'BRIEF_DEFENSE' && (
              <PrivateBriefView
                side="defense"
                playerName={cleanRoster.defense}
                caseFile={activeCase}
                nextButtonLabel={
                  trialFormat === 'OPEN_VERDICT_2P'
                    ? 'Lock Brief & Open Court'
                    : `Lock Brief & Pass to Judge ${cleanRoster.judge}`
                }
                onComplete={() => {
                  if (trialFormat === 'OPEN_VERDICT_2P') {
                    soundFX.playGavelStrike();
                    setPhase('COURTROOM_TRIAL');
                  } else {
                    soundFX.playPaperFlip();
                    setPhase('GATE_JUDGE');
                  }
                }}
              />
            )}

            {phase === 'GATE_JUDGE' && (
              <PrivacyGate
                role="judge"
                playerName={cleanRoster.judge}
                caseTitle={activeCase.title}
                docketNumber={activeCase.docketNumber}
                heading={`Pass the device to Judge ${cleanRoster.judge}`}
                instruction="Both counsels must look away. You will inspect the governing legal standard and secret bench questions to test both sides during oral argument."
                buttonLabel="Open Judicial Chambers"
                onReveal={() => {
                  soundFX.playPaperFlip();
                  setPhase('BRIEF_JUDGE');
                }}
              />
            )}

            {phase === 'BRIEF_JUDGE' && (
              <JudgeBriefView
                playerName={cleanRoster.judge}
                caseFile={activeCase}
                onStartCourt={() => {
                  soundFX.playGavelStrike();
                  setPhase('COURTROOM_TRIAL');
                }}
              />
            )}

            {phase === 'COURTROOM_TRIAL' && (
              <CourtroomTrial
                caseFile={activeCase}
                roster={cleanRoster}
                trialFormat={trialFormat}
                pretrialMotions={pretrialMotions}
                lateDiscoveryRevealed={lateDiscoveryRevealed}
                submittedExhibits={submittedExhibits}
                playedWildcards={playedWildcards}
                hotSeat={hotSeat}
                objections={objections}
                courtRecord={courtRecord}
                judgeNotes={judgeNotes}
                onUpdateJudgeNotes={setJudgeNotes}
                onFileMotion={handleFilePretrialMotion}
                onRuleMotion={handleRulePretrialMotion}
                onRevealLateDiscovery={handleRevealLateDiscovery}
                onToggleStrikeExhibit={handleToggleExhibitStrike}
                onAcceptSettlement={handleAcceptSettlement}
                onRejectSettlement={handleRejectSettlement}
                onSubmitExhibit={handleSubmitExhibit}
                onPlayWildcard={handlePlayWildcard}
                onStartHotSeat={handleStartHotSeat}
                onNextHotSeat={handleNextHotSeat}
                onEndHotSeat={() => setHotSeat(null)}
                onRecordObjection={handleRecordObjection}
                onStageChange={handleStageChange}
                onFinishHearing={() =>
                  setPhase(
                    trialFormat === 'OPEN_VERDICT_2P'
                      ? 'JUDGE_DELIBERATION'
                      : 'GATE_DELIBERATION'
                  )
                }
              />
            )}

            {phase === 'GATE_DELIBERATION' && (
              <PrivacyGate
                role="judge"
                playerName={cleanRoster.judge}
                caseTitle={activeCase.title}
                docketNumber={activeCase.docketNumber}
                heading={`Judge ${cleanRoster.judge}, Retire to Chambers`}
                instruction="Oral arguments have concluded. Counsels, step back while the Judge scores each legal element and prepares the official verdict."
                buttonLabel="Begin Deliberation"
                onReveal={() => {
                  soundFX.playPaperFlip();
                  setPhase('JUDGE_DELIBERATION');
                }}
              />
            )}

            {phase === 'JUDGE_DELIBERATION' &&
              (trialFormat === 'OPEN_VERDICT_2P' ? (
                <OpenVerdictView
                  caseFile={activeCase}
                  roster={cleanRoster}
                  submittedExhibits={submittedExhibits}
                  onDeliverVerdict={handleDeliverVerdict}
                />
              ) : (
                <JudgeDeliberation
                  caseFile={activeCase}
                  roster={cleanRoster}
                  submittedExhibits={submittedExhibits}
                  judgeNotes={judgeNotes}
                  onDeliverVerdict={handleDeliverVerdict}
                />
              ))}

            {phase === 'VERDICT_REVEAL' && verdict && (
              <VerdictReveal
                caseFile={activeCase}
                roster={cleanRoster}
                verdict={verdict}
                trialFormat={trialFormat}
                onNextCaseRotate={handleNextCaseRotate}
                onReturnToDocket={handleReturnToDocket}
              />
            )}
          </>
        )}
      </div>

      <footer className="border-t border-slate-900 py-5 px-6 text-center text-xs text-slate-500">
        Bench &amp; Bar · Local Courtroom Game
      </footer>

      <HowToPlayModal open={rulesOpen} onClose={() => setRulesOpen(false)} />
      <CustomCaseModal
        open={customModalOpen}
        onClose={() => setCustomModalOpen(false)}
        onCreateCase={handleCreateCustomCase}
      />
    </div>
  );
}
