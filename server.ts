import express from 'express';
import http from 'http';
import path from 'path';
import crypto from 'crypto';
import { fileURLToPath } from 'url';
import { WebSocketServer, WebSocket } from 'ws';
import { CURATED_CASES } from './src/data/cases.ts';
import type {
  CaseFile,
  ClientRoomView,
  CourtRecordEntry,
  CriterionEvaluation,
  HotSeatSession,
  MotionKind,
  ObjectionGrounds,
  ObjectionRecord,
  PendingObjection,
  PendingSettlement,
  PendingStrike,
  PlayedWildcard,
  PretrialMotion,
  RoleId,
  RoomTimerState,
  RoundHistoryItem,
  SoundCueId,
  SoundEvent,
  SubmittedExhibit,
  TrialFormat,
  TrialStage,
  TrialVerdict,
} from './src/types/game.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const VALID_ROLES: RoleId[] = ['plaintiff', 'defense', 'judge'];
const VALID_STAGES: TrialStage[] = ['MOTIONS', 'OPENING', 'EVIDENCE', 'CLOSING'];
const VALID_MOTION_KINDS: MotionKind[] = ['EXCLUDE_SCOPE', 'EXPEDITED_CLOCK', 'COMPEL_THEORY'];
const VALID_GROUNDS: ObjectionGrounds[] = [
  'Hearsay',
  'Relevance',
  'Speculation',
  'Leading Question',
  'Facts Not in Evidence',
];
const VALID_SOUND_CUES: SoundCueId[] = [
  'DOUBLE_GAVEL',
  'DRAMATIC_STING',
  'SUSTAINED_CHIME',
  'SHOT_BUZZER',
];

interface SeatSlot {
  clientId: string | null;
  name: string;
}

interface ConnectedClient {
  ws: WebSocket;
  clientId: string;
  roomCode: string | null;
}

interface ServerRoom {
  roomCode: string;
  hostToken: string;
  trialFormat: TrialFormat;
  phase: 'LOBBY' | 'BRIEFING' | 'TRIAL' | 'DELIBERATION' | 'VERDICT';
  stage: TrialStage;
  caseFile: CaseFile;
  seats: Record<RoleId, SeatSlot>;
  briefReady: Record<RoleId, boolean>;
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
  lastActivity: number;
}

const rooms = new Map<string, ServerRoom>();
const clients = new Map<WebSocket, ConnectedClient>();

function nowStamp(): string {
  return new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}

function sanitizeText(input: unknown, maxLen: number, fallback = ''): string {
  if (typeof input !== 'string') return fallback;
  return input.trim().slice(0, maxLen);
}

function generateRoomCode(): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let code = '';
  for (let i = 0; i < 4; i++) {
    code += chars[crypto.randomInt(0, chars.length)];
  }
  return rooms.has(code) ? generateRoomCode() : code;
}

function sanitizeCaseFile(raw: unknown): CaseFile | null {
  if (!raw || typeof raw !== 'object') return null;
  const obj = raw as Partial<CaseFile>;
  if (typeof obj.id === 'string') {
    const found = CURATED_CASES.find((c) => c.id === obj.id);
    if (found && !obj.isCustom && !obj.isGenerated) return found;
  }

  if (
    typeof obj.title !== 'string' ||
    typeof obj.publicSummary !== 'string' ||
    !obj.plaintiff ||
    !obj.defense ||
    !obj.judge
  ) {
    return null;
  }

  // Validate custom / generated case structure cleanly
  const safeId = sanitizeText(obj.id, 64, `case-${Date.now()}`);
  const safeTone =
    obj.tone === 'Criminal' || obj.tone === 'Drama' || obj.tone === 'SciFiFantasy'
      ? obj.tone
      : 'Everyday';
  const safeStatutes = Array.isArray(obj.statutes)
    ? obj.statutes.slice(0, 6).map((s) => ({
        code: sanitizeText(s?.code, 80, 'Statute'),
        title: sanitizeText(s?.title, 120, 'Legal Rule'),
        summary: sanitizeText(s?.summary, 400, ''),
      }))
    : undefined;
  const safeWitnesses = Array.isArray(obj.witnesses)
    ? obj.witnesses.slice(0, 6).map((w, idx) => ({
        id: sanitizeText(w?.id, 64, `${safeId}-w${idx + 1}`),
        name: sanitizeText(w?.name, 80, 'Witness'),
        role: sanitizeText(w?.role, 80, 'Witness'),
        side: (w?.side === 'plaintiff' || w?.side === 'defense' ? w.side : 'neutral') as
          | 'plaintiff'
          | 'defense'
          | 'neutral',
        publicSummary: sanitizeText(w?.publicSummary, 240, ''),
        directTestimony: sanitizeText(w?.directTestimony, 500, ''),
        crossExamHook: sanitizeText(w?.crossExamHook, 400, ''),
      }))
    : undefined;

  return {
    id: safeId,
    docketNumber: sanitizeText(obj.docketNumber, 24, '26-CU-001'),
    title: sanitizeText(obj.title, 120, 'Custom Trial'),
    category: sanitizeText(obj.category, 48, 'Custom'),
    tone: safeTone,
    difficulty:
      obj.difficulty === 'Complex' || obj.difficulty === 'Wildcard' ? obj.difficulty : 'Standard',
    publicSummary: sanitizeText(obj.publicSummary, 800, ''),
    claimOrCharge: sanitizeText(obj.claimOrCharge, 180, 'Civil Claim'),
    reliefSought: sanitizeText(obj.reliefSought, 180, 'Equitable Relief'),
    statutes: safeStatutes,
    witnesses: safeWitnesses,
    plaintiff: obj.plaintiff,
    defense: obj.defense,
    judge: obj.judge,
    lateDiscovery: obj.lateDiscovery,
    hiddenTruth: sanitizeText(obj.hiddenTruth, 600, ''),
    isCustom: Boolean(obj.isCustom),
    isGenerated: Boolean(obj.isGenerated),
  };
}

