import { useState } from 'react';
import { X } from 'lucide-react';
import { CaseFile, CaseTone } from '../types/game';

interface CustomCaseModalProps {
  open: boolean;
  onClose: () => void;
  onCreateCase: (newCase: CaseFile) => void;
}

export function CustomCaseModal({ open, onClose, onCreateCase }: CustomCaseModalProps) {
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('Murder & Criminal');
  const [tone, setTone] = useState<CaseTone>('Criminal');
  const [publicSummary, setPublicSummary] = useState('');
  const [claimOrCharge, setClaimOrCharge] = useState('');
  const [reliefSought, setReliefSought] = useState('');
  const [statuteCode, setStatuteCode] = useState('');
  const [statuteSummary, setStatuteSummary] = useState('');
  const [witnessName, setWitnessName] = useState('');
  const [witnessRole, setWitnessRole] = useState('');
  const [witnessTestimony, setWitnessTestimony] = useState('');
  const [pClient, setPClient] = useState('');
  const [pFacts, setPFacts] = useState('');
  const [pExhibitTitle, setPExhibitTitle] = useState('');
  const [pExhibitText, setPExhibitText] = useState('');
  const [dClient, setDClient] = useState('');
  const [dFacts, setDFacts] = useState('');
  const [dExhibitTitle, setDExhibitTitle] = useState('');
  const [dExhibitText, setDExhibitText] = useState('');
  const [legalStandard, setLegalStandard] = useState('Beyond a Reasonable Doubt');
  const [judgeQuestions, setJudgeQuestions] = useState('');
  const [hiddenTruth, setHiddenTruth] = useState('');
  const [error, setError] = useState('');

  if (!open) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !publicSummary.trim() || !pFacts.trim() || !dFacts.trim()) {
      setError('Please fill in the Case Title, Public Summary, Plaintiff Facts, and Defense Facts.');
      return;
    }

    const splitLines = (raw: string) =>
      raw
        .split('\n')
        .map((s) => s.trim())
        .filter(Boolean);

    const pFactList = splitLines(pFacts);
    const dFactList = splitLines(dFacts);
    const qList = splitLines(judgeQuestions);

    const id = `custom-${Date.now()}`;
    const docketNum = `26-CU-${String(Math.floor(100 + Math.random() * 899))}`;

    const customCase: CaseFile = {
      id,
      docketNumber: docketNum,
      title: title.trim(),
      category: category.trim() || 'Custom Dispute',
      tone,
      difficulty: 'Wildcard',
      publicSummary: publicSummary.trim(),
      claimOrCharge: claimOrCharge.trim() || 'Breach of Good Faith & Damages',
      reliefSought: reliefSought.trim() || 'Equitable Relief & Court Costs',
      isCustom: true,
      statutes: [
        {
          code: statuteCode.trim() || (tone === 'Criminal' ? 'Penal Code § 187 / § 197' : 'Civil Code § 1714'),
          title: claimOrCharge.trim() || 'Governing Statutory Rule',
          summary:
            statuteSummary.trim() ||
            `Core elements governing ${claimOrCharge.trim() || 'this dispute'} under ${legalStandard.trim()}.`,
        },
      ],
      witnesses: [
        {
          id: `${id}-w1`,
          name: witnessName.trim() || 'Det. Jordan Cole',
          role: witnessRole.trim() || 'Primary Witness',
          side: 'neutral',
          publicSummary: `Key witness called to testify on ${title.trim()}.`,
          directTestimony:
            witnessTestimony.trim() ||
            pFactList[0] ||
            'Observed key events surrounding the disputed incident.',
          crossExamHook:
            dFactList[0] || 'Must reconcile timeline gaps under cross-examination.',
        },
      ],
      plaintiff: {
        partyLabel: tone === 'Criminal' ? 'Prosecution' : 'Plaintiff Counsel',
        clientName: pClient.trim() || 'Plaintiff',
        objective: 'Persuade the Judge that your client’s claim is supported by the facts and exhibits.',
        confidentialFacts: pFactList,
        vulnerability: 'Be ready to address Defense counter-evidence under cross-examination.',
        exhibits: [
          {
            id: `${id}-p1`,
            code: 'Exhibit P-1',
            title: pExhibitTitle.trim() || 'Primary Witness Statement',
            summary: pExhibitText.trim() || pFactList[0] || 'Sworn written statement supporting Plaintiff.',
            tacticalNote: 'Present during Evidence stage to anchor your timeline.',
          },
        ],
        wildcard: {
          id: `${id}-wc-p`,
          title: 'Motion for Additional Time',
          category: 'Time Boost',
          description: 'Request +30 seconds from the Bench to press a decisive contradiction.',
          effectText: 'Bench granted +30s bonus argument time.',
          bonusSeconds: 30,
        },
      },
      defense: {
        partyLabel: 'Defense Counsel',
        clientName: dClient.trim() || 'Defendant',
        objective: 'Rebut Plaintiff’s narrative and demonstrate reasonable justification or lack of fault.',
        confidentialFacts: dFactList,
        vulnerability: 'Ensure your timeline holds up against the Judge’s bench questions.',
        exhibits: [
          {
            id: `${id}-d1`,
            code: 'Exhibit D-1',
            title: dExhibitTitle.trim() || 'Defense Counter-Record',
            summary: dExhibitText.trim() || dFactList[0] || 'Documentary record contradicting Plaintiff.',
            tacticalNote: 'Deploy in rebuttal after Plaintiff presents their claim.',
          },
        ],
        wildcard: {
          id: `${id}-wc-d`,
          title: 'Summon Plaintiff to the Hot Seat',
          category: 'Witness Summons',
          description: 'Put Plaintiff on the stand for 2 rapid-fire questions.',
          effectText: 'Hot Seat triggered against Plaintiff for 2 rapid questions!',
          summonHotSeat: true,
        },
      },
      judge: {
        legalStandard: legalStandard.trim(),
        standardExplanation: 'Weigh credibility, documentary exhibits, and oral consistency across both sides.',
        criteria: [
          {
            id: 'credibility',
            label: 'Factual Credibility',
            explanation: 'Which counsel presented a coherent, corroborated sequence of events?',
          },
          {
            id: 'burden',
            label: 'Burden of Proof Met',
            explanation: 'Did Plaintiff meet the governing legal standard?',
          },
        ],
        benchQuestions:
          qList.length > 0
            ? qList
            : [
                'Ask both counsel to identify the single most decisive piece of evidence.',
                'Probe any discrepancy between opening claims and submitted exhibits.',
              ],
        rulingOptions: {
          plaintiffWin: ['Judgment for Plaintiff — Full Relief Granted', 'Judgment for Plaintiff — Partial Relief'],
          defenseWin: ['Judgment for Defense — Case Dismissed', 'Judgment for Defense — No Liability Found'],
        },
      },
      lateDiscovery: {
        code: 'Court Exhibit C-1',
        title: 'Supplemental Court Stipulated Record',
        summary:
          hiddenTruth.trim()
            ? 'Independent clerk review surfaces an unverified side-note hinting at unresolved facts from both parties.'
            : 'Independent clerk audit flags one timeline gap left unexplained by both Plaintiff and Defense.',
        impactNote: 'Dropped right before Closing Arguments—use it to press your final point.',
      },
      hiddenTruth:
        hiddenTruth.trim() ||
        'In a custom trial, the truth lies wherever the sharpest courtroom advocacy lands.',
    };

    onCreateCase(customCase);
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="custom-case-title"
    >
      <div className="w-full max-w-3xl bg-[#131C2E] border border-slate-700/80 rounded-xl shadow-2xl overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-800 flex items-center justify-between gap-4">
          <h2 id="custom-case-title" className="font-display text-xl font-semibold text-slate-100">
            Draft a Custom Case
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="p-2 text-slate-400 hover:text-slate-100 rounded-lg hover:bg-slate-800 transition-colors cursor-pointer"
            aria-label="Close custom case builder"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-5 max-h-[75vh] overflow-y-auto text-sm">
          {error && (
            <div className="p-3 rounded-lg bg-red-950/60 border border-red-700/60 text-red-200">
              {error}
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <label className="block space-y-1.5">
              <span className="text-slate-300 font-medium">Case Title</span>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g., People v. Thorne"
                className="w-full px-3.5 py-2.5 rounded-lg bg-slate-900 border border-slate-700 text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-amber-400"
              />
            </label>
            <label className="block space-y-1.5">
              <span className="text-slate-300 font-medium">Tone Pack</span>
              <select
                value={tone}
                onChange={(e) => setTone(e.target.value as CaseTone)}
                className="w-full px-3.5 py-2.5 rounded-lg bg-slate-900 border border-slate-700 text-slate-100 focus:outline-none focus:border-amber-400"
              >
                <option value="Criminal">Murder &amp; Criminal</option>
                <option value="Drama">Legal Drama</option>
                <option value="Everyday">Everyday Disputes</option>
                <option value="SciFiFantasy">Sci-Fi &amp; Fantasy</option>
              </select>
            </label>
            <label className="block space-y-1.5">
              <span className="text-slate-300 font-medium">Category</span>
              <input
                type="text"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-lg bg-slate-900 border border-slate-700 text-slate-100 focus:outline-none focus:border-amber-400"
              />
            </label>
          </div>

          <label className="block space-y-1.5">
            <span className="text-slate-300 font-medium">Public Case Summary</span>
            <textarea
              rows={2}
              value={publicSummary}
              onChange={(e) => setPublicSummary(e.target.value)}
              placeholder="What happened that everyone in the courtroom knows upfront?"
              className="w-full px-3.5 py-2.5 rounded-lg bg-slate-900 border border-slate-700 text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-amber-400"
            />
          </label>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <label className="block space-y-1.5">
              <span className="text-slate-300 font-medium">Claim or Charge</span>
              <input
                type="text"
                value={claimOrCharge}
                onChange={(e) => setClaimOrCharge(e.target.value)}
                placeholder="e.g., Conversion of Dairy Property"
                className="w-full px-3.5 py-2.5 rounded-lg bg-slate-900 border border-slate-700 text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-amber-400"
              />
            </label>
            <label className="block space-y-1.5">
              <span className="text-slate-300 font-medium">Relief Sought</span>
              <input
                type="text"
                value={reliefSought}
                onChange={(e) => setReliefSought(e.target.value)}
                placeholder="e.g., $45 & Public Apology"
                className="w-full px-3.5 py-2.5 rounded-lg bg-slate-900 border border-slate-700 text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-amber-400"
              />
            </label>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-3 border-t border-slate-800">
            <div className="space-y-3">
              <h3 className="font-semibold text-red-300">Plaintiff Brief</h3>
              <input
                type="text"
                value={pClient}
                onChange={(e) => setPClient(e.target.value)}
                placeholder="Plaintiff Client Name"
                className="w-full px-3.5 py-2 rounded-lg bg-slate-900 border border-slate-700 text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-amber-400"
              />
              <textarea
                rows={3}
                value={pFacts}
                onChange={(e) => setPFacts(e.target.value)}
                placeholder="Secret Plaintiff facts (one per line)"
                className="w-full px-3.5 py-2 rounded-lg bg-slate-900 border border-slate-700 text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-amber-400"
              />
              <input
                type="text"
                value={pExhibitTitle}
                onChange={(e) => setPExhibitTitle(e.target.value)}
                placeholder="Exhibit P-1 Title (optional)"
                className="w-full px-3.5 py-2 rounded-lg bg-slate-900 border border-slate-700 text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-amber-400"
              />
              <input
                type="text"
                value={pExhibitText}
                onChange={(e) => setPExhibitText(e.target.value)}
                placeholder="Exhibit P-1 Details (optional)"
                className="w-full px-3.5 py-2 rounded-lg bg-slate-900 border border-slate-700 text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-amber-400"
              />
            </div>

            <div className="space-y-3">
              <h3 className="font-semibold text-blue-300">Defense Brief</h3>
              <input
                type="text"
                value={dClient}
                onChange={(e) => setDClient(e.target.value)}
                placeholder="Defense Client Name"
                className="w-full px-3.5 py-2 rounded-lg bg-slate-900 border border-slate-700 text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-amber-400"
              />
              <textarea
                rows={3}
                value={dFacts}
                onChange={(e) => setDFacts(e.target.value)}
                placeholder="Secret Defense facts (one per line)"
                className="w-full px-3.5 py-2 rounded-lg bg-slate-900 border border-slate-700 text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-amber-400"
              />
              <input
                type="text"
                value={dExhibitTitle}
                onChange={(e) => setDExhibitTitle(e.target.value)}
                placeholder="Exhibit D-1 Title (optional)"
                className="w-full px-3.5 py-2 rounded-lg bg-slate-900 border border-slate-700 text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-amber-400"
              />
              <input
                type="text"
                value={dExhibitText}
                onChange={(e) => setDExhibitText(e.target.value)}
                placeholder="Exhibit D-1 Details (optional)"
                className="w-full px-3.5 py-2 rounded-lg bg-slate-900 border border-slate-700 text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-amber-400"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-3 border-t border-slate-800">
            <label className="block space-y-1.5">
              <span className="text-slate-300 font-medium">Applicable Law / Statute (optional)</span>
              <input
                type="text"
                value={statuteCode}
                onChange={(e) => setStatuteCode(e.target.value)}
                placeholder="e.g., Cal. Penal Code § 187(a)"
                className="w-full px-3.5 py-2 rounded-lg bg-slate-900 border border-slate-700 text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-amber-400"
              />
            </label>
            <label className="block space-y-1.5">
              <span className="text-slate-300 font-medium">Statute Summary (optional)</span>
              <input
                type="text"
                value={statuteSummary}
                onChange={(e) => setStatuteSummary(e.target.value)}
                placeholder="What elements must be proven?"
                className="w-full px-3.5 py-2 rounded-lg bg-slate-900 border border-slate-700 text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-amber-400"
              />
            </label>
            <label className="block space-y-1.5">
              <span className="text-slate-300 font-medium">Key Witness Name &amp; Role (optional)</span>
              <div className="grid grid-cols-2 gap-2">
                <input
                  type="text"
                  value={witnessName}
                  onChange={(e) => setWitnessName(e.target.value)}
                  placeholder="Dr. Lin"
                  className="w-full px-3 py-2 rounded-lg bg-slate-900 border border-slate-700 text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-amber-400"
                />
                <input
                  type="text"
                  value={witnessRole}
                  onChange={(e) => setWitnessRole(e.target.value)}
                  placeholder="Medical Examiner"
                  className="w-full px-3 py-2 rounded-lg bg-slate-900 border border-slate-700 text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-amber-400"
                />
              </div>
            </label>
            <label className="block space-y-1.5">
              <span className="text-slate-300 font-medium">Witness Sworn Statement (optional)</span>
              <input
                type="text"
                value={witnessTestimony}
                onChange={(e) => setWitnessTestimony(e.target.value)}
                placeholder="Key testimony from the stand..."
                className="w-full px-3.5 py-2 rounded-lg bg-slate-900 border border-slate-700 text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-amber-400"
              />
            </label>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-3 border-t border-slate-800">
            <label className="block space-y-1.5">
              <span className="text-slate-300 font-medium">Legal Standard for Judge</span>
              <input
                type="text"
                value={legalStandard}
                onChange={(e) => setLegalStandard(e.target.value)}
                className="w-full px-3.5 py-2 rounded-lg bg-slate-900 border border-slate-700 text-slate-100 focus:outline-none focus:border-amber-400"
              />
            </label>
            <label className="block space-y-1.5">
              <span className="text-slate-300 font-medium">Hidden Truth Reveal (optional)</span>
              <input
                type="text"
                value={hiddenTruth}
                onChange={(e) => setHiddenTruth(e.target.value)}
                placeholder="What really happened behind closed doors?"
                className="w-full px-3.5 py-2 rounded-lg bg-slate-900 border border-slate-700 text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-amber-400"
              />
            </label>
          </div>

          <label className="block space-y-1.5">
            <span className="text-slate-300 font-medium">Judge Bench Questions (one per line, optional)</span>
            <textarea
              rows={2}
              value={judgeQuestions}
              onChange={(e) => setJudgeQuestions(e.target.value)}
              placeholder="Questions only the Judge sees upfront..."
              className="w-full px-3.5 py-2 rounded-lg bg-slate-900 border border-slate-700 text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-amber-400"
            />
          </label>

          <div className="pt-4 border-t border-slate-800 flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-slate-300 hover:text-slate-100 font-medium cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2.5 text-sm font-semibold text-slate-950 bg-amber-400 rounded-lg hover:bg-amber-300 transition-colors cursor-pointer"
            >
              Add to Docket
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
