import express from 'express';
import http from 'http';
import path from 'path';
import crypto from 'crypto';
import { fileURLToPath } from 'url';
import { WebSocketServer, WebSocket } from 'ws';
import { CURATED_CASES } from './src/data/cases.ts';
import type { CaseFile, TrialFormat } from './src/types/game.ts';
import {
  applyRoomMessage,
  buildClientView,
  createRoomState,
  generateRandomCode,
  sanitizeCaseFile,
  sanitizeText,
  tickRoomTimer,
  type RoomState,
} from './src/shared/roomEngine.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

interface ConnectedClient {
  ws: WebSocket;
  clientId: string;
  roomCode: string | null;
}

const rooms = new Map<string, RoomState>();
const clients = new Map<WebSocket, ConnectedClient>();
const clientHostTokens = new Map<WebSocket, string>();

function generateUniqueRoomCode(): string {
  for (let i = 0; i < 20; i++) {
    const candidate = generateRandomCode();
    if (!rooms.has(candidate)) return candidate;
  }
  return generateRandomCode();
}

function createRoom(initialCase?: CaseFile, trialFormat: TrialFormat = 'STANDARD_3P'): RoomState {
  const roomCode = generateUniqueRoomCode();
  const hostToken = crypto.randomBytes(12).toString('hex');
  const room = createRoomState(roomCode, hostToken, initialCase, trialFormat);
  rooms.set(roomCode, room);
  return room;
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

function broadcastRoom(room: RoomState): void {
  room.lastActivity = Date.now();
  for (const conn of clients.values()) {
    if (conn.roomCode === room.roomCode && conn.ws.readyState === WebSocket.OPEN) {
      const hostTok = clientHostTokens.get(conn.ws);
      const payload = buildClientView(room, conn.clientId, hostTok, isClientConnected);
      conn.ws.send(JSON.stringify({ type: 'room:state', state: payload }));
    }
  }
}

function sendError(ws: WebSocket, message: string): void {
  if (ws.readyState === WebSocket.OPEN) {
    ws.send(JSON.stringify({ type: 'room:error', message }));
  }
}

setInterval(() => {
  const now = Date.now();
  for (const [code, room] of rooms.entries()) {
    if (now - room.lastActivity > 6 * 60 * 60 * 1000) {
      rooms.delete(code);
      continue;
    }

    if (tickRoomTimer(room)) {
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

        const payload = buildClientView(room, clientId, clientHostTokens.get(ws), isClientConnected);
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

      const isHost = clientHostTokens.get(ws) === room.hostToken;
      const result = applyRoomMessage(room, conn.clientId, isHost, msg, isClientConnected);
      if (result.error) {
        sendError(ws, result.error);
        return;
      }
      if (result.changed) {
        broadcastRoom(room);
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
