export type RoleId = 'plaintiff' | 'defense' | 'judge';

export type CaseTone = 'Criminal' | 'Drama' | 'Everyday' | 'SciFiFantasy';

export type PlayMode = 'PASS_AND_PLAY' | 'MULTI_DEVICE';

export type TrialFormat = 'STANDARD_3P' | 'OPEN_VERDICT_2P';

export interface PlayerRoster {
  plaintiff: string;
  defense: string;
  judge: string;
}

export interface Exhibit {
  id: string;
  code: string;
  title: string;
  summary: string;
  tacticalNote: string;
}

export interface LateDiscoveryExhibit {
  code: string;
  title: string;
  summary: string;
  impactNote: string;
}

export interface WildcardMotion {
  id: string;
  title: string;
  category: 'Time Boost' | 'Surprise Evidence' | 'Witness Summons' | 'Procedural Strike';
  description: string;
  effectText: string;
  bonusSeconds?: number;
  summonHotSeat?: boolean;
}

export interface SideBrief {
  partyLabel: string;
  clientName: string;
  objective: string;
  confidentialFacts: string[];
  vulnerability: string;
  exhibits: Exhibit[];
  wildcard: WildcardMotion;
}

export interface LegalCriterion {
  id: string;
  label: string;
  explanation: string;
}

export interface JudgeBrief {
  legalStandard: string;
  standardExplanation: string;
  criteria: LegalCriterion[];
  benchQuestions: string[];
  rulingOptions: {
    plaintiffWin: string[];
    defenseWin: string[];
  };
}

export interface CaseStatute {
  code: string;
  title: string;
  summary: string;
}

export interface CaseWitness {
  id: string;
  name: string;
  role: string;
  side: 'plaintiff' | 'defense' | 'neutral';
  publicSummary: string;
  directTestimony: string;
  crossExamHook: string;
}

export interface CaseFile {
  id: string;
  docketNumber: string;
  title: string;
  category: string;
  tone: CaseTone;
  difficulty: 'Standard' | 'Complex' | 'Wildcard';
  publicSummary: string;
  claimOrCharge: string;
  reliefSought: string;
  statutes?: CaseStatute[];
  witnesses?: CaseWitness[];
  plaintiff: SideBrief;
  defense: SideBrief;
  judge: JudgeBrief;
  lateDiscovery?: LateDiscoveryExhibit;
  hiddenTruth: string;
  isCustom?: boolean;
  isGenerated?: boolean;
}

export type GamePhase =
  | 'TITLE_MENU'
  | 'ROOM_LOBBY'
  | 'GATE_PLAINTIFF'
  | 'BRIEF_PLAINTIFF'
  | 'GATE_DEFENSE'
  | 'BRIEF_DEFENSE'
  | 'GATE_JUDGE'
  | 'BRIEF_JUDGE'
  | 'COURTROOM_TRIAL'
  | 'GATE_DELIBERATION'
  | 'JUDGE_DELIBERATION'
  | 'VERDICT_REVEAL';

export type TrialStage = 'MOTIONS' | 'OPENING' | 'EVIDENCE' | 'CLOSING';

export type MotionKind = 'EXCLUDE_SCOPE' | 'EXPEDITED_CLOCK' | 'COMPEL_THEORY';

export interface PretrialMotion {
  id: string;
  filedBy: 'plaintiff' | 'defense';
  kind: MotionKind;
  title: string;
  argument: string;
  status: 'PENDING' | 'GRANTED' | 'DENIED';
  timestamp: string;
}

export interface PendingStrike {
  id: string;
  exhibitId: string;
  proposedBy: 'plaintiff' | 'defense';
  reason: string;
}

export interface PendingSettlement {
  id: string;
  offeredBy: 'plaintiff' | 'defense';
  terms: string;
  stage: TrialStage;
}

export type ObjectionGrounds =
  | 'Hearsay'
  | 'Relevance'
  | 'Speculation'
  | 'Leading Question'
  | 'Facts Not in Evidence';

export interface SubmittedExhibit {
  exhibit: Exhibit;
  side: 'plaintiff' | 'defense';
  stage: TrialStage;
  timestamp: string;
  struck?: boolean;
  struckReason?: string;
}

export interface PlayedWildcard {
  wildcard: WildcardMotion;
  side: 'plaintiff' | 'defense';
  stage: TrialStage;
  timestamp: string;
}

