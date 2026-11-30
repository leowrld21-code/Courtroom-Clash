import { useState } from 'react';
import { QRCodeSVG } from 'qrcode.react';
import { Check, Copy, ArrowRight, Sparkles, Plus, Wifi, WifiOff } from 'lucide-react';
import type { CaseFile, CaseTone, ClientRoomView, RoleId, TrialFormat } from '../types/game';
import { RoleEmblem } from './RoleEmblem';
import { generateImprovCase } from '../data/improvGenerator';

interface RoomLobbyViewProps {
  room: ClientRoomView;
  connected: boolean;
  error: string;
  cases: CaseFile[];
  onClaimSeat: (role: RoleId, name: string) => void;
  onSetTrialFormat: (format: TrialFormat) => void;
  onSelectCase: (caseFile: CaseFile) => void;
  onAddCustomCaseModal: () => void;
  onStartTrial: () => void;
  onLeaveRoom: () => void;
}

export function RoomLobbyView({
  room,
  connected,
  error,
  cases,
  onClaimSeat,
  onSetTrialFormat,
  onSelectCase,
  onAddCustomCaseModal,
  onStartTrial,
  onLeaveRoom,
}: RoomLobbyViewProps) {
  const [playerName, setPlayerName] = useState<string>('');
  const [copied, setCopied] = useState(false);
  const [toneFilter, setToneFilter] = useState<'All' | CaseTone>('All');

  const joinUrl =
    typeof window !== 'undefined'
      ? (() => {
          const u = new URL(window.location.href);
          u.searchParams.set('room', room.roomCode);
          return u.toString();
        })()
      : `/?room=${room.roomCode}`;

  const isPrivateDevPreview =
    typeof window !== 'undefined' &&
    (window.location.hostname.startsWith('ais-dev-') ||
      window.location.hostname === 'localhost' ||
      window.location.hostname === '127.0.0.1');

  const handleCopy = async () => {
    let success = false;
    if (navigator.clipboard && window.isSecureContext) {
      try {
        await navigator.clipboard.writeText(joinUrl);
        success = true;
      } catch {
        success = false;
      }
    }
    if (!success) {
      const input = document.getElementById('room-join-url-input') as HTMLInputElement | null;
      if (input) {
        input.focus();
        input.select();
        try {
          success = document.execCommand('copy');
        } catch {
          success = false;
        }
      }
    }
    if (success) {
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    }
  };

  const isTwoPlayer = room.trialFormat === 'OPEN_VERDICT_2P';
  const canManageCase =
    room.isHost ||
    (isTwoPlayer
      ? room.yourRole === 'plaintiff' || room.yourRole === 'defense'
      : room.yourRole === 'judge');
  const allSeatsClaimed = isTwoPlayer
    ? room.seats.plaintiff.occupied && room.seats.defense.occupied
    : room.seats.plaintiff.occupied && room.seats.defense.occupied && room.seats.judge.occupied;

  const filteredCases =
    toneFilter === 'All' ? cases : cases.filter((c) => c.tone === toneFilter);

  const handleGenerateImprov = () => {
    const allTones: CaseTone[] = ['Criminal', 'Drama', 'Everyday', 'SciFiFantasy'];
    const tone: CaseTone =
      toneFilter === 'All'
        ? allTones[Math.floor(Math.random() * allTones.length)]
        : toneFilter;
    const generated = generateImprovCase(tone);
    onSelectCase(generated);
  };

  return (
    <main className="max-w-6xl mx-auto px-6 py-8 space-y-8">
      {/* Room Invite & Connection Header */}
      <section className="bg-[#131C2E] border border-slate-800 rounded-xl p-6 sm:p-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
        <div className="lg:col-span-8 space-y-4">
          <div className="flex flex-wrap items-center gap-3 text-xs font-mono">
            <span className="text-amber-300 font-semibold">
              {isTwoPlayer ? '2-Phone Open Verdict Lobby' : '3-Phone Courtroom Lobby'}
            </span>
            <span aria-hidden="true" className="text-slate-600">
              ·
            </span>
            <span className="inline-flex items-center gap-1.5 text-slate-300">
              {connected ? (
                <>
                  <Wifi className="w-3.5 h-3.5 text-emerald-400" />
                  <span>Connected</span>
                </>
              ) : (
                <>
                  <WifiOff className="w-3.5 h-3.5 text-amber-400" />
                  <span>Reconnecting</span>
                </>
              )}
            </span>
          </div>

          <h1 className="font-display text-3xl sm:text-4xl font-semibold text-slate-50">
            Room Code:{' '}
            <span className="font-mono tracking-widest text-amber-300">{room.roomCode}</span>
          </h1>
          <p className="text-sm text-slate-300 max-w-2xl leading-relaxed">
            {isTwoPlayer
              ? 'Plaintiff and Defense each open this link or scan the QR code on their own phone and claim a seat below. At trial end, both phones unseal the Hidden Truth together.'
              : 'Each player—including the Judge—opens this link or scans the QR code on their own phone and claims one seat below. Private facts and bench questions stay isolated to each device.'}
          </p>

          {canManageCase && (
            <div className="flex items-center gap-1 p-1 bg-slate-900 border border-slate-800 rounded-lg w-fit">
              <button
                type="button"
                onClick={() => onSetTrialFormat('STANDARD_3P')}
                className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
                  !isTwoPlayer
                    ? 'bg-slate-800 text-amber-300'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                3-Player Trial
              </button>
              <button
                type="button"
                onClick={() => onSetTrialFormat('OPEN_VERDICT_2P')}
                className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
                  isTwoPlayer
                    ? 'bg-slate-800 text-amber-300'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                2-Player Open Verdict
              </button>
            </div>
          )}

          <div className="flex flex-col sm:flex-row sm:items-center gap-2.5 pt-1">
            <input
              id="room-join-url-input"
              type="text"
              readOnly
              value={joinUrl}
              onFocus={(e) => e.currentTarget.select()}
              className="flex-1 min-w-0 px-3 py-2 text-xs font-mono rounded-lg bg-slate-950 border border-slate-700 text-slate-300 focus:outline-none focus:border-amber-400"
            />
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={handleCopy}
                className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold bg-slate-800 border border-slate-700 text-slate-100 rounded-lg hover:bg-slate-700 transition-colors cursor-pointer"
              >
                {copied ? (
                  <Check className="w-4 h-4 text-emerald-400" />
                ) : (
                  <Copy className="w-4 h-4" />
                )}
                <span>{copied ? 'Link Copied' : 'Copy Join Link'}</span>
              </button>

              <button
                type="button"
                onClick={onLeaveRoom}
                className="px-3 py-2 text-xs font-medium text-slate-400 hover:text-slate-200 cursor-pointer"
              >
                Leave
              </button>
            </div>
          </div>

          {isPrivateDevPreview && (
            <div className="p-3.5 rounded-lg bg-amber-950/40 border border-amber-700/50 text-xs text-amber-200 leading-relaxed">
              <span className="font-semibold">Dev Preview Notice:</span> You are currently on the
              private development preview URL, which only loads on your own signed-in Google account.
              To let friends join from their own phones, publish/open the{' '}
              <span className="font-semibold">Share App</span> link in AI Studio and create the room
              from there.
            </div>
          )}

          {error && (
            <div className="p-3 rounded-lg bg-red-950/60 border border-red-700/60 text-xs text-red-200">
              {error}
            </div>
          )}
        </div>

        {/* Scannable QR Code */}
        <div className="lg:col-span-4 flex flex-col items-center justify-center bg-white rounded-xl p-5 text-slate-900 shadow-lg">
          <QRCodeSVG value={joinUrl} size={148} level="M" />
          <p className="mt-3 text-xs font-mono font-semibold text-slate-800">
            Scan to Join Room {room.roomCode}
          </p>
        </div>
      </section>

      {/* Step 1: Claim Your Seat */}
      <section className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div className="space-y-1">
            <h2 className="font-display text-2xl font-semibold text-slate-100">
              01. Claim Your Phone’s Seat
            </h2>
            <p className="text-sm text-slate-400">
              Enter your display name, then tap the role you are playing on this device.
            </p>
          </div>
          <label className="block w-full sm:w-64">
            <span className="sr-only">Your Name</span>
            <input
              type="text"
              value={playerName}
              onChange={(e) => setPlayerName(e.target.value)}
              maxLength={24}
              placeholder="Your Name (e.g., Maya)"
              className="w-full px-3.5 py-2.5 text-sm rounded-lg bg-slate-900 border border-slate-700 text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-amber-400"
            />
          </label>
        </div>

        <div className={`grid grid-cols-1 gap-4 ${isTwoPlayer ? 'md:grid-cols-2' : 'md:grid-cols-3'}`}>
          {(
            [
              {
                role: 'plaintiff' as const,
                title: 'Plaintiff Counsel',
                desc: 'Presents claim, exhibits & secret motions',
                accent: 'text-red-300',
                activeBorder: 'border-red-400 bg-red-950/25',
              },
              {
                role: 'defense' as const,
                title: 'Defense Counsel',
                desc: 'Rebuts claim, cross-examines & counters',
                accent: 'text-blue-300',
                activeBorder: 'border-blue-400 bg-blue-950/25',
              },
              ...(isTwoPlayer
                ? []
                : [
                    {
                      role: 'judge' as const,
                      title: 'The Judge',
                      desc: 'Runs timer, rules objections & decides verdict',
                      accent: 'text-amber-300',
                      activeBorder: 'border-amber-400 bg-amber-950/25',
                    },
                  ]),
            ]
          ).map((item) => {
            const seat = room.seats[item.role];
            const isYours = room.yourRole === item.role;
            const takenByOther = seat.occupied && seat.connected && !isYours;

            return (
              <div
                key={item.role}
                className={`rounded-xl p-5 border transition-colors flex flex-col justify-between gap-4 ${
                  isYours ? item.activeBorder : 'bg-[#131C2E] border-slate-800'
                }`}
              >
                <div className="flex items-start gap-3.5">
                  <RoleEmblem role={item.role} size="sm" />
                  <div className="min-w-0 space-y-1">
                    <p className={`text-sm font-semibold ${item.accent}`}>{item.title}</p>
                    <p className="text-xs text-slate-400">{item.desc}</p>
                  </div>
                </div>

                <div className="pt-3 border-t border-slate-800/80 flex items-center justify-between gap-2">
                  <div className="text-xs min-w-0">
                    {seat.occupied ? (
                      <p className="text-slate-200 font-medium truncate">
                        {seat.name} ·{' '}
                        <span className={seat.connected ? 'text-emerald-400' : 'text-amber-300'}>
                          {isYours ? 'This Device' : seat.connected ? 'Ready' : 'Offline'}
                        </span>
                      </p>
                    ) : (
                      <p className="text-slate-500">Open Seat</p>
                    )}
                  </div>

                  <button
                    type="button"
                    disabled={takenByOther}
                    onClick={() => onClaimSeat(item.role, playerName)}
                    className={`px-3.5 py-2 text-xs font-semibold rounded-lg transition-colors shrink-0 ${
                      isYours
                        ? 'bg-emerald-600/20 border border-emerald-500/50 text-emerald-200 cursor-default'
                        : takenByOther
                          ? 'bg-slate-800 text-slate-500 cursor-not-allowed'
                          : 'bg-amber-400 text-slate-950 hover:bg-amber-300 cursor-pointer'
                    }`}
                  >
                    {isYours ? 'Claimed' : takenByOther ? 'Taken' : 'Take Seat'}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Step 2: Case Selection (Host / Judge) */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-end justify-between gap-4 border-b border-slate-800 pb-4">
          <div className="space-y-1">
            <h2 className="font-display text-2xl font-semibold text-slate-100">
              02. Active Docket
            </h2>
            <p className="text-sm text-slate-400">
              {canManageCase
                ? 'Choose a curated case, pick a tone pack, or generate an improv trial.'
                : 'Host or Judge selects the case for this session.'}
            </p>
          </div>

          {canManageCase && (
            <div className="flex flex-wrap items-center gap-2">
              <div className="flex items-center gap-1 p-1 bg-slate-900 border border-slate-800 rounded-lg">
                {(
                  [
                    { id: 'All', label: 'All Packs' },
                    { id: 'Criminal', label: 'Murder & Criminal' },
                    { id: 'Everyday', label: 'Everyday' },
                    { id: 'Drama', label: 'Drama' },
                    { id: 'SciFiFantasy', label: 'Sci-Fi & Fantasy' },
                  ] as const
                ).map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => setToneFilter(t.id)}
                    className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      toneFilter === t.id
                        ? 'bg-slate-800 text-amber-300'
                        : 'text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    {t.label}
                  </button>
                ))}
              </div>

              <button
                type="button"
                onClick={handleGenerateImprov}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-amber-300 bg-amber-950/40 border border-amber-700/50 rounded-lg hover:bg-amber-950/70 transition-colors cursor-pointer"
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span>Generate Improv Case</span>
              </button>

              <button
                type="button"
                onClick={onAddCustomCaseModal}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-slate-200 bg-slate-800 border border-slate-700 rounded-lg hover:bg-slate-700 transition-colors cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Custom</span>
              </button>
            </div>
          )}
        </div>

        {/* Selected Case Preview */}
        <div className="bg-[#192338] border border-amber-400/70 rounded-xl p-6 space-y-2">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-mono text-amber-300">
            <span>
              Selected: {room.casePublic.docketNumber} · {room.casePublic.category}
            </span>
            <span>{room.casePublic.difficulty}</span>
          </div>
          <h3 className="font-display text-xl font-semibold text-slate-50">
            {room.casePublic.title}
          </h3>
          <p className="text-sm text-slate-300 leading-relaxed">{room.casePublic.publicSummary}</p>
          {(room.casePublic.statutes?.length || room.casePublic.witnessesPublic?.length) && (
            <p className="text-xs font-mono text-slate-400 pt-1">
              {room.casePublic.statutes?.[0]
                ? `Law: ${room.casePublic.statutes.map((s) => s.code).join(' · ')}`
                : ''}
              {room.casePublic.statutes?.length && room.casePublic.witnessesPublic?.length
                ? ' · '
                : ''}
              {room.casePublic.witnessesPublic?.length
                ? `${room.casePublic.witnessesPublic.length} Subpoenaed Witnesses`
                : ''}
            </p>
          )}
        </div>

        {canManageCase && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {filteredCases.map((c) => {
              const active = c.id === room.casePublic.id;
              return (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => onSelectCase(c)}
                  className={`text-left p-4 rounded-xl border transition-colors cursor-pointer space-y-2 ${
                    active
                      ? 'bg-[#192338] border-amber-400'
                      : 'bg-[#131C2E] border-slate-800 hover:border-slate-600'
                  }`}
                >
                  <p className="text-[11px] font-mono text-slate-400">
                    {c.docketNumber} · {c.category}
                  </p>
                  <p className="font-display text-base font-semibold text-slate-100">{c.title}</p>
                  <p className="text-xs text-slate-400 line-clamp-2">
                    {c.statutes?.[0]?.code || c.claimOrCharge}
                    {c.witnesses?.length ? ` · ${c.witnesses.length} Witnesses` : ''}
                  </p>
                </button>
              );
            })}
          </div>
        )}
      </section>

      {/* Launch Bar */}
      <section className="pt-4 border-t border-slate-800 flex flex-wrap items-center justify-between gap-4">
        <p className="text-sm text-slate-300">
          {allSeatsClaimed
            ? isTwoPlayer
              ? 'Both counsels are seated. Ready to send private briefs to both phones.'
              : 'All 3 players are seated. Ready to distribute private briefs to each phone.'
            : isTwoPlayer
              ? 'Waiting for Plaintiff and Defense to claim their seats.'
              : 'Waiting for all 3 players (Plaintiff, Defense, and Judge) to claim their seats.'}
        </p>

        {canManageCase && (
          <button
            type="button"
            disabled={!allSeatsClaimed}
            onClick={onStartTrial}
            className={`inline-flex items-center gap-2 px-6 py-3 text-sm font-semibold rounded-lg transition-colors ${
              allSeatsClaimed
                ? 'bg-amber-400 text-slate-950 hover:bg-amber-300 cursor-pointer'
                : 'bg-slate-800 text-slate-500 cursor-not-allowed'
            }`}
          >
            <span>
              {isTwoPlayer
                ? 'Send Private Briefs to Both Phones'
                : 'Send Private Briefs to All Phones'}
            </span>
            <ArrowRight className="w-4 h-4" />
          </button>
        )}
      </section>
    </main>
  );
}
