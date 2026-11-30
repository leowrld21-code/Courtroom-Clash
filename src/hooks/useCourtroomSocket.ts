import { useCallback, useEffect, useRef, useState } from 'react';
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

function getOrCreateClientId(): string {
  if (typeof window === 'undefined') return 'server';
  const existing = window.sessionStorage.getItem('bench_bar_client_id');
  if (existing) return existing;
  const created = `c-${Math.random().toString(36).slice(2, 10)}-${Date.now().toString(36)}`;
  window.sessionStorage.setItem('bench_bar_client_id', created);
  return created;
}

export function useCourtroomSocket() {
  const [roomState, setRoomState] = useState<ClientRoomView | null>(null);
  const [connected, setConnected] = useState(false);
  const [error, setError] = useState<string>('');
  const wsRef = useRef<WebSocket | null>(null);
  const activeRoomRef = useRef<{ roomCode: string; hostToken?: string } | null>(null);
  const reconnectTimerRef = useRef<number | null>(null);
  const manualLeaveRef = useRef(false);

  const clientIdRef = useRef<string>(getOrCreateClientId());

  const clearReconnect = () => {
    if (reconnectTimerRef.current !== null) {
      window.clearTimeout(reconnectTimerRef.current);
      reconnectTimerRef.current = null;
    }
  };

  const connectToRoom = useCallback((roomCode: string, hostToken?: string) => {
    const cleanCode = roomCode.trim().toUpperCase();
    if (!cleanCode) return;

    manualLeaveRef.current = false;
    clearReconnect();

    if (wsRef.current) {
      wsRef.current.close();
      wsRef.current = null;
    }

    const storedHostToken =
      hostToken || window.sessionStorage.getItem(`bench_bar_host_${cleanCode}`) || undefined;
    if (hostToken) {
      window.sessionStorage.setItem(`bench_bar_host_${cleanCode}`, hostToken);
    }

    activeRoomRef.current = { roomCode: cleanCode, hostToken: storedHostToken };

    const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
    const wsUrl = `${protocol}//${window.location.host}/ws`;
    const ws = new WebSocket(wsUrl);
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
      if (!manualLeaveRef.current && activeRoomRef.current) {
        const target = activeRoomRef.current;
        reconnectTimerRef.current = window.setTimeout(() => {
          connectToRoom(target.roomCode, target.hostToken);
        }, 1500);
      }
    };
  }, []);

  const leaveRoom = useCallback(() => {
    manualLeaveRef.current = true;
    clearReconnect();
    activeRoomRef.current = null;
    if (wsRef.current) {
      wsRef.current.close();
      wsRef.current = null;
    }
    setRoomState(null);
    setConnected(false);
    setError('');
  }, []);

  useEffect(() => {
    return () => {
      manualLeaveRef.current = true;
      clearReconnect();
      if (wsRef.current) wsRef.current.close();
    };
  }, []);

  const send = useCallback((payload: Record<string, unknown>) => {
    if (wsRef.current && wsRef.current.readyState === WebSocket.OPEN) {
      wsRef.current.send(JSON.stringify(payload));
    }
  }, []);

  const createRoom = useCallback(
    async (
      initialCase: CaseFile,
      trialFormat: TrialFormat = 'STANDARD_3P'
    ): Promise<string | null> => {
      setError('');
      try {
        const res = await fetch('/api/rooms', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ caseFile: initialCase, trialFormat }),
        });
        if (!res.ok) throw new Error('Could not create room.');
        const data = (await res.json()) as { roomCode: string; hostToken: string };
        connectToRoom(data.roomCode, data.hostToken);
        return data.roomCode;
      } catch {
        setError('Unable to create room. Please try again.');
        return null;
      }
    },
    [connectToRoom]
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
        const res = await fetch(`/api/rooms/${encodeURIComponent(cleanCode)}/exists`);
        if (!res.ok) {
          setError(`Room ${cleanCode} was not found.`);
          return false;
        }
        connectToRoom(cleanCode);
        return true;
      } catch {
        setError('Unable to reach courtroom server.');
        return false;
      }
    },
    [connectToRoom]
  );

  return {
    roomState,
    connected,
    error,
    clearError: () => setError(''),
    createRoom,
    joinRoomByCode,
    connectToRoom,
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