function createRoom(initialCase?: CaseFile, trialFormat: TrialFormat = 'STANDARD_3P'): ServerRoom {
  const roomCode = generateRoomCode();
  const caseFile = initialCase || CURATED_CASES[0];
  const room: ServerRoom = {
    roomCode,
    hostToken: crypto.randomBytes(12).toString('hex'),
    trialFormat,
    phase: 'LOBBY',
    stage: 'MOTIONS',
    caseFile,
    seats: {
      plaintiff: { clientId: null, name: '' },
      defense: { clientId: null, name: '' },
      judge: { clientId: null, name: '' },
    },
    briefReady: { plaintiff: false, defense: false, judge: false },
    pretrialMotions: [],
    submittedExhibits: [],
    playedWildcards: [],
    hotSeat: null,
    pendingObjection: null,
    pendingStrike: null,
    pendingSettlement: null,
    lateDiscoveryRevealed: false,
    objections: [],
    courtRecord: [
      {
        id: `rec-init-${Date.now()}`,
        type: 'STAGE',
        message: 'Court Called to Order',
        detail: `${caseFile.title} — Stage: Pre-Trial Hearing & Motions`,
        timestamp: nowStamp(),
      },
    ],
    judgeNotes: '',
    openVerdictChecks: {},
    timer: {
      presetSeconds: 90,
      secondsRemaining: 90,
      running: false,
      updatedAt: Date.now(),
    },
    lastSoundEvent: null,
    verdict: null,
    history: [],
    lastActivity: Date.now(),
  };
  rooms.set(roomCode, room);
  return room;
}

function getRequiredRoles(room: ServerRoom): RoleId[] {
  return room.trialFormat === 'OPEN_VERDICT_2P' ? ['plaintiff', 'defense'] : VALID_ROLES;
}

function canControlCourt(room: ServerRoom, role: RoleId | null, isHost: boolean): boolean {
  if (isHost) return true;
  if (room.trialFormat === 'OPEN_VERDICT_2P') {
    return role === 'plaintiff' || role === 'defense';
  }
  return role === 'judge';
}

function getClientRole(room: ServerRoom, clientId: string): RoleId | null {
  for (const role of VALID_ROLES) {
    if (room.seats[role].clientId === clientId) return role;
  }
  return null;
}

function isClientConnected(roomCode: string, clientId: string | null): boolean {
  if (!clientId) return false;
  for (const conn of clients.values()) {
    if (conn.roomCode === roomCode && conn.clientId === clientId && conn.ws.readyState === WebSocket.OPEN) {
      return true;
    }
  }
  return false;
}

function buildClientView(room: ServerRoom, clientId: string, providedHostToken?: string): ClientRoomView {
  const role = getClientRole(room, clientId);

  const view: ClientRoomView = {
    roomCode: room.roomCode,
    yourRole: role,
    hostToken: '',
    isHost: Boolean(providedHostToken && providedHostToken === room.hostToken),
    trialFormat: room.trialFormat,
    phase: room.phase,
    stage: room.stage,
    seats: {
      plaintiff: {
        occupied: Boolean(room.seats.plaintiff.clientId),
        connected: isClientConnected(room.roomCode, room.seats.plaintiff.clientId),
        name: room.seats.plaintiff.name || 'Plaintiff Seat',
      },
      defense: {
        occupied: Boolean(room.seats.defense.clientId),
        connected: isClientConnected(room.roomCode, room.seats.defense.clientId),
        name: room.seats.defense.name || 'Defense Seat',
      },
      judge: {
        occupied: Boolean(room.seats.judge.clientId),
        connected: isClientConnected(room.roomCode, room.seats.judge.clientId),
        name: room.seats.judge.name || 'Judge Seat',
      },
    },
    briefReady: { ...room.briefReady },
    casePublic: {
      id: room.caseFile.id,
      docketNumber: room.caseFile.docketNumber,
      title: room.caseFile.title,
      category: room.caseFile.category,
      tone: room.caseFile.tone,
      difficulty: room.caseFile.difficulty,
      publicSummary: room.caseFile.publicSummary,
      claimOrCharge: room.caseFile.claimOrCharge,
      reliefSought: room.caseFile.reliefSought,
      plaintiffClientName: room.caseFile.plaintiff.clientName,
      defenseClientName: room.caseFile.defense.clientName,
      legalStandard: room.caseFile.judge.legalStandard,
      plaintiffExhibitCodes: room.caseFile.plaintiff.exhibits.map((e) => e.code),
      defenseExhibitCodes: room.caseFile.defense.exhibits.map((e) => e.code),
      statutes: room.caseFile.statutes,
      witnessesPublic: room.caseFile.witnesses?.map(({ crossExamHook: _omit, ...rest }) => rest),
      lateDiscovery:
        room.lateDiscoveryRevealed || room.phase === 'VERDICT'
          ? room.caseFile.lateDiscovery || {
              code: 'Court Exhibit C-1',
              title: 'Supplemental Court Clerk Addendum',
              summary: 'Late forensic inspection flagged an unresolved timeline gap on both sides.',
              impactNote: 'Dropped before Closing Arguments.',
            }
          : undefined,
    },
    pretrialMotions: room.pretrialMotions,
    submittedExhibits: room.submittedExhibits,
    playedWildcards: room.playedWildcards,
    hotSeat: room.hotSeat,
    pendingObjection: room.pendingObjection,
    pendingStrike: room.pendingStrike,
    pendingSettlement: room.pendingSettlement,
    lateDiscoveryRevealed: room.lateDiscoveryRevealed,
    objections: room.objections,
    courtRecord: room.courtRecord,
    judgeNotes: room.judgeNotes,
    openVerdictChecks: { ...room.openVerdictChecks },
    timer: { ...room.timer },
    lastSoundEvent: room.lastSoundEvent,
    verdict: room.verdict,
    history: room.history,
  };

  // Strict server-side secret isolation: only send private files & cross-exam hooks to matching seat!
  if (role && room.phase !== 'LOBBY' && room.caseFile.witnesses) {
    const hooks: Record<string, string> = {};
    for (const w of room.caseFile.witnesses) {
      if (
        role === 'judge' ||
        (role === 'plaintiff' && (w.side === 'defense' || w.side === 'neutral')) ||
        (role === 'defense' && (w.side === 'plaintiff' || w.side === 'neutral'))
      ) {
        hooks[w.id] = w.crossExamHook;
      }
    }
    view.witnessCrossHooks = hooks;
  }

  if (role === 'plaintiff' && room.phase !== 'LOBBY') {
    view.plaintiffPrivate = room.caseFile.plaintiff;
  } else if (role === 'defense' && room.phase !== 'LOBBY') {
    view.defensePrivate = room.caseFile.defense;
  } else if (role === 'judge' && room.phase !== 'LOBBY') {
    view.judgePrivate = room.caseFile.judge;
  }

  // Unseal all confidential files once verdict is delivered, or during Open Verdict review in 2P mode
  if (
    room.phase === 'VERDICT' ||
    (room.trialFormat === 'OPEN_VERDICT_2P' && room.phase === 'DELIBERATION')
  ) {
    view.unsealedCase = {
      plaintiff: room.caseFile.plaintiff,
      defense: room.caseFile.defense,
      judge: room.caseFile.judge,
      witnesses: room.caseFile.witnesses,
      hiddenTruth: room.caseFile.hiddenTruth,
    };
  }

  return view;
}

