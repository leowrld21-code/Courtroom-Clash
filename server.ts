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
  ObjectionGrounds,
  ObjectionRecord,
  PendingObjection,
  PlayedWildcard,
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
const VALID_STAGES: TrialStage[] = ['OPENING', 'EVIDENCE', 'CLOSING'];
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
  submittedExhibits: SubmittedExhibit[];
  playedWildcards: PlayedWildcard[];
  hotSeat: HotSeatSession | null;
  pendingObjection: PendingObjection | null;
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
  return {
    id: safeId,
    docketNumber: sanitizeText(obj.docketNumber, 24, '26-CU-001'),
    title: sanitizeText(obj.title, 120, 'Custom Trial'),
    category: sanitizeText(obj.category, 48, 'Custom'),
    tone: obj.tone === 'Drama' || obj.tone === 'SciFiFantasy' ? obj.tone : 'Everyday',
    difficulty:
      obj.difficulty === 'Complex' || obj.difficulty === 'Wildcard' ? obj.difficulty : 'Standard',
    publicSummary: sanitizeText(obj.publicSummary, 800, ''),
    claimOrCharge: sanitizeText(obj.claimOrCharge, 180, 'Civil Claim'),
    reliefSought: sanitizeText(obj.reliefSought, 180, 'Equitable Relief'),
    plaintiff: obj.plaintiff,
    defense: obj.defense,
    judge: obj.judge,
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
    stage: 'OPENING',
    caseFile,
    seats: {
      plaintiff: { clientId: null, name: '' },
      defense: { clientId: null, name: '' },
      judge: { clientId: null, name: '' },
    },
    briefReady: { plaintiff: false, defense: false, judge: false },
    submittedExhibits: [],
    playedWildcards: [],
    hotSeat: null,
    pendingObjection: null,
    objections: [],
    courtRecord: [
      {
        id: `rec-init-${Date.now()}`,
        type: 'STAGE',
        message: 'Court Called to Order',
        detail: `${caseFile.title} — Stage: Opening Statements`,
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
    },
    submittedExhibits: room.submittedExhibits,
    playedWildcards: room.playedWildcards,
    hotSeat: room.hotSeat,
    pendingObjection: room.pendingObjection,
    objections: room.objections,
    courtRecord: room.courtRecord,
    judgeNotes: room.judgeNotes,
    openVerdictChecks: { ...room.openVerdictChecks },
    timer: { ...room.timer },
    lastSoundEvent: room.lastSoundEvent,
    verdict: room.verdict,
    history: room.history,
  };

  // Strict server-side secret isolation: only send private files to the matching seat!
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
  room.stage = 'OPENING';
  room.briefReady = { plaintiff: false, defense: false, judge: false };
  room.submittedExhibits = [];
  room.playedWildcards = [];
  room.hotSeat = null;
  room.pendingObjection = null;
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
      detail: `${nextCase.title} — Stage: Opening Statements`,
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
            nextStage === 'OPENING'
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
          const witnessSide = msg.witnessSide === 'plaintiff' ? 'plaintiff' : 'defense';
          const promptNote = sanitizeText(
            msg.promptNote,
            180,
            'Rapid 2-question cross-examination on the stand.'
          );
          room.hotSeat = {
            active: true,
            calledBy: role,
            witnessSide,
            questionNumber: 1,
            maxQuestions: 2,
            promptNote,
          };
          room.courtRecord.unshift({
            id: `rec-hs-${Date.now()}`,
            type: 'HOT_SEAT',
            message: `${room.seats[role].name} summoned ${
              witnessSide === 'plaintiff' ? room.seats.plaintiff.name : room.seats.defense.name
            } to the Hot Seat`,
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
          room.pendingObjection = null;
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
