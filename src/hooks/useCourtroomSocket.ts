import { useCallback, useEffect, useRef, useState } from 'react';
import Peer, { type DataConnection } from 'peerjs';
import type {
  CaseFile,
  ClientRoomView,
  CriterionEvaluation,
  MotionKind,
  ObjectionGrounds,
  RoleId,
  SoundCueId,
  TrialFormat,
  TrialStage,
} from '../types/game';
import {
  applyRoomMessage,
  buildClientView,
  createRoomState,
  generateRandomCode,
  generateRandomToken,
  sanitizeText,
  tickRoomTimer,
  type RoomState,
} from '../shared/roomEngine';

const PEER_ID_PREFIX = 'benchbar-v1-';

const ICE_SERVERS: RTCIceServer[] = [
  { urls: 'stun:stun.l.google.com:19302' },
  { urls: 'stun:stun1.l.google.com:19302' },
  { urls: 'stun:stun2.l.google.com:19302' },
  { urls: 'stun:global.stun.twilio.com:3478' },
];

const SERVER_BASE_URL =
  ((import.meta as unknown as { env?: Record<string, string | undefined> }).env?.VITE_SERVER_URL ||
    '').replace(/\/$/, '');

function apiUrl(path: string): string {
  return SERVER_BASE_URL ? `${SERVER_BASE_URL}${path}` : path;
}

function wsEndpointUrl(): string {
  if (SERVER_BASE_URL) {
    const wsBase = SERVER_BASE_URL.replace(/^http:/i, 'ws:').replace(/^https:/i, 'wss:');
    return `${wsBase}/ws`;
  }
  const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
  return `${protocol}//${window.location.host}/ws`;
}

function getOrCreateClientId(): string {
  if (typeof window === 'undefined') return 'server';
  const existing = window.sessionStorage.getItem('bench_bar_client_id');
  if (existing) return existing;
  const created = `c-${Math.random().toString(36).slice(2, 10)}-${Date.now().toString(36)}`;
  window.sessionStorage.setItem('bench_bar_client_id', created);
  return created;
}

interface PeerGuestConn {
  dataConn: DataConnection;
  clientId: string;
  hostToken?: string;
}