const clientHostTokens = new Map<WebSocket, string>();

function broadcastRoom(room: ServerRoom): void {
  room.lastActivity = Date.now();
  for (const conn of clients.values()) {
    if (conn.roomCode === room.roomCode && conn.ws.readyState === WebSocket.OPEN) {
      const hostTok = clientHostTokens.get(conn.ws);
      const payload = buildClientView(room, conn.clientId, hostTok);
      conn.ws.send(JSON.stringify({ type: 'room:state', state: payload }));
    }
  }
}

function sendError(ws: WebSocket, message: string): void {
  if (ws.readyState === WebSocket.OPEN) {
    ws.send(JSON.stringify({ type: 'room:error', message }));
  }
}

function resetRoomForCase(room: ServerRoom, nextCase: CaseFile): void {
  room.caseFile = nextCase;
  room.stage = 'MOTIONS';
  room.briefReady = { plaintiff: false, defense: false, judge: false };
  room.pretrialMotions = [];
  room.submittedExhibits = [];
  room.playedWildcards = [];
  room.hotSeat = null;
  room.pendingObjection = null;
  room.pendingStrike = null;
  room.pendingSettlement = null;
  room.lateDiscoveryRevealed = false;
  room.objections = [];
  room.judgeNotes = '';
  room.openVerdictChecks = {};
  room.lastSoundEvent = null;
  room.verdict = null;
  room.timer = {
    presetSeconds: 90,
    secondsRemaining: 90,
    running: false,
    updatedAt: Date.now(),
  };
  room.courtRecord = [
    {
      id: `rec-init-${Date.now()}`,
      type: 'STAGE',
      message: 'Court Called to Order',
      detail: `${nextCase.title} — Stage: Pre-Trial Hearing & Motions`,
      timestamp: nowStamp(),
    },
  ];
}