export interface HotSeatSession {
  active: boolean;
  calledBy: 'plaintiff' | 'defense' | 'judge';
  witnessSide: 'plaintiff' | 'defense' | 'neutral';
  witnessId?: string;
  witnessName?: string;
  witnessRole?: string;
  witnessTestimony?: string;
  questionNumber: number;
  maxQuestions: number;
  promptNote: string;
}

export interface ObjectionRecord {
  id: string;
  raisedBy: 'plaintiff' | 'defense';
  grounds: ObjectionGrounds;
  ruling: 'SUSTAINED' | 'OVERRULED';
  stage: TrialStage;
  timestamp: string;
}

export interface PendingObjection {
  id: string;
  raisedBy: 'plaintiff' | 'defense';
  grounds: ObjectionGrounds;
  stage: TrialStage;
}

export interface CourtRecordEntry {
  id: string;
  type:
    | 'STAGE'
    | 'EXHIBIT'
    | 'OBJECTION'
    | 'WILDCARD'
    | 'HOT_SEAT'
    | 'BENCH_NOTE'
    | 'MOTION'
    | 'STRIKE'
    | 'SETTLEMENT'
    | 'DISCOVERY';
  message: string;
  detail?: string;
  timestamp: string;
}

export interface CriterionEvaluation {
  criterionId: string;
  status: 'MET' | 'NOT_MET' | 'PARTIAL';
}

export interface TrialVerdict {
  winner: 'plaintiff' | 'defense' | 'tie';
  settled?: boolean;
  rulingSummary: string;
  opinion: string;
  criteriaEvaluations: CriterionEvaluation[];
}

export interface RoundHistoryItem {
  id: string;
  caseTitle: string;
  docketNumber: string;
  winner: 'plaintiff' | 'defense' | 'tie';
  settled?: boolean;
  winnerName: string;
  judgeName: string;
  rulingSummary: string;
}

export interface SeatPresence {
  occupied: boolean;
  connected: boolean;
  name: string;
}

export interface RoomTimerState {
  presetSeconds: number;
  secondsRemaining: number;
  running: boolean;
  updatedAt: number;
}

export type SoundCueId =
  | 'DOUBLE_GAVEL'
  | 'DRAMATIC_STING'
  | 'SUSTAINED_CHIME'
  | 'SHOT_BUZZER';

export interface SoundEvent {
  id: string;
  cue: SoundCueId;
  triggeredAt: number;
}

export interface ClientRoomView {
  roomCode: string;
  yourRole: RoleId | null;
  hostToken: string;
  isHost: boolean;
  trialFormat: TrialFormat;
  phase: 'LOBBY' | 'BRIEFING' | 'TRIAL' | 'DELIBERATION' | 'VERDICT';
  stage: TrialStage;
  seats: Record<RoleId, SeatPresence>;
  briefReady: Record<RoleId, boolean>;
  casePublic: {
    id: string;
    docketNumber: string;
    title: string;
    category: string;
    tone: CaseTone;
    difficulty: 'Standard' | 'Complex' | 'Wildcard';
    publicSummary: string;
    claimOrCharge: string;
    reliefSought: string;
    plaintiffClientName: string;
    defenseClientName: string;
    legalStandard: string;
    plaintiffExhibitCodes: string[];
    defenseExhibitCodes: string[];
    statutes?: CaseStatute[];
    witnessesPublic?: Omit<CaseWitness, 'crossExamHook'>[];
    lateDiscovery?: LateDiscoveryExhibit;
  };
  witnessCrossHooks?: Record<string, string>;
  plaintiffPrivate?: SideBrief;
  defensePrivate?: SideBrief;
  judgePrivate?: JudgeBrief;
  unsealedCase?: {
    plaintiff: SideBrief;
    defense: SideBrief;
    judge: JudgeBrief;
    witnesses?: CaseWitness[];
    hiddenTruth: string;
  };
  pretrialMotions: PretrialMotion[];
  submittedExhibits: SubmittedExhibit[];
  playedWildcards: PlayedWildcard[];
  hotSeat: HotSeatSession | null;
  pendingObjection: PendingObjection | null;
  pendingStrike: PendingStrike | null;
  pendingSettlement: PendingSettlement | null;
  lateDiscoveryRevealed: boolean;
  objections: ObjectionRecord[];
  courtRecord: CourtRecordEntry[];
  judgeNotes: string;
  openVerdictChecks: Record<string, boolean>;
  timer: RoomTimerState;
  lastSoundEvent: SoundEvent | null;
  verdict: TrialVerdict | null;
  history: RoundHistoryItem[];
}