export function useCourtroomSocket() {
  const [roomState, setRoomState] = useState<ClientRoomView | null>(null);
  const [connected, setConnected] = useState(false);
  const [error, setError] = useState<string>('');

  // WebSocket mode refs
  const wsRef = useRef<WebSocket | null>(null);
  const activeWsRoomRef = useRef<{ roomCode: string; hostToken?: string } | null>(null);
  const reconnectTimerRef = useRef<number | null>(null);

  // PeerJS P2P mode refs (used on static hosts like Vercel)
  const modeRef = useRef<'NONE' | 'WS' | 'PEER_HOST' | 'PEER_GUEST'>('NONE');
  const peerRef = useRef<Peer | null>(null);
  const peerHostRoomRef = useRef<RoomState | null>(null);
  const peerHostConnsRef = useRef<Map<string, PeerGuestConn>>(new Map());
  const peerHostTimerRef = useRef<number | null>(null);
  const peerGuestConnRef = useRef<DataConnection | null>(null);
  const peerGuestTargetRef = useRef<{ roomCode: string; hostToken?: string } | null>(null);

  const manualLeaveRef = useRef(false);
  const clientIdRef = useRef<string>(getOrCreateClientId());

  const clearReconnect = () => {
    if (reconnectTimerRef.current !== null) {
      window.clearTimeout(reconnectTimerRef.current);
      reconnectTimerRef.current = null;
    }
  };

  const cleanupTransport = useCallback(() => {
    clearReconnect();

    if (wsRef.current) {
      wsRef.current.close();
      wsRef.current = null;
    }
    activeWsRoomRef.current = null;

    if (peerHostTimerRef.current !== null) {
      window.clearInterval(peerHostTimerRef.current);
      peerHostTimerRef.current = null;
    }

    if (peerGuestConnRef.current) {
      try {
        peerGuestConnRef.current.close();
      } catch {
        // ignore close error
      }
      peerGuestConnRef.current = null;
    }
    peerGuestTargetRef.current = null;

    for (const entry of peerHostConnsRef.current.values()) {
      try {
        entry.dataConn.close();
      } catch {
        // ignore close error
      }
    }
    peerHostConnsRef.current.clear();
    peerHostRoomRef.current = null;

    if (peerRef.current) {
      try {
        peerRef.current.destroy();
      } catch {
        // ignore destroy error
      }
      peerRef.current = null;
    }

    modeRef.current = 'NONE';
  }, []);

  const isPeerClientConnected = useCallback((_roomCode: string, seatClientId: string | null) => {
    if (!seatClientId) return false;
    if (seatClientId === clientIdRef.current && modeRef.current === 'PEER_HOST') {
      return true;
    }
    for (const entry of peerHostConnsRef.current.values()) {
      if (entry.clientId === seatClientId && entry.dataConn.open) {
        return true;
      }
    }
    return false;
  }, []);

  const broadcastPeerHost = useCallback(() => {
    const room = peerHostRoomRef.current;
    if (!room) return;
    room.lastActivity = Date.now();

    for (const entry of peerHostConnsRef.current.values()) {
      if (entry.clientId && entry.dataConn.open) {
        const view = buildClientView(room, entry.clientId, entry.hostToken, isPeerClientConnected);
        try {
          entry.dataConn.send({ type: 'room:state', state: view });
        } catch {
          // ignore transient send errors
        }
      }
    }

    const hostView = buildClientView(
      room,
      clientIdRef.current,
      room.hostToken,
      isPeerClientConnected
    );
    setRoomState(hostView);
  }, [isPeerClientConnected]);

  // WebSocket connection
  const connectWsToRoom = useCallback(
    (roomCode: string, hostToken?: string) => {
      const cleanCode = roomCode.trim().toUpperCase();
      if (!cleanCode) return;

      manualLeaveRef.current = false;
      cleanupTransport();
      modeRef.current = 'WS';

      const storedHostToken =
        hostToken || window.sessionStorage.getItem(`bench_bar_host_${cleanCode}`) || undefined;
      if (hostToken) {
        window.sessionStorage.setItem(`bench_bar_host_${cleanCode}`, hostToken);
      }

      activeWsRoomRef.current = { roomCode: cleanCode, hostToken: storedHostToken };

      const ws = new WebSocket(wsEndpointUrl());
      wsRef.current = ws;

      ws.onopen = () => {
        setConnected(true);
        setError('');
        ws.send(
          JSON.stringify({
            type: 'room:join',
            roomCode: cleanCode,
            clientId: clientIdRef.current,
            hostToken: storedHostToken,
          })
        );
      };

      ws.onmessage = (event) => {
        try {
          const msg = JSON.parse(event.data);
          if (msg.type === 'room:state' && msg.state) {
            setRoomState(msg.state as ClientRoomView);
            setError('');
          } else if (msg.type === 'room:error' && typeof msg.message === 'string') {
            setError(msg.message);
          }
        } catch {
          // Ignore malformed packets
        }
      };

      ws.onclose = () => {
        setConnected(false);
        if (!manualLeaveRef.current && activeWsRoomRef.current && modeRef.current === 'WS') {
          const target = activeWsRoomRef.current;
          reconnectTimerRef.current = window.setTimeout(() => {
            connectWsToRoom(target.roomCode, target.hostToken);
          }, 1500);
        }
      };
    },
    [cleanupTransport]
  );

  // PeerJS Host Room (for static deployments like Vercel)
  const startPeerHostRoom = useCallback(
    (initialCase: CaseFile, trialFormat: TrialFormat): Promise<string | null> => {
      manualLeaveRef.current = false;
      cleanupTransport();
      modeRef.current = 'PEER_HOST';

      const attemptOpen = (attemptsLeft: number): Promise<string | null> =>
        new Promise((resolve) => {
          const roomCode = generateRandomCode();
          const hostToken = generateRandomToken(12);
          const peer = new Peer(`${PEER_ID_PREFIX}${roomCode}`, {
            config: { iceServers: ICE_SERVERS },
          });
          peerRef.current = peer;
          let settled = false;

          const timeoutId = window.setTimeout(() => {
            if (settled) return;
            settled = true;
            try {
              peer.destroy();
            } catch {
              // ignore
            }
            setError('Timed out connecting to room relay. Please try again.');
            resolve(null);
          }, 10000);

          peer.on('open', () => {
            if (settled) return;
            settled = true;
            window.clearTimeout(timeoutId);

            window.sessionStorage.setItem(`bench_bar_host_${roomCode}`, hostToken);
            const room = createRoomState(roomCode, hostToken, initialCase, trialFormat);
            peerHostRoomRef.current = room;
            setConnected(true);
            setError('');

            peer.on('connection', (dataConn) => {
              const connKey = dataConn.connectionId || `${dataConn.peer}-${Date.now()}`;
              peerHostConnsRef.current.set(connKey, {
                dataConn,
                clientId: '',
              });

              dataConn.on('data', (raw) => {
                const currentRoom = peerHostRoomRef.current;
                if (!currentRoom) return;
                let msg: Record<string, unknown>;
                if (typeof raw === 'string') {
                  try {
                    msg = JSON.parse(raw);
                  } catch {
                    return;
                  }
                } else if (raw && typeof raw === 'object') {
                  msg = raw as Record<string, unknown>;
                } else {
                  return;
                }

                const msgType = typeof msg.type === 'string' ? msg.type : '';
                const entry = peerHostConnsRef.current.get(connKey);
                if (!entry) return;

                if (msgType === 'room:join') {
                  const reqCode = sanitizeText(msg.roomCode, 8).toUpperCase();
                  const reqClientId = sanitizeText(msg.clientId, 64);
                  const reqHostTok = sanitizeText(msg.hostToken, 64);
                  if (!reqClientId || reqCode !== currentRoom.roomCode) {
                    dataConn.send({
                      type: 'room:error',
                      message: `Room ${reqCode || ''} was not found.`,
                    });
                    return;
                  }
                  entry.clientId = reqClientId;
                  if (reqHostTok) entry.hostToken = reqHostTok;
                  const payload = buildClientView(
                    currentRoom,
                    reqClientId,
                    entry.hostToken,
                    isPeerClientConnected
                  );
                  dataConn.send({ type: 'room:state', state: payload });
                  broadcastPeerHost();
                  return;
                }

                if (!entry.clientId) return;
                const isGuestHost = entry.hostToken === currentRoom.hostToken;
                const result = applyRoomMessage(
                  currentRoom,
                  entry.clientId,
                  isGuestHost,
                  msg,
                  isPeerClientConnected
                );
                if (result.error) {
                  dataConn.send({ type: 'room:error', message: result.error });
                  return;
                }
                if (result.changed) {
                  broadcastPeerHost();
                }
              });

              dataConn.on('close', () => {
                peerHostConnsRef.current.delete(connKey);
                broadcastPeerHost();
              });

              dataConn.on('error', () => {
                peerHostConnsRef.current.delete(connKey);
                broadcastPeerHost();
              });
            });

            peer.on('disconnected', () => {
              if (!manualLeaveRef.current && !peer.destroyed) {
                try {
                  peer.reconnect();
                } catch {
                  // ignore reconnect error
                }
              }
            });

            peerHostTimerRef.current = window.setInterval(() => {
              const currentRoom = peerHostRoomRef.current;
              if (currentRoom && tickRoomTimer(currentRoom)) {
                broadcastPeerHost();
              }
            }, 1000);

            broadcastPeerHost();
            resolve(roomCode);
          });

          peer.on('error', (err) => {
            if (settled) return;
            if (err.type === 'unavailable-id' && attemptsLeft > 0) {
              settled = true;
              window.clearTimeout(timeoutId);
              try {
                peer.destroy();
              } catch {
                // ignore
              }
              attemptOpen(attemptsLeft - 1).then(resolve);
              return;
            }
            settled = true;
            window.clearTimeout(timeoutId);
            try {
              peer.destroy();
            } catch {
              // ignore
            }
            setConnected(false);
            setError('Unable to open live room connection. Please try again.');
            resolve(null);
          });
        });

      return attemptOpen(4);
    },
    [broadcastPeerHost, cleanupTransport, isPeerClientConnected]
  );

  // PeerJS Guest Room (for joining rooms hosted on static deployments like Vercel)
  const connectPeerGuestRoom = useCallback(
    (roomCode: string, hostToken?: string): Promise<boolean> => {
      const cleanCode = roomCode.trim().toUpperCase();
      if (!cleanCode) return Promise.resolve(false);

      manualLeaveRef.current = false;
      cleanupTransport();
      modeRef.current = 'PEER_GUEST';

      const storedHostToken =
        hostToken || window.sessionStorage.getItem(`bench_bar_host_${cleanCode}`) || undefined;
      peerGuestTargetRef.current = { roomCode: cleanCode, hostToken: storedHostToken };

      return new Promise((resolve) => {
        const peer = new Peer({
          config: { iceServers: ICE_SERVERS },
        });
        peerRef.current = peer;
        let settled = false;

        const finish = (ok: boolean, errMsg?: string) => {
          if (settled) return;
          settled = true;
          window.clearTimeout(timeoutId);
          if (errMsg) setError(errMsg);
          resolve(ok);
        };

        const timeoutId = window.setTimeout(() => {
          setConnected(false);
          cleanupTransport();
          finish(
            false,
            `Room ${cleanCode} was not found or the host is no longer connected.`
          );
        }, 10000);

        peer.on('open', () => {
          const dataConn = peer.connect(`${PEER_ID_PREFIX}${cleanCode}`, {
            reliable: true,
          });
          peerGuestConnRef.current = dataConn;

          dataConn.on('open', () => {
            setConnected(true);
            setError('');
            dataConn.send({
              type: 'room:join',
              roomCode: cleanCode,
              clientId: clientIdRef.current,
              hostToken: storedHostToken,
            });
          });

          dataConn.on('data', (raw) => {
            let msg: Record<string, unknown>;
            if (typeof raw === 'string') {
              try {
                msg = JSON.parse(raw);
              } catch {
                return;
              }
            } else if (raw && typeof raw === 'object') {
              msg = raw as Record<string, unknown>;
            } else {
              return;
            }

            if (msg.type === 'room:state' && msg.state) {
              setRoomState(msg.state as ClientRoomView);
              setError('');
              finish(true);
            } else if (msg.type === 'room:error' && typeof msg.message === 'string') {
              setError(msg.message);
              if (!settled) finish(false, msg.message);
            }
          });

          dataConn.on('close', () => {
            setConnected(false);
            if (
              !manualLeaveRef.current &&
              peerGuestTargetRef.current &&
              modeRef.current === 'PEER_GUEST'
            ) {
              const target = peerGuestTargetRef.current;
              reconnectTimerRef.current = window.setTimeout(() => {
                connectPeerGuestRoom(target.roomCode, target.hostToken);
              }, 1800);
            }
          });

          dataConn.on('error', () => {
            setConnected(false);
          });
        });

        peer.on('disconnected', () => {
          if (!manualLeaveRef.current && !peer.destroyed) {
            try {
              peer.reconnect();
            } catch {
              // ignore
            }
          }
        });

        peer.on('error', (err) => {
          setConnected(false);
          if (err.type === 'peer-unavailable') {
            cleanupTransport();
            finish(
              false,
              `Room ${cleanCode} was not found or the host has closed the room.`
            );
          } else if (!settled) {
            cleanupTransport();
            finish(false, `Unable to connect to Room ${cleanCode}.`);
          }
        });
      });
    },
    [cleanupTransport]
  );

  // Reconnect PeerJS signaling when mobile browser wakes from background
  useEffect(() => {
    const onVisibilityChange = () => {
      if (document.visibilityState === 'visible' && peerRef.current && !peerRef.current.destroyed) {
        if (peerRef.current.disconnected) {
          try {
            peerRef.current.reconnect();
          } catch {
            // ignore
          }
        }
      }
    };
    document.addEventListener('visibilitychange', onVisibilityChange);
    return () => {
      document.removeEventListener('visibilitychange', onVisibilityChange);
    };
  }, []);

  const leaveRoom = useCallback(() => {
    manualLeaveRef.current = true;
    cleanupTransport();
    setRoomState(null);
    setConnected(false);
    setError('');
  }, [cleanupTransport]);

  useEffect(() => {
    return () => {
      manualLeaveRef.current = true;
      cleanupTransport();
    };
  }, [cleanupTransport]);

  const send = useCallback(
    (payload: Record<string, unknown>) => {
      if (modeRef.current === 'PEER_HOST') {
        const room = peerHostRoomRef.current;
        if (!room) return;
        const result = applyRoomMessage(
          room,
          clientIdRef.current,
          true,
          payload,
          isPeerClientConnected
        );
        if (result.error) {
          setError(result.error);
          return;
        }
        if (result.changed) {
          broadcastPeerHost();
        }
        return;
      }

      if (modeRef.current === 'PEER_GUEST') {
        const conn = peerGuestConnRef.current;
        if (conn && conn.open) {
          conn.send(payload);
        }
        return;
      }

      if (wsRef.current && wsRef.current.readyState === WebSocket.OPEN) {
        wsRef.current.send(JSON.stringify(payload));
      }
    },
    [broadcastPeerHost, isPeerClientConnected]
  );

  const createRoom = useCallback(
    async (
      initialCase: CaseFile,
      trialFormat: TrialFormat = 'STANDARD_3P'
    ): Promise<string | null> => {
      setError('');
      try {
        const res = await fetch(apiUrl('/api/rooms'), {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ caseFile: initialCase, trialFormat }),
        });
        const contentType = res.headers.get('content-type') || '';
        if (res.ok && contentType.includes('application/json')) {
          const data = (await res.json()) as { roomCode: string; hostToken: string };
          if (data?.roomCode) {
            connectWsToRoom(data.roomCode, data.hostToken);
            return data.roomCode;
          }
        }
      } catch {
        // Fall through to PeerJS P2P mode when backend API is unavailable (e.g. Vercel static host)
      }

      return startPeerHostRoom(initialCase, trialFormat);
    },
    [connectWsToRoom, startPeerHostRoom]
  );

  const joinRoomByCode = useCallback(
    async (code: string): Promise<boolean> => {
      const cleanCode = code.trim().toUpperCase();
      if (cleanCode.length < 4) {
        setError('Enter a 4-character room code.');
        return false;
      }
      setError('');
      try {
        const res = await fetch(apiUrl(`/api/rooms/${encodeURIComponent(cleanCode)}/exists`));
        const contentType = res.headers.get('content-type') || '';
        if (contentType.includes('application/json')) {
          if (!res.ok) {
            setError(`Room ${cleanCode} was not found.`);
            return false;
          }
          connectWsToRoom(cleanCode);
          return true;
        }
      } catch {
        // Fall through to PeerJS P2P mode when backend API is unavailable (e.g. Vercel static host)
      }

      return connectPeerGuestRoom(cleanCode);
    },
    [connectPeerGuestRoom, connectWsToRoom]
  );

  return {
    roomState,
    connected,
    error,
    clearError: () => setError(''),
    createRoom,
    joinRoomByCode,
    connectToRoom: connectWsToRoom,
    leaveRoom,
    claimSeat: (role: RoleId, name: string) => send({ type: 'seat:claim', role, name }),
    renameSeat: (name: string) => send({ type: 'seat:rename', name }),
    setTrialFormat: (trialFormat: TrialFormat) => send({ type: 'room:set_format', trialFormat }),
    selectCase: (caseFile: CaseFile) => send({ type: 'room:select_case', caseFile }),
    startTrial: () => send({ type: 'room:start_trial' }),
    markBriefReady: () => send({ type: 'brief:ready' }),
    forceOpenCourt: () => send({ type: 'brief:force_open_court' }),
    setStage: (stage: TrialStage) => send({ type: 'trial:stage', stage }),
    controlTimer: (action: 'start' | 'pause' | 'reset' | 'preset', seconds?: number) =>
      send({ type: 'trial:timer', action, seconds }),
    presentExhibit: (exhibitId: string) => send({ type: 'trial:present_exhibit', exhibitId }),
    playWildcard: () => send({ type: 'trial:play_wildcard' }),
    startHotSeat: (
      witnessSide: 'plaintiff' | 'defense' | 'neutral',
      promptNote?: string,
      witnessId?: string
    ) => send({ type: 'trial:hot_seat_start', witnessSide, promptNote, witnessId }),
    nextHotSeat: () => send({ type: 'trial:hot_seat_next' }),
    endHotSeat: () => send({ type: 'trial:hot_seat_end' }),
    raiseObjection: (grounds: ObjectionGrounds) =>
      send({ type: 'trial:objection_raise', grounds }),
    ruleObjection: (ruling: 'SUSTAINED' | 'OVERRULED', strikeExhibitId?: string) =>
      send({ type: 'trial:objection_rule', ruling, strikeExhibitId }),
    revealLateDiscovery: () => send({ type: 'trial:reveal_late_discovery' }),
    filePretrialMotion: (kind: MotionKind, argument?: string) =>
      send({ type: 'trial:motion_file', kind, argument }),
    rulePretrialMotion: (motionId: string, decision: 'GRANTED' | 'DENIED') =>
      send({ type: 'trial:motion_rule', motionId, decision }),
    toggleExhibitStrike: (exhibitId: string, reason?: string) =>
      send({ type: 'trial:exhibit_strike_toggle', exhibitId, reason }),
    respondStrike: (decision: 'AGREE' | 'DECLINE') =>
      send({ type: 'trial:strike_respond', decision }),
    offerSettlement: (terms: string) => send({ type: 'trial:settlement_offer', terms }),
    respondSettlement: (decision: 'ACCEPT' | 'REJECT') =>
      send({ type: 'trial:settlement_respond', decision }),
    updateJudgeNotes: (notes: string) => send({ type: 'trial:judge_notes', notes }),
    triggerSoundCue: (cue: SoundCueId) => send({ type: 'trial:sound_cue', cue }),
    toDeliberation: () => send({ type: 'trial:to_deliberation' }),
    toggleOpenVerdictCheck: (criterionId: string) =>
      send({ type: 'trial:open_verdict_toggle', criterionId }),
    deliverVerdict: (payload: {
      winner: 'plaintiff' | 'defense' | 'tie';
      rulingSummary: string;
      opinion: string;
      criteriaEvaluations: CriterionEvaluation[];
    }) => send({ type: 'trial:deliver_verdict', ...payload }),
    nextRound: (options: { rotate: boolean; caseFile?: CaseFile; goToLobby?: boolean }) =>
      send({ type: 'room:next_round', ...options }),
  };
}
