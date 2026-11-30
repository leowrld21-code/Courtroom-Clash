import { X } from 'lucide-react';

interface HowToPlayModalProps {
  open: boolean;
  onClose: () => void;
}

export function HowToPlayModal({ open, onClose }: HowToPlayModalProps) {
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="rules-modal-title"
    >
      <div className="w-full max-w-2xl bg-[#131C2E] border border-slate-700/80 rounded-xl shadow-2xl overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-800 flex items-center justify-between gap-4">
          <h2 id="rules-modal-title" className="font-display text-xl font-semibold text-slate-100">
            Rules of the Courtroom
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="p-2 text-slate-400 hover:text-slate-100 rounded-lg hover:bg-slate-800 transition-colors cursor-pointer"
            aria-label="Close rules"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 space-y-5 text-sm text-slate-300 leading-relaxed max-h-[75vh] overflow-y-auto">
          <div className="space-y-2">
            <h3 className="text-base font-semibold text-amber-400">01. Private Briefings (Pass &amp; Play)</h3>
            <p>
              Each player takes a private turn with the device while the other two look away. Both
              Plaintiff and Defense receive confidential facts, a hidden vulnerability, and 3 Exhibit
              Cards. The Judge receives the legal standard and secret bench questions to test both
              lawyers.
            </p>
          </div>

          <div className="space-y-2 pt-4 border-t border-slate-800">
            <h3 className="text-base font-semibold text-amber-400">02. Pre-Trial Motions, Trial &amp; Twists</h3>
            <p>
              Open Court begins with a <span className="text-slate-100 font-medium">Pre-Trial Hearing &amp; Motions</span>{' '}
              stage where counsel can file procedural motions or float an early{' '}
              <span className="text-slate-100 font-medium">Settlement Offer</span> before Opening
              Statements. During Evidence, lawyers submit Exhibit Cards, raise Objections, and{' '}
              <span className="text-slate-100 font-medium">Strike from the Record</span> tainted
              exhibits. Entering Closing Arguments automatically unseals a surprise{' '}
              <span className="text-slate-100 font-medium">Late Discovery</span> Court Exhibit.
            </p>
          </div>

          <div className="space-y-2 pt-4 border-t border-slate-800">
            <h3 className="text-base font-semibold text-amber-400">03. Judicial Deliberation &amp; Unsealing</h3>
            <p>
              After Closing Arguments, the Judge evaluates each legal criterion, chooses the winning
              party and remedy, and strikes the gavel. Once the verdict is delivered, all secret
              facts and the Hidden Truth of the case are unsealed for everyone.
            </p>
          </div>

          <div className="space-y-2 pt-4 border-t border-slate-800">
            <h3 className="text-base font-semibold text-amber-400">04. 2-Player Open Verdict Mode</h3>
            <p>
              Only two players? Switch to <span className="text-slate-100 font-medium">2 Players (Open Verdict)</span>{' '}
              on one device or across 2 phones. You skip the Judge seat, log objections directly onto
              the record, and at the end unseal the Hidden Truth together with 3 simple Yes/No legal
              questions to agree on Plaintiff, Defense, or a Split Settlement.
            </p>
          </div>
        </div>

        <div className="px-6 py-4 border-t border-slate-800 flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="px-5 py-2.5 text-sm font-semibold text-slate-950 bg-amber-400 rounded-lg hover:bg-amber-300 transition-colors cursor-pointer"
          >
            Got It
          </button>
        </div>
      </div>
    </div>
  );
}
