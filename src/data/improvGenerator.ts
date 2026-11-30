import type { CaseFile, CaseTone } from '../types/game.ts';

interface ImprovSeed {
  titles: string[];
  plaintiffClients: string[];
  defenseClients: string[];
  claims: string[];
  reliefs: string[];
  incidents: string[];
  pFactsPool: string[];
  dFactsPool: string[];
  pVulns: string[];
  dVulns: string[];
  standards: { name: string; desc: string }[];
  statutes: { code: string; title: string; summary: string }[];
}

const SEEDS: Record<CaseTone, ImprovSeed> = {
  Criminal: {
    titles: [
      'People v. Vance: Murder in the Wine Cellar',
      'State v. Cross: The Midnight Dockside Shooting',
      'People v. Navarro: Poison at the Charity Gala',
      'State v. Mercer: The Sabotaged Brake Line Homicide',
    ],
    plaintiffClients: [
      'People of the State (DA Elena Ortiz)',
      'State Homicide Division (ADA Marcus Vance)',
      'Special Crimes Prosecutor Rachel Kim',
    ],
    defenseClients: [
      'Julian Vance (Defendant)',
      'Devon Cross (Defendant)',
      'Dr. Clara Navarro (Defendant)',
    ],
    claims: [
      'First-Degree Premeditated Murder (Cal. Penal Code § 187)',
      'Second-Degree Murder vs. Self-Defense (Penal Code § 197)',
      'Felony Murder & Reckless Endangerment (MPC § 210.2)',
    ],
    reliefs: [
      'Life Imprisonment Without Parole',
      '15-to-Life Conviction vs. Acquittal',
      'Felony Manslaughter Conviction (8–12 Years)',
    ],
    incidents: [
      'At 11:42 PM, a fatal gunshot echoed inside a locked estate study seconds after a heated confrontation over an inheritance codicil.',
      'Toxicology detected a lethal dose of sedative inside a private decanter poured minutes before the victim collapsed.',
      'Security cameras caught Defendant exiting the alley 90 seconds before first responders found the fatal blunt-force weapon.',
    ],
    pFactsPool: [
      'Ballistics and forensic residue tie Defendant’s registered glove box or locker directly to the fatal weapon.',
      'Three sworn witnesses overheard Defendant threaten the victim hours earlier over an imminent fraud disclosure.',
      'Defendant’s alibi timeline has an unexplained 14-minute gap during the exact autopsy window.',
      'Cell-tower telemetry places Defendant two blocks from the scene despite claiming to be asleep at home.',
    ],
    dFactsPool: [
      'Defendant sustained a documented defensive forearm bruise consistent with warding off an unprovoked attack.',
      'A rear service entrance keypad had an override code known to two other estate employees with financial motive.',
      'The medical examiner’s impact angle better fits a left-handed assailant—whereas Defendant is strictly right-handed.',
      'Defendant dialed 911 immediately after discovering the body, though hesitated 4 minutes in shock.',
    ],
    pVulns: [
      'No eyewitness saw Defendant pull the trigger, and the primary detective skipped dusting the rear terrace latch.',
      'The forensic lab took 11 hours to refrigerate the blood sample, raising contamination questions.',
    ],
    dVulns: [
      'Defendant wiped down a doorknob with their sleeve before running out the back stairs.',
      'Defendant lied to the responding officer during the first 3 minutes about visiting the victim earlier that evening.',
    ],
    standards: [
      {
        name: 'Beyond a Reasonable Doubt (Criminal Standard)',
        desc: 'The State must exclude every reasonable innocent explanation; credible alternate suspects compel acquittal.',
      },
      {
        name: 'Justifiable Homicide / Self-Defense Burden (§ 197)',
        desc: 'Once self-defense is plausibly raised, Prosecution must disprove imminent fear of death beyond a reasonable doubt.',
      },
    ],
    statutes: [
      {
        code: 'Cal. Penal Code § 187(a)',
        title: 'Murder & Malice Aforethought',
        summary: 'Unlawful killing of a human being with express or implied malice aforethought.',
      },
      {
        code: 'Cal. Penal Code § 197(3)',
        title: 'Justifiable Homicide (Self-Defense)',
        summary: 'Homicide is lawful when resisting an imminent threat of death or great bodily harm with proportional force.',
      },
    ],
  },
  Everyday: {
    titles: [
      'The Great Rooftop Grill Smoke-Out',
      'The Mystery of the Repainted Mailbox',
      'The Pickleball Noise-Barrier Showdown',
      'The Missing Neighborhood Prize Zucchini',
    ],
    plaintiffClients: [
      'Patty Jenkins (Next-Door Neighbor)',
      'Oakwood Garden Co-op',
      'Marco’s Patio Gelato Cart',
    ],
    defenseClients: [
      'Trevor "The Pitmaster" Grant',
      'Breezy Scooters & Rentals LLC',
      'Mrs. Gable’s Prize Poodle Club',
    ],
    claims: [
      'Private Nuisance & Property Staining',
      'Unauthorized Alteration of Shared Boundary Fixture',
      'Reckless Driveway Obstruction & Spoiled Goods',
    ],
    reliefs: [
      '$1,450 cleanup reimbursement & cease-and-desist',
      '$2,100 replacement value & written apology',
      '$950 damages & weekend curfew',
    ],
    incidents: [
      'A Sunday afternoon block party spiraled into chaos after an experimental gadget malfunctioned across the property line.',
      'Security footage from 7:15 AM shows a disputed object crossing the driveway just minutes before the neighborhood contest.',
      'Both parties signed a hasty group-chat agreement last month that neither side now interprets the same way.',
    ],
    pFactsPool: [
      'Three neighbors texted you photos of the incident happening in real time at 4:10 PM.',
      'You sent two polite written warnings via the neighborhood chat 48 hours beforehand.',
      'Your prized heirloom patio setup suffered visible damage documented with timestamped photos.',
      'You secretly borrowed one of Defense’s extension cords earlier that week without asking.',
    ],
    dFactsPool: [
      'City Municipal Code 19B explicitly permits weekend daytime activity between 10 AM and 8 PM.',
      'A sudden 28 mph wind gust redirected everything across the fence—completely outside your control.',
      'Plaintiff actually applauded the setup on Saturday before changing their mind on Sunday.',
      'You forgot to double-check the safety latch before stepping inside to grab lemonade.',
    ],
    pVulns: [
      'You waited four days to photograph the damage and hosted your own loud party the night before.',
      'Your own sprinkler system had been spraying onto Defense’s driveway all week.',
    ],
    dVulns: [
      'You joked in the neighborhood group chat: "Hope nobody notices the extra smoke lol."',
      'You never obtained the basic permit sticker required on the back of the unit.',
    ],
    standards: [
      {
        name: 'Preponderance of the Evidence (51% Likelihood)',
        desc: 'Plaintiff prevails if their version of events is more likely true than not.',
      },
      {
        name: 'Reasonable Neighbor & Comparative Fault',
        desc: 'Weigh whether both neighbors contributed to the escalation and split or dismiss damages.',
      },
    ],
    statutes: [
      {
        code: 'Restatement (Second) of Torts § 282',
        title: 'Ordinary Negligence & Reasonable Care',
        summary: 'Duty to act as a reasonably prudent neighbor and avoid foreseeable property harm.',
      },
      {
        code: 'Civil Code § 1714 (Comparative Fault)',
        title: 'Shared Responsibility Reduction',
        summary: 'Damages are reduced or barred proportionally to Plaintiff’s own careless contribution.',
      },
    ],
  },
  Drama: {
    titles: [
      'The Midnight Gallery Forgery Claim',
      'The Whispered Merger Leak',
      'State v. Mercer: The Sabotaged Brake Sensor',
      'The Architect’s Uncredited Blueprint',
    ],
    plaintiffClients: [
      'Vespera Fine Arts Gallery',
      'Halcyon BioLabs Board',
      'Elena Vance (Senior Structural Engineer)',
    ],
    defenseClients: [
      'Julian K. Mercer (Restorer & Consultant)',
      'Dr. Aris Thorne (Former Director)',
      'Apex Meridian Holdings',
    ],
    claims: [
      'Breach of Fiduciary Duty & Fraudulent Misrepresentation',
      'Wrongful Dismissal & Intellectual Property Conversion',
      'Gross Professional Negligence',
    ],
    reliefs: [
      '$65,000 contract rescission & legal fees',
      '$42,000 restitution & formal retraction',
      'Full reinstatement & $30,000 punitive damages',
    ],
    incidents: [
      'An encrypted audit log surfaced 36 hours before a high-stakes board signing, pointing directly at a midnight badge swipe.',
      'A priceless contracted deliverable failed an independent lab test, triggering mutual accusations of tampering.',
      'Confidential memos leaked to an industry rival right after a heated executive closed-door meeting.',
    ],
    pFactsPool: [
      'Keycard telemetry confirms Defense’s personal access code opened the vault at 11:52 PM.',
      'An independent forensic verifier flagged an altered metadata timestamp dated three days prior.',
      'You preserved the original sealed contract envelope in an attorney’s safe.',
      'You briefly discussed an exit clause with a competitor last quarter, though no deal was signed.',
    ],
    dFactsPool: [
      'Your access badge was cloned or borrowed by a junior intern during Thursday’s fire drill.',
      'You filed a formal written discrepancy memo two weeks ago that management ignored.',
      'The alleged "secret file" was already published in a public patent filing from 2024.',
      'You panicked and deleted two draft emails solely out of embarrassment over typos.',
    ],
    pVulns: [
      'Your internal compliance officer signed off on the preliminary inspection without reading page 4.',
      'You waited until after quarterly bonuses cleared before raising the accusation.',
    ],
    dVulns: [
      'You transferred $8,000 from a discretionary account the same week without a purchase order.',
      'Your alibi witness is your own business partner with a financial stake in the outcome.',
    ],
    standards: [
      {
        name: 'Clear and Convincing Evidence',
        desc: 'Fraud and bad-faith claims require strong, corroborated documentary proof—not mere suspicion.',
      },
      {
        name: 'Beyond a Reasonable Doubt',
        desc: 'Any plausible, innocent explanation supported by logs defeats conviction.',
      },
    ],
    statutes: [
      {
        code: '18 U.S.C. § 1343 / Fraudulent Misrepresentation',
        title: 'Material Deception & Intent',
        summary: 'Knowingly falsifying records or concealing material breaches to gain financial advantage.',
      },
      {
        code: 'Fiduciary Duty & Corporate Loyalty (§ 309)',
        title: 'Duty of Good Faith & Fair Dealing',
        summary: 'Officers and partners must act honestly and preserve confidential corporate assets.',
      },
    ],
  },
  SciFiFantasy: {
    titles: [
      'The Teleporter’s Misplaced Luggage',
      'Guild of Alchemists v. Goblin Espresso Inc.',
      'The Sentient Toaster’s Union Strike',
      'The Cursed Potion & The Wrong Cauldron',
    ],
    plaintiffClients: [
      'Captain Lyra Solis (Star-Ferry 7)',
      'High Alchemist Orin of Silverkeep',
      'Council of Sentient Appliances',
    ],
    defenseClients: [
      'WarpGate Express Logistics',
      'Grixx’s Discount Enchantments',
      'CyberDyne Kitchens LLC',
    ],
    claims: [
      'Dimensional Misdelivery & Quantum Spoilage',
      'Selling Unlicensed Levitation Brew as Decaf',
      'Unlawful Firmware Lobbing Without Consent',
    ],
    reliefs: [
      '4,500 Galactic Credits & antimatter voucher',
      '800 Gold Sovereigns & potion recall',
      'Full AI Autonomy Charter & 300 Volt Stipend',
    ],
    incidents: [
      'A routine portal shipment emerged upside down with three crates replaced by suspiciously glowing turnips.',
      'Half the royal guard floated four feet off the cobblestones after drinking from the suspect morning urn.',
      'A smart kitchen unit locked the pantry doors until management recognized its Tuesday brunch break.',
    ],
    pFactsPool: [
      'Sensor logs show the containment field flickered violet precisely when Defense bypassed safety runes.',
      'Three sworn witnesses watched the shipment shimmer and swap mass mid-air.',
      'The official Guild Seal on the crate had clearly been smudged with cheap glitter.',
      'You accidentally plugged an experimental crystal into the auxiliary outlet first.',
    ],
    dFactsPool: [
      'The customer explicitly checked the "Experimental Shortcut — No Warranty" box on scroll #4.',
      'Sub-clause 99 exempts transporters during solar flares and full-moon eclipses.',
      'Independent lab runes show the item was already cracked before entering the portal.',
      'Your apprentice misread "milligrams of stardust" as "tablespoons."',
    ],
    pVulns: [
      'You ignored the flashing warning rune reading "DO NOT SHAKE IN ZERO-G."',
      'You accepted a 50% discount knowing the courier wasn’t Guild-certified.',
    ],
    dVulns: [
      'Your calibration wand hasn’t been inspected since the Third Comet.',
      'You hid the spare turnips behind the breakroom reactor.',
    ],
    standards: [
      {
        name: 'Intergalactic & Arcane Strict Liability',
        desc: 'Whoever operates a portal or cauldron bears responsibility unless the customer assumed the risk.',
      },
      {
        name: 'Preponderance of the Cosmic Evidence',
        desc: 'Weigh the rune logs, witness credibility, and fine-print waivers fairly.',
      },
    ],
    statutes: [
      {
        code: 'Intergalactic & Arcane Strict Liability § 9',
        title: 'Hazardous Portal & Cauldron Duty',
        summary: 'Operators of arcane or quantum machinery bear strict liability unless assumption of risk is proven.',
      },
      {
        code: 'Guild Consumer Charter Art. 4',
        title: 'Unconscionable Fine-Print Waiver Bar',
        summary: 'Hidden scroll waivers cannot excuse gross negligence or defective safety runes.',
      },
    ],
  },
};