// 1-second authoritative room timer loop + stale room garbage collection
setInterval(() => {
  const now = Date.now();
  for (const [code, room] of rooms.entries()) {
    if (now - room.lastActivity > 6 * 60 * 60 * 1000) {
      rooms.delete(code);
      continue;
    }

    if (room.phase === 'TRIAL' && room.timer.running && room.timer.secondsRemaining > 0) {
      room.timer.secondsRemaining -= 1;
      room.timer.updatedAt = now;
      if (room.timer.secondsRemaining <= 0) {
        room.timer.secondsRemaining = 0;
        room.timer.running = false;
      }
      broadcastRoom(room);
    }
  }
}, 1000);

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '1mb' }));

  app.post('/api/rooms', (req, res) => {
    const initialCase = sanitizeCaseFile(req.body?.caseFile) || CURATED_CASES[0];
    const trialFormat: TrialFormat =
      req.body?.trialFormat === 'OPEN_VERDICT_2P' ? 'OPEN_VERDICT_2P' : 'STANDARD_3P';
    const room = createRoom(initialCase, trialFormat);
    res.json({ roomCode: room.roomCode, hostToken: room.hostToken });
  });

  app.get('/api/rooms/:code/exists', (req, res) => {
    const code = sanitizeText(req.params.code, 8).toUpperCase();
    const room = rooms.get(code);
    if (!room) {
      res.status(404).json({ exists: false });
      return;
    }
    res.json({
      exists: true,
      roomCode: room.roomCode,
      phase: room.phase,
      caseTitle: room.caseFile.title,
    });
  });

  const server = http.createServer(app);
  const wss = new WebSocketServer({ server, path: '/ws' });

  wss.on('connection', (ws) => {
    clients.set(ws, { ws, clientId: '', roomCode: null });

    ws.on('message', (rawMsg) => {
      let msg: Record<string, unknown>;
      try {
        msg = JSON.parse(rawMsg.toString());
      } catch {
        sendError(ws, 'Invalid message format.');
        return;
      }

      const conn = clients.get(ws);
      if (!conn) return;
      const type = typeof msg.type === 'string' ? msg.type : '';

      if (type === 'room:join') {
        const roomCode = sanitizeText(msg.roomCode, 8).toUpperCase();
        const clientId = sanitizeText(msg.clientId, 64);
        const hostToken = sanitizeText(msg.hostToken, 64);
        if (!roomCode || !clientId) {
          sendError(ws, 'Room code and client ID are required.');
          return;
        }
        const room = rooms.get(roomCode);
        if (!room) {
          sendError(ws, `Room ${roomCode} was not found.`);
          return;
        }
        conn.clientId = clientId;
        conn.roomCode = roomCode;
        if (hostToken) {
          clientHostTokens.set(ws, hostToken);
        }

        // Send immediate state snapshot
        const payload = buildClientView(room, clientId, clientHostTokens.get(ws));
        ws.send(JSON.stringify({ type: 'room:state', state: payload }));
        broadcastRoom(room);
        return;
      }

      if (!conn.roomCode || !conn.clientId) {
        sendError(ws, 'Join a room first.');
        return;
      }
      const room = rooms.get(conn.roomCode);
      if (!room) {
        sendError(ws, 'Room no longer exists.');
        return;
      }

      const role = getClientRole(room, conn.clientId);
      const isHost = clientHostTokens.get(ws) === room.hostToken;

      switch (type) {
        case 'seat:claim': {
          const targetRole = msg.role as RoleId;
          const playerName = sanitizeText(msg.name, 24);
          if (!VALID_ROLES.includes(targetRole)) {
            sendError(ws, 'Invalid courtroom seat.');
            return;
          }
          if (room.trialFormat === 'OPEN_VERDICT_2P' && targetRole === 'judge') {
            sendError(ws, '2-Player Open Verdict mode uses Plaintiff and Defense seats only.');
            return;
          }
          const existingOwner = room.seats[targetRole].clientId;
          if (
            existingOwner &&
            existingOwner !== conn.clientId &&
            isClientConnected(room.roomCode, existingOwner)
          ) {
            sendError(ws, 'That seat is already claimed by another connected player.');
            return;
          }
          // Release any previous seat held by this client
          for (const r of VALID_ROLES) {
            if (room.seats[r].clientId === conn.clientId && r !== targetRole) {
              room.seats[r] = { clientId: null, name: '' };
              room.briefReady[r] = false;
            }
          }
          const defaultName =
            targetRole === 'plaintiff'
              ? 'Plaintiff'
              : targetRole === 'defense'
                ? 'Defense'
                : 'Judge';
          room.seats[targetRole] = {
            clientId: conn.clientId,
            name: playerName || room.seats[targetRole].name || defaultName,
          };
          broadcastRoom(room);
          break;
        }

        case 'seat:rename': {
          if (!role) return;
          const nextName = sanitizeText(msg.name, 24);
          if (nextName) {
            room.seats[role].name = nextName;
            broadcastRoom(room);
          }
          break;
        }

        case 'room:set_format': {
          if (!canControlCourt(room, role, isHost)) {
            sendError(ws, 'Only the Room Host or presiding player can switch trial format.');
            return;
          }
          if (room.phase !== 'LOBBY') return;
          const nextFormat: TrialFormat =
            msg.trialFormat === 'OPEN_VERDICT_2P' ? 'OPEN_VERDICT_2P' : 'STANDARD_3P';
          if (room.trialFormat === nextFormat) return;
          room.trialFormat = nextFormat;
          if (nextFormat === 'OPEN_VERDICT_2P') {
            room.seats.judge = { clientId: null, name: '' };
            room.briefReady.judge = false;
          }
          broadcastRoom(room);
          break;
        }

        case 'room:select_case': {
          if (!canControlCourt(room, role, isHost)) {
            sendError(ws, 'Only the Room Host or presiding player can change the case.');
            return;
          }
          if (room.phase !== 'LOBBY') return;
          const nextCase = sanitizeCaseFile(msg.caseFile);
          if (!nextCase) {
            sendError(ws, 'Invalid case selection.');
            return;
          }
          resetRoomForCase(room, nextCase);
          broadcastRoom(room);
          break;
        }

        case 'room:start_trial': {
          if (!canControlCourt(room, role, isHost)) {
            sendError(ws, 'Only the Room Host or seated counsel can start the trial.');
            return;
          }
          const requiredRoles = getRequiredRoles(room);
          const allSeated = requiredRoles.every((r) => Boolean(room.seats[r].clientId));
          if (!allSeated) {
            sendError(
              ws,
              room.trialFormat === 'OPEN_VERDICT_2P'
                ? 'Both Plaintiff and Defense seats must be claimed first.'
                : 'All 3 seats (Plaintiff, Defense, and Judge) must be claimed first.'
            );
            return;
          }
          resetRoomForCase(room, room.caseFile);
          room.phase = 'BRIEFING';
          broadcastRoom(room);
          break;
        }

        case 'brief:ready': {
          if (!role || room.phase !== 'BRIEFING') return;
          room.briefReady[role] = true;
          const requiredRoles = getRequiredRoles(room);
          if (requiredRoles.every((r) => room.briefReady[r])) {
            room.phase = 'TRIAL';
          }
          broadcastRoom(room);
          break;
        }

        case 'brief:force_open_court': {
          if (!canControlCourt(room, role, isHost)) return;
          if (room.phase !== 'BRIEFING') return;
          room.phase = 'TRIAL';
          broadcastRoom(room);
          break;
        }

        case 'trial:stage': {
          if (!canControlCourt(room, role, isHost)) return;
          const nextStage = msg.stage as TrialStage;
          if (!VALID_STAGES.includes(nextStage) || room.stage === nextStage) return;
          room.stage = nextStage;
          room.timer.running = false;
          room.timer.secondsRemaining = room.timer.presetSeconds;
          const label =
            nextStage === 'MOTIONS'
              ? 'Pre-Trial Hearing & Motions'
              : nextStage === 'OPENING'
                ? 'Opening Statements'
                : nextStage === 'EVIDENCE'
                  ? 'Evidence & Rebuttal'
                  : 'Closing Arguments';
          room.courtRecord.unshift({
            id: `rec-stg-${Date.now()}`,
            type: 'STAGE',
            message: `Stage Advanced: ${label}`,
            timestamp: nowStamp(),
          });

          if (nextStage === 'CLOSING' && !room.lateDiscoveryRevealed) {
            room.lateDiscoveryRevealed = true;
            const discoveryTitle =
              room.caseFile.lateDiscovery?.title || 'Supplemental Court Clerk Addendum';
            room.courtRecord.unshift({
              id: `rec-disc-${Date.now()}`,
              type: 'DISCOVERY',
              message: `Late Discovery Unsealed: ${discoveryTitle}`,
              detail: 'Court Exhibit C-1 added face-up before Closing Arguments',
              timestamp: nowStamp(),
            });
            room.lastSoundEvent = {
              id: `snd-disc-${Date.now()}`,
              cue: 'DRAMATIC_STING',
              triggeredAt: Date.now(),
            };
          }
          broadcastRoom(room);
          break;
        }

        case 'trial:reveal_late_discovery': {
          if (!canControlCourt(room, role, isHost)) return;
          if (room.phase !== 'TRIAL' || room.lateDiscoveryRevealed) return;
          room.lateDiscoveryRevealed = true;
          const discoveryTitle =
            room.caseFile.lateDiscovery?.title || 'Supplemental Court Clerk Addendum';
          room.courtRecord.unshift({
            id: `rec-disc-${Date.now()}`,
            type: 'DISCOVERY',
            message: `Late Discovery Unsealed: ${discoveryTitle}`,
            detail: 'Court Exhibit C-1 entered into the record',
            timestamp: nowStamp(),
          });
          room.lastSoundEvent = {
            id: `snd-disc-${Date.now()}`,
            cue: 'DRAMATIC_STING',
            triggeredAt: Date.now(),
          };
          broadcastRoom(room);
          break;
        }

        case 'trial:motion_file': {
          if (role !== 'plaintiff' && role !== 'defense') return;
          if (room.phase !== 'TRIAL' || room.stage !== 'MOTIONS') return;
          if (room.pretrialMotions.some((m) => m.filedBy === role)) return;
          const kind = msg.kind as MotionKind;
          if (!VALID_MOTION_KINDS.includes(kind)) return;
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
          const argument = sanitizeText(msg.argument, 180, defaultArg) || defaultArg;
          const timestamp = nowStamp();
          room.pretrialMotions.push({
            id: `mot-${Date.now()}-${role}`,
            filedBy: role,
            kind,
            title,
            argument,
            status: 'PENDING',
            timestamp,
          });
          room.courtRecord.unshift({
            id: `rec-mot-${Date.now()}`,
            type: 'MOTION',
            message: `${room.seats[role].name} filed ${title}`,
            detail: argument,
            timestamp,
          });
          broadcastRoom(room);
          break;
        }

        case 'trial:motion_rule': {
          if (room.phase !== 'TRIAL') return;
          const motionId = sanitizeText(msg.motionId, 64);
          const motion = room.pretrialMotions.find((m) => m.id === motionId);
          if (!motion || motion.status !== 'PENDING') return;
          if (room.trialFormat === 'STANDARD_3P') {
            if (role !== 'judge' && !isHost) return;
          } else {
            if (role !== 'plaintiff' && role !== 'defense' && !isHost) return;
          }
          const decision = msg.decision === 'GRANTED' ? 'GRANTED' : 'DENIED';
          motion.status = decision;
          if (decision === 'GRANTED' && motion.kind === 'EXPEDITED_CLOCK') {
            room.timer.secondsRemaining += 30;
          }
          room.courtRecord.unshift({
            id: `rec-mot-rule-${Date.now()}`,
            type: 'MOTION',
            message: `${motion.title} (${room.seats[motion.filedBy].name}) — ${decision}`,
            detail:
              room.trialFormat === 'OPEN_VERDICT_2P'
                ? 'Stipulated between counsels'
                : `Ruled by Judge ${room.seats.judge.name}`,
            timestamp: nowStamp(),
          });
          broadcastRoom(room);
          break;
        }

        case 'trial:timer': {
          if (!canControlCourt(room, role, isHost)) return;
          const action = sanitizeText(msg.action, 16);
          if (action === 'start') {
            if (room.timer.secondsRemaining > 0) room.timer.running = true;
          } else if (action === 'pause') {
            room.timer.running = false;
          } else if (action === 'reset') {
            room.timer.running = false;
            room.timer.secondsRemaining = room.timer.presetSeconds;
          } else if (action === 'preset') {
            const secs = Number(msg.seconds);
            if ([60, 90, 120].includes(secs)) {
              room.timer.presetSeconds = secs;
              room.timer.secondsRemaining = secs;
              room.timer.running = false;
            }
          }
          room.timer.updatedAt = Date.now();
          broadcastRoom(room);
          break;
        }

        case 'trial:present_exhibit': {
          if (role !== 'plaintiff' && role !== 'defense') return;
          if (room.phase !== 'TRIAL') return;
          const exhibitId = sanitizeText(msg.exhibitId, 64);
          const pool =
            role === 'plaintiff' ? room.caseFile.plaintiff.exhibits : room.caseFile.defense.exhibits;
          const exhibit = pool.find((e) => e.id === exhibitId);
          if (!exhibit) return;
          // Idempotency guard
          if (room.submittedExhibits.some((s) => s.exhibit.id === exhibit.id)) return;
          const timestamp = nowStamp();
          room.submittedExhibits.push({
            exhibit,
            side: role,
            stage: room.stage,
            timestamp,
          });
          room.courtRecord.unshift({
            id: `rec-ex-${Date.now()}-${exhibit.id}`,
            type: 'EXHIBIT',
            message: `${room.seats[role].name} admitted ${exhibit.code}`,
            detail: exhibit.title,
            timestamp,
          });
          broadcastRoom(room);
          break;
        }

        case 'trial:play_wildcard': {
          if (role !== 'plaintiff' && role !== 'defense') return;
          if (room.phase !== 'TRIAL') return;
          const wildcard =
            role === 'plaintiff' ? room.caseFile.plaintiff.wildcard : room.caseFile.defense.wildcard;
          if (room.playedWildcards.some((w) => w.side === role)) return;
          const timestamp = nowStamp();
          room.playedWildcards.push({
            wildcard,
            side: role,
            stage: room.stage,
            timestamp,
          });
          if (wildcard.bonusSeconds) {
            room.timer.secondsRemaining += wildcard.bonusSeconds;
          }
          if (wildcard.summonHotSeat) {
            const targetSide = role === 'plaintiff' ? 'defense' : 'plaintiff';
            room.hotSeat = {
              active: true,
              calledBy: role,
              witnessSide: targetSide,
              questionNumber: 1,
              maxQuestions: 2,
              promptNote: `${wildcard.title}: Answer directly from your confidential facts.`,
            };
          }
          room.courtRecord.unshift({
            id: `rec-wc-${Date.now()}-${role}`,
            type: 'WILDCARD',
            message: `${room.seats[role].name} played Wildcard: ${wildcard.title}`,
            detail: wildcard.effectText,
            timestamp,
          });
          broadcastRoom(room);
          break;
        }

        case 'trial:hot_seat_start': {
          if (!role || room.phase !== 'TRIAL') return;
          const requestedWitnessId = sanitizeText(msg.witnessId, 64);
          const matchedWitness = requestedWitnessId
            ? room.caseFile.witnesses?.find((w) => w.id === requestedWitnessId)
            : undefined;
          const witnessSide = matchedWitness
            ? matchedWitness.side
            : msg.witnessSide === 'plaintiff'
              ? 'plaintiff'
              : 'defense';
          const defaultPrompt = matchedWitness
            ? `Examine ${matchedWitness.name} (${matchedWitness.role}) on their sworn statement.`
            : 'Rapid 2-question cross-examination on the stand.';
          const promptNote = sanitizeText(msg.promptNote, 180, defaultPrompt) || defaultPrompt;

          room.hotSeat = {
            active: true,
            calledBy: role,
            witnessSide,
            witnessId: matchedWitness?.id,
            witnessName: matchedWitness?.name,
            witnessRole: matchedWitness?.role,
            witnessTestimony: matchedWitness?.directTestimony,
            questionNumber: 1,
            maxQuestions: 2,
            promptNote,
          };
          const targetLabel = matchedWitness
            ? `Witness ${matchedWitness.name} (${matchedWitness.role})`
            : witnessSide === 'plaintiff'
              ? room.seats.plaintiff.name
              : room.seats.defense.name;
          room.courtRecord.unshift({
            id: `rec-hs-${Date.now()}`,
            type: 'HOT_SEAT',
            message: `${room.seats[role].name} called ${targetLabel} to the Stand`,
            detail: promptNote,
            timestamp: nowStamp(),
          });
          broadcastRoom(room);
          break;
        }

        case 'trial:hot_seat_next': {
          if (!room.hotSeat) return;
          if (room.hotSeat.questionNumber < room.hotSeat.maxQuestions) {
            room.hotSeat = {
              ...room.hotSeat,
              questionNumber: room.hotSeat.questionNumber + 1,
            };
          } else {
            room.hotSeat = null;
          }
          broadcastRoom(room);
          break;
        }

        case 'trial:hot_seat_end': {
          room.hotSeat = null;
          broadcastRoom(room);
          break;
        }

        case 'trial:objection_raise': {
          if (role !== 'plaintiff' && role !== 'defense') return;
          if (room.phase !== 'TRIAL' || room.pendingObjection) return;
          const grounds = msg.grounds as ObjectionGrounds;
          if (!VALID_GROUNDS.includes(grounds)) return;
          if (room.trialFormat === 'OPEN_VERDICT_2P') {
            const timestamp = nowStamp();
            room.objections.push({
              id: `obj-${Date.now()}`,
              raisedBy: role,
              grounds,
              ruling: 'OVERRULED',
              stage: room.stage,
              timestamp,
            });
            room.courtRecord.unshift({
              id: `rec-obj-${Date.now()}`,
              type: 'OBJECTION',
              message: `Objection (${grounds}) noted on the record by ${room.seats[role].name}`,
              detail: '2-Player Open Verdict — logged for final review',
              timestamp,
            });
            broadcastRoom(room);
            break;
          }
          room.timer.running = false;
          room.pendingObjection = {
            id: `pobj-${Date.now()}`,
            raisedBy: role,
            grounds,
            stage: room.stage,
          };
          broadcastRoom(room);
          break;
        }

        case 'trial:objection_rule': {
          if (role !== 'judge') {
            sendError(ws, 'Only the Judge can rule on objections.');
            return;
          }
          if (!room.pendingObjection) return;
          const ruling = msg.ruling === 'SUSTAINED' ? 'SUSTAINED' : 'OVERRULED';
          const pending = room.pendingObjection;
          const timestamp = nowStamp();
          room.objections.push({
            id: `obj-${Date.now()}`,
            raisedBy: pending.raisedBy,
            grounds: pending.grounds,
            ruling,
            stage: pending.stage,
            timestamp,
          });
          room.courtRecord.unshift({
            id: `rec-obj-${Date.now()}`,
            type: 'OBJECTION',
            message: `Objection (${pending.grounds}) by ${room.seats[pending.raisedBy].name} — ${ruling}`,
            detail: `Ruled by Judge ${room.seats.judge.name}`,
            timestamp,
          });
          const strikeExhibitId = sanitizeText(msg.strikeExhibitId, 64);
          if (ruling === 'SUSTAINED' && strikeExhibitId) {
            const target = room.submittedExhibits.find((s) => s.exhibit.id === strikeExhibitId);
            if (target && !target.struck) {
              target.struck = true;
              target.struckReason = `Sustained Objection (${pending.grounds})`;
              room.courtRecord.unshift({
                id: `rec-str-${Date.now()}`,
                type: 'STRIKE',
                message: `${target.exhibit.code} Struck from the Record`,
                detail: target.struckReason,
                timestamp,
              });
            }
          }
          room.pendingObjection = null;
          broadcastRoom(room);
          break;
        }

        case 'trial:exhibit_strike_toggle': {
          if (room.phase !== 'TRIAL') return;
          const exhibitId = sanitizeText(msg.exhibitId, 64);
          const target = room.submittedExhibits.find((s) => s.exhibit.id === exhibitId);
          if (!target) return;

          if (room.trialFormat === 'STANDARD_3P') {
            if (role !== 'judge' && !isHost) return;
            target.struck = !target.struck;
            target.struckReason = target.struck
              ? sanitizeText(msg.reason, 120, 'Ordered Struck by the Bench')
              : undefined;
            room.courtRecord.unshift({
              id: `rec-str-${Date.now()}`,
              type: 'STRIKE',
              message: target.struck
                ? `${target.exhibit.code} Struck from the Record`
                : `${target.exhibit.code} Reinstated to the Record`,
              detail: target.struckReason || `Ordered by Judge ${room.seats.judge.name}`,
              timestamp: nowStamp(),
            });
            broadcastRoom(room);
            break;
          }

          // 2-Player Open Verdict Mode: propose strike for opposing counsel confirmation
          if (role !== 'plaintiff' && role !== 'defense') return;
          if (target.struck || room.pendingStrike) return;
          room.pendingStrike = {
            id: `pstr-${Date.now()}`,
            exhibitId,
            proposedBy: role,
            reason: sanitizeText(msg.reason, 120, 'Proposed Strike from the Record'),
          };
          broadcastRoom(room);
          break;
        }

        case 'trial:strike_respond': {
          if (room.phase !== 'TRIAL' || !room.pendingStrike) return;
          if (role !== 'plaintiff' && role !== 'defense' && !isHost) return;
          if (role === room.pendingStrike.proposedBy && !isHost) {
            sendError(ws, 'Waiting for opposing counsel to confirm or decline.');
            return;
          }
          const agree = msg.decision === 'AGREE';
          const target = room.submittedExhibits.find(
            (s) => s.exhibit.id === room.pendingStrike?.exhibitId
          );
          if (agree && target) {
            target.struck = true;
            target.struckReason = room.pendingStrike.reason;
            room.courtRecord.unshift({
              id: `rec-str-${Date.now()}`,
              type: 'STRIKE',
              message: `${target.exhibit.code} Struck from the Record by Agreement`,
              detail: room.pendingStrike.reason,
              timestamp: nowStamp(),
            });
          } else if (target) {
            room.courtRecord.unshift({
              id: `rec-str-dec-${Date.now()}`,
              type: 'STRIKE',
              message: `Strike Request on ${target.exhibit.code} Declined`,
              detail: 'Exhibit remains on the record for Open Verdict review',
              timestamp: nowStamp(),
            });
          }
          room.pendingStrike = null;
          broadcastRoom(room);
          break;
        }

        case 'trial:settlement_offer': {
          if (role !== 'plaintiff' && role !== 'defense') return;
          if (room.phase !== 'TRIAL' || room.pendingSettlement || room.stage === 'CLOSING') return;
          const terms = sanitizeText(msg.terms, 180);
          if (!terms) {
            sendError(ws, 'Enter settlement terms before sending the offer.');
            return;
          }
          room.timer.running = false;
          room.pendingSettlement = {
            id: `settle-${Date.now()}`,
            offeredBy: role,
            terms,
            stage: room.stage,
          };
          room.courtRecord.unshift({
            id: `rec-set-${Date.now()}`,
            type: 'SETTLEMENT',
            message: `${room.seats[role].name} proposed a Settlement`,
            detail: terms,
            timestamp: nowStamp(),
          });
          broadcastRoom(room);
          break;
        }

        case 'trial:settlement_respond': {
          if (room.phase !== 'TRIAL' || !room.pendingSettlement) return;
          if (role !== 'plaintiff' && role !== 'defense') return;
          if (role === room.pendingSettlement.offeredBy) {
            sendError(ws, 'Opposing counsel must accept or decline the settlement offer.');
            return;
          }
          const offer = room.pendingSettlement;
          const accepted = msg.decision === 'ACCEPT';
          if (accepted) {
            const summary = `Settled Out of Court: ${offer.terms}`;
            room.verdict = {
              winner: 'tie',
              settled: true,
              rulingSummary: summary,
              opinion: `${room.seats[offer.offeredBy].name} proposed and ${room.seats[role].name} accepted an out-of-court settlement during ${offer.stage}.`,
              criteriaEvaluations: [],
            };
            room.history.unshift({
              id: `hist-${Date.now()}`,
              caseTitle: room.caseFile.title,
              docketNumber: room.caseFile.docketNumber,
              winner: 'tie',
              settled: true,
              winnerName: 'Settled Out of Court',
              judgeName:
                room.trialFormat === 'OPEN_VERDICT_2P'
                  ? 'Open Verdict (2P)'
                  : room.seats.judge.name,
              rulingSummary: summary,
            });
            room.courtRecord.unshift({
              id: `rec-set-acc-${Date.now()}`,
              type: 'SETTLEMENT',
              message: `Settlement Accepted by ${room.seats[role].name}`,
              detail: offer.terms,
              timestamp: nowStamp(),
            });
            room.pendingSettlement = null;
            room.pendingObjection = null;
            room.pendingStrike = null;
            room.hotSeat = null;
            room.phase = 'VERDICT';
          } else {
            room.courtRecord.unshift({
              id: `rec-set-rej-${Date.now()}`,
              type: 'SETTLEMENT',
              message: `Settlement Offer Rejected by ${room.seats[role].name}`,
              detail: offer.terms,
              timestamp: nowStamp(),
            });
            room.pendingSettlement = null;
          }
          broadcastRoom(room);
          break;
        }

        case 'trial:judge_notes': {
          if (role !== 'judge') return;
          room.judgeNotes = sanitizeText(msg.notes, 800, '');
          broadcastRoom(room);
          break;
        }

        case 'trial:sound_cue': {
          if (!canControlCourt(room, role, isHost)) return;
          const cue = msg.cue as SoundCueId;
          if (!VALID_SOUND_CUES.includes(cue)) return;
          room.lastSoundEvent = {
            id: `snd-${Date.now()}-${crypto.randomInt(100, 999)}`,
            cue,
            triggeredAt: Date.now(),
          };
          broadcastRoom(room);
          break;
        }

        case 'trial:to_deliberation': {
          if (!canControlCourt(room, role, isHost)) return;
          room.timer.running = false;
          room.hotSeat = null;
          room.pendingObjection = null;
          room.phase = 'DELIBERATION';
          broadcastRoom(room);
          break;
        }

        case 'trial:open_verdict_toggle': {
          if (room.trialFormat !== 'OPEN_VERDICT_2P' || room.phase !== 'DELIBERATION') return;
          if (role !== 'plaintiff' && role !== 'defense' && !isHost) return;
          const criterionId = sanitizeText(msg.criterionId, 64);
          if (!criterionId) return;
          room.openVerdictChecks[criterionId] = !room.openVerdictChecks[criterionId];
          broadcastRoom(room);
          break;
        }

        case 'trial:deliver_verdict': {
          if (room.trialFormat === 'OPEN_VERDICT_2P') {
            if (role !== 'plaintiff' && role !== 'defense' && !isHost) {
              sendError(ws, 'Only seated players can record the Open Verdict.');
              return;
            }
          } else if (role !== 'judge') {
            sendError(ws, 'Only the Judge can deliver the verdict.');
            return;
          }
          if (room.phase !== 'DELIBERATION') return;
          const winner: 'plaintiff' | 'defense' | 'tie' =
            msg.winner === 'defense'
              ? 'defense'
              : msg.winner === 'tie'
                ? 'tie'
                : 'plaintiff';
          const rulingSummary = sanitizeText(
            msg.rulingSummary,
            200,
            winner === 'plaintiff'
              ? 'Judgment for Plaintiff'
              : winner === 'defense'
                ? 'Judgment for Defense'
                : 'Split Settlement / Draw'
          );
          const defaultWinnerLabel =
            winner === 'tie' ? 'a Split Settlement' : room.seats[winner].name;
          const opinion = sanitizeText(
            msg.opinion,
            800,
            room.trialFormat === 'OPEN_VERDICT_2P'
              ? `After unsealing the Hidden Truth and reviewing all 3 legal questions together, both counsels agreed on ${defaultWinnerLabel}.`
              : `After weighing all oral arguments and exhibits, the Bench rules for ${defaultWinnerLabel}.`
          );
          const rawEvals = Array.isArray(msg.criteriaEvaluations) ? msg.criteriaEvaluations : [];
          const criteriaEvaluations: CriterionEvaluation[] = room.caseFile.judge.criteria.map((c) => {
            if (room.trialFormat === 'OPEN_VERDICT_2P' && rawEvals.length === 0) {
              return {
                criterionId: c.id,
                status: room.openVerdictChecks[c.id] ? 'MET' : 'NOT_MET',
              };
            }
            const found = rawEvals.find(
              (item: unknown) =>
                item && typeof item === 'object' && (item as CriterionEvaluation).criterionId === c.id
            ) as CriterionEvaluation | undefined;
            const status =
              found?.status === 'MET' || found?.status === 'NOT_MET' ? found.status : 'PARTIAL';
            return { criterionId: c.id, status };
          });

          room.verdict = {
            winner,
            rulingSummary,
            opinion,
            criteriaEvaluations,
          };
          room.history.unshift({
            id: `hist-${Date.now()}`,
            caseTitle: room.caseFile.title,
            docketNumber: room.caseFile.docketNumber,
            winner,
            winnerName: winner === 'tie' ? 'Split Settlement' : room.seats[winner].name,
            judgeName:
              room.trialFormat === 'OPEN_VERDICT_2P' ? 'Open Verdict (2P)' : room.seats.judge.name,
            rulingSummary,
          });
          room.phase = 'VERDICT';
          broadcastRoom(room);
          break;
        }

        case 'room:next_round': {
          if (!canControlCourt(room, role, isHost)) return;
          const rotate = Boolean(msg.rotate);
          if (rotate) {
            if (room.trialFormat === 'OPEN_VERDICT_2P') {
              const oldP = room.seats.plaintiff;
              const oldD = room.seats.defense;
              room.seats = {
                plaintiff: oldD,
                defense: oldP,
                judge: { clientId: null, name: '' },
              };
            } else {
              const oldP = room.seats.plaintiff;
              const oldD = room.seats.defense;
              const oldJ = room.seats.judge;
              room.seats = {
                plaintiff: oldJ,
                defense: oldP,
                judge: oldD,
              };
            }
          }
          const customNext = sanitizeCaseFile(msg.caseFile);
          let nextCase = customNext;
          if (!nextCase) {
            const idx = CURATED_CASES.findIndex((c) => c.id === room.caseFile.id);
            nextCase = CURATED_CASES[(idx + 1) % CURATED_CASES.length] || CURATED_CASES[0];
          }
          resetRoomForCase(room, nextCase);
          room.phase = msg.goToLobby ? 'LOBBY' : 'BRIEFING';
          broadcastRoom(room);
          break;
        }
      }
    });

    ws.on('close', () => {
      const conn = clients.get(ws);
      const roomCode = conn?.roomCode;
      clients.delete(ws);
      clientHostTokens.delete(ws);
      if (roomCode) {
        const room = rooms.get(roomCode);
        if (room) broadcastRoom(room);
      }
    });
  });

  if (process.env.NODE_ENV === 'production') {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  } else {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  }

  const port = Number(process.env.PORT || 3000);
  server.listen(port, '0.0.0.0', () => {
    console.log(`Bench & Bar server running on http://0.0.0.0:${port}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