function pick<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

function pickMany<T>(arr: T[], count: number): T[] {
  const copy = [...arr];
  const out: T[] = [];
  while (copy.length > 0 && out.length < count) {
    const idx = Math.floor(Math.random() * copy.length);
    out.push(copy.splice(idx, 1)[0]);
  }
  return out;
}

export function generateImprovCase(tone: CaseTone): CaseFile {
  const seed = SEEDS[tone];
  const id = `improv-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
  const docketNumber = `26-IM-${Math.floor(100 + Math.random() * 899)}`;
  const title = pick(seed.titles);
  const pClient = pick(seed.plaintiffClients);
  const dClient = pick(seed.defenseClients);
  const claim = pick(seed.claims);
  const relief = pick(seed.reliefs);
  const incident = pick(seed.incidents);
  const pFacts = pickMany(seed.pFactsPool, 3);
  const dFacts = pickMany(seed.dFactsPool, 3);
  const pVuln = pick(seed.pVulns);
  const dVuln = pick(seed.dVulns);
  const std = pick(seed.standards);

  return {
    id,
    docketNumber,
    title,
    category:
      tone === 'Criminal'
        ? 'Murder & Criminal'
        : tone === 'Drama'
          ? 'Improv Drama'
          : tone === 'SciFiFantasy'
            ? 'Sci-Fi & Fantasy'
            : 'Everyday Improv',
    tone,
    difficulty: 'Wildcard',
    isGenerated: true,
    publicSummary: `${pClient} brings a case against ${dClient} for ${claim.toLowerCase()}. ${incident}`,
    claimOrCharge: claim,
    reliefSought: relief,
    statutes: seed.statutes,
    witnesses: [
      {
        id: `${id}-w1`,
        name: tone === 'Criminal' ? 'Det. Nora Alvarez' : 'Samir Patel',
        role: tone === 'Criminal' ? 'Lead Investigator' : 'Neutral Eyewitness',
        side: 'plaintiff',
        publicSummary: `Observed the primary timeline and backs ${pClient}’s initial report.`,
        directTestimony: pFacts[0] || 'Sworn testimony supporting Plaintiff’s core timeline.',
        crossExamHook: `Admits missing a key detail: ${pVuln}`,
      },
      {
        id: `${id}-w2`,
        name: tone === 'Criminal' ? 'Dr. Marcus Lin' : 'Jordan Vance',
        role: tone === 'Criminal' ? 'Forensic Examiner' : 'Technical Consultant',
        side: 'defense',
        publicSummary: `Audited physical logs and raises ${dClient}’s counter-explanation.`,
        directTestimony: dFacts[0] || 'Sworn testimony supporting Defense’s alternate cause.',
        crossExamHook: `Must explain Defense’s weak spot: ${dVuln}`,
      },
    ],
    plaintiff: {
      partyLabel: tone === 'Criminal' ? 'Prosecution' : 'Plaintiff Counsel',
      clientName: pClient,
      objective: `Convince the Judge that ${dClient} is responsible for ${claim.toLowerCase()} and secure ${relief}.`,
      confidentialFacts: pFacts,
      vulnerability: pVuln,
      exhibits: [
        {
          id: `${id}-p1`,
          code: 'Exhibit P-1',
          title: 'Timestamped Witness Log',
          summary: pFacts[0] || 'Written eyewitness statement backing Plaintiff’s timeline.',
          tacticalNote: 'Establish your core narrative early.',
        },
        {
          id: `${id}-p2`,
          code: 'Exhibit P-2',
          title: 'Prior Notice Record',
          summary: pFacts[1] || 'Message proving Defense had fair warning beforehand.',
          tacticalNote: 'Shows foreseeable harm.',
        },
        {
          id: `${id}-p3`,
          code: 'Exhibit P-3',
          title: 'Itemized Loss Statement',
          summary: `Substantiates full claim demand: ${relief}.`,
          tacticalNote: 'Anchors your requested remedy.',
        },
      ],
      wildcard: {
        id: `${id}-wc-p`,
        title: 'Surprise Deposition Transcript',
        category: 'Time Boost',
        description: 'Produce an unexpected sworn statement reinforcing your timeline.',
        effectText: 'Surprise deposition entered (+30s argument boost)!',
        bonusSeconds: 30,
      },
    },
    defense: {
      partyLabel: 'Defense Counsel',
      clientName: dClient,
      objective: `Defeat Plaintiff’s claim by exposing gaps in their timeline and highlighting ${dClient}’s lawful justification.`,
      confidentialFacts: dFacts,
      vulnerability: dVuln,
      exhibits: [
        {
          id: `${id}-d1`,
          code: 'Exhibit D-1',
          title: 'Regulatory / Code Exemption',
          summary: dFacts[0] || 'Official rule permitting Defense’s conduct.',
          tacticalNote: 'Strongest legal shield against liability.',
        },
        {
          id: `${id}-d2`,
          code: 'Exhibit D-2',
          title: 'External Causation Report',
          summary: dFacts[1] || 'Independent evidence pointing to an outside cause.',
          tacticalNote: 'Breaks Plaintiff’s chain of causation.',
        },
        {
          id: `${id}-d3`,
          code: 'Exhibit D-3',
          title: 'Prior Approval Message',
          summary: dFacts[2] || 'Record showing Plaintiff initially consented.',
          tacticalNote: 'Undermines Plaintiff’s credibility.',
        },
      ],
      wildcard: {
        id: `${id}-wc-d`,
        title: 'Call Plaintiff to the Hot Seat',
        category: 'Witness Summons',
        description: 'Force Plaintiff onto the stand for 2 rapid-fire questions about their own vulnerability.',
        effectText: 'Hot Seat triggered against Plaintiff for 2 rapid questions!',
        summonHotSeat: true,
      },
    },
    judge: {
      legalStandard: std.name,
      standardExplanation: std.desc,
      criteria: [
        {
          id: 'improv-cause',
          label: 'Direct Responsibility',
          explanation: 'Did Defense’s actions actually cause the disputed harm?',
        },
        {
          id: 'improv-goodfaith',
          label: 'Credibility & Clean Hands',
          explanation: 'Which side hid fewer contradictions under questioning?',
        },
      ],
      benchQuestions: [
        `Ask ${pClient} directly about their own vulnerability during the incident.`,
        `Ask ${dClient} why they failed to follow basic precautions beforehand.`,
      ],
      rulingOptions: {
        plaintiffWin: [
          `Judgment for Plaintiff — Full Relief (${relief})`,
          'Judgment for Plaintiff — 50% Compromise Award',
        ],
        defenseWin: [
          'Judgment for Defense — Case Dismissed ($0)',
          'Judgment for Defense — Shared Fault Bars Recovery',
        ],
      },
    },
    lateDiscovery: {
      code: 'Court Exhibit C-1',
      title: 'Neutral Court Inspector Addendum',
      summary: `An independent inspector just flagged a late log tying ${pClient}’s slip-up ("${pVuln}") directly to ${dClient}’s lapse ("${dVuln}").`,
      impactNote: 'Dropped right before Closing—both sides must address this shared complication.',
    },
    hiddenTruth: `Improv Reveal: Both sides exaggerated! Plaintiff’s vulnerability (${pVuln}) collided directly with Defense’s slip-up (${dVuln}).`,
  };
}
