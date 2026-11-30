import type { CaseFile } from '../types/game.ts';

export const MURDER_CRIMINAL_CASES: CaseFile[] = [
  {
    id: 'penthouse-murder',
    docketNumber: '26-CR-101',
    title: 'People v. Mercer: Murder in the Locked Penthouse',
    category: 'First-Degree Murder',
    tone: 'Criminal',
    difficulty: 'Complex',
    publicSummary:
      'Venture tech co-founder Arthur Vance was found shot once behind the left ear inside his 40th-floor penthouse at 11:42 PM. His estranged partner Julian Mercer was recorded entering the 40th-floor elevator at 11:36 PM and running down the fire stairwell nine minutes later carrying an empty pistol case.',
    claimOrCharge: 'First-Degree Premeditated Murder (Cal. Penal Code § 187(a))',
    reliefSought: 'Felony Conviction — Life Imprisonment Without Parole',
    statutes: [
      {
        code: 'Cal. Penal Code § 187(a)',
        title: 'Murder & Malice Aforethought',
        summary:
          'Unlawful killing of a human being with malice aforethought. First-degree murder requires proof beyond a reasonable doubt of willful, deliberate, and premeditated intent.',
      },
      {
        code: 'Cal. Penal Code § 189',
        title: 'Premeditation & Opportunity',
        summary:
          'Premeditation may be formed quickly, but circumstantial evidence of motive and opportunity must exclude any reasonable innocent hypothesis.',
      },
      {
        code: 'Evidence Code § 352 / Circumstantial Rule',
        title: 'Burden on Circumstantial Proof',
        summary:
          'Where no eyewitness saw the fatal shot fired, each link in the chain of circumstantial evidence must point exclusively to guilt.',
      },
    ],
    witnesses: [
      {
        id: 'w-penthouse-1',
        name: 'Det. Nora Alvarez',
        role: 'Lead Homicide Detective',
        side: 'plaintiff',
        publicSummary: 'First detective on scene at 11:58 PM; logged the penthouse elevator CCTV and stairwell gun case.',
        directTestimony:
          'The penthouse front door had a single keycard lock with zero forced entry. Only Mercer’s executive badge logged an entry at 11:36 PM, and Mercer fled down the stairs at 11:45 PM with an empty .22 pistol box.',
        crossExamHook:
          'Alvarez never tested the rear terrace freight-lift keypad, assuming it stayed locked after 8:00 PM—even though building maintenance left an override code taped inside the roof junction box.',
      },
      {
        id: 'w-penthouse-2',
        name: 'Dr. Marcus Lin',
        role: 'County Medical Examiner',
        side: 'neutral',
        publicSummary: 'Performed the autopsy on Arthur Vance and established approximate time and angle of death.',
        directTestimony:
          'Cause of death was a single .22 LR round fired from 18 inches away at a downward 12-degree angle while Vance sat at his study desk. Estimated time of death: 11:25 PM to 11:50 PM.',
        crossExamHook:
          'A 12-degree downward angle matches a shooter standing roughly 5’5" to 5’7" tall—Julian Mercer is 6’3", whereas Vance’s estranged wife Elena is 5’6".',
      },
      {
        id: 'w-penthouse-3',
        name: 'Elena Vance',
        role: 'Victim’s Spouse / Penthouse Co-Owner',
        side: 'defense',
        publicSummary: 'Claims she was at a charity gala across town until 12:10 AM and never heard from Mercer.',
        directTestimony:
          'Arthur told me at 6:00 PM he was terrifyingly afraid Julian would ruin him before tomorrow’s board audit. I stayed at the Meridian Hotel gala all evening until police phoned me.',
        crossExamHook:
          'Her valet ticket at the Meridian Hotel is stamped 10:15 PM in and 12:04 AM out—yet her personal cell tower pinged two blocks from the penthouse at 11:29 PM.',
      },
    ],
    plaintiff: {
      partyLabel: 'Prosecution',
      clientName: 'People of the State (DA Clara Reyes)',
      objective:
        'Prove beyond a reasonable doubt that Julian Mercer entered the 40th floor with premeditated intent to silence Arthur Vance before an SEC embezzlement audit, shot him, and fled with the firearm.',
      confidentialFacts: [
        'At 9:15 PM, Arthur Vance emailed Mercer: "I’m turning over the offshore ledger to federal auditors at 9 AM tomorrow."',
        'Mercer purchased a .22 caliber target pistol and sound suppressor casing two years ago; the matching empty Pelican case was recovered from Mercer’s trunk.',
        'Lobby CCTV confirms Mercer bypassed reception and swiped directly into the private penthouse elevator at 11:36 PM.',
        'GSR (gunshot residue) swabs on Mercer’s right cuff came back negative—because Mercer wore leather driving gloves seen on stairwell cameras.',
      ],
      vulnerability:
        'No murder weapon was ever recovered, and the Medical Examiner’s 11:25–11:50 PM death window leaves open that Vance was already dead before Mercer stepped off the elevator at 11:36 PM.',
      exhibits: [
        {
          id: 'p-pent-1',
          code: 'Exhibit P-1',
          title: 'Whistleblower Email (9:15 PM)',
          summary:
            'Vance wrote to Mercer: "You drained $3.8M from the escrow account. I’m handing the ledger to federal agents at 9 AM."',
          tacticalNote: 'Establishes urgent financial motive for premeditated murder.',
        },
        {
          id: 'p-pent-2',
          code: 'Exhibit P-2',
          title: 'Elevator Badge & Stairwell CCTV (11:36–11:45 PM)',
          summary:
            'Shows Mercer arriving at Floor 40 at 11:36 PM and sprinting down the fire stairs nine minutes later gripping a black pistol case.',
          tacticalNote: 'Places Mercer at the scene during the fatal window and fleeing with a gun box.',
        },
        {
          id: 'p-pent-3',
          code: 'Exhibit P-3',
          title: 'Registered Firearms Receipt (.22 Target Pistol)',
          summary:
            'Matches the serial number on the empty Pelican case found in Mercer’s trunk at 12:30 AM.',
          tacticalNote: 'Links Mercer to the exact caliber used in the killing.',
        },
      ],
      wildcard: {
        id: 'wc-p-penthouse',
        title: 'Call Elena Vance to Establish Motive',
        category: 'Witness Summons',
        description:
          'Put Defense on the Hot Seat to account for Mercer’s 9-minute stairwell sprint with an empty gun case.',
        effectText: 'Hot Seat triggered against Defense for 2 rapid questions!',
        summonHotSeat: true,
      },
    },
    defense: {
      partyLabel: 'Defense Counsel',
      clientName: 'Julian Mercer (Defendant)',
      objective:
        'Establish reasonable doubt by proving Vance was likely shot before 11:36 PM by an intruder via the terrace lift, and that Mercer grabbed the empty case in panic after finding his old pistol missing.',
      confidentialFacts: [
        'Mercer had kept his target pistol locked in the penthouse study safe since 2024 for range trips with Vance; when Mercer walked in at 11:37 PM, the safe was open, the gun was gone, and Vance was dead.',
        'Mercer panicked, grabbed the empty case so police wouldn’t tie his registered gun to the body, and ran down the stairs.',
        'The penthouse’s exterior service terrace connects to a roof freight lift whose alarm was disabled at 11:22 PM.',
        'Phone tower logs obtained privately show Elena Vance’s secondary phone pinged adjacent to the building at 11:29 PM despite her hotel gala alibi.',
      ],
      vulnerability:
        'Mercer admitted taking the empty gun case out of the apartment and wiped down the study doorknob with his sleeve before fleeing—clear consciousness of panic or tampering.',
      exhibits: [
        {
          id: 'd-pent-1',
          code: 'Exhibit D-1',
          title: 'Service Lift Alarm Disable Log (11:22 PM)',
          summary:
            'Building engineering telemetry records the 40th-floor roof freight lift disabled via master override 14 minutes before Mercer arrived.',
          tacticalNote: 'Proves another party had silent access before Mercer stepped off the elevator.',
        },
        {
          id: 'd-pent-2',
          code: 'Exhibit D-2',
          title: 'Ballistic Trajectory Angle Diagram',
          summary:
            'ME measurements show a 12-degree downward entry from 18 inches—consistent with a 5’6" shooter standing behind the chair, awkward for 6’3" Mercer.',
          tacticalNote: 'Physical mismatch against the Prosecution’s shooter theory.',
        },
        {
          id: 'd-pent-3',
          code: 'Exhibit D-3',
          title: 'Cell Tower Ping Subpoena (11:29 PM)',
          summary:
            'Places Elena Vance’s secondary cell phone two blocks from the penthouse 7 minutes before Mercer arrived.',
          tacticalNote: 'Shatters the Prosecution’s "locked room, only Mercer" timeline.',
        },
      ],
      wildcard: {
        id: 'wc-d-penthouse',
        title: 'Forensic Door-Latch Audio Clip',
        category: 'Surprise Evidence',
        description:
          'Play the study smart-speaker background log capturing the terrace latch clicking shut at 11:32 PM—four minutes BEFORE Mercer’s badge swipe.',
        effectText: 'Timestamped audio entered onto the record (+30s argument boost).',
        bonusSeconds: 30,
      },
    },
    judge: {
      legalStandard: 'Beyond a Reasonable Doubt (Criminal Homicide Standard)',
      standardExplanation:
        'A guilty verdict for First-Degree Murder requires proof beyond a reasonable doubt of premeditated killing. Any plausible, evidence-backed alternative shooter or timeline gap requires acquittal.',
      criteria: [
        {
          id: 'act-identity',
          label: 'Identity of the Shooter',
          explanation: 'Does the evidence prove Julian Mercer—and no one else—fired the fatal shot?',
        },
        {
          id: 'premeditation',
          label: 'Malice & Premeditation',
          explanation: 'Did Mercer bring a weapon intending murder, or find an already-opened safe?',
        },
        {
          id: 'reasonable-doubt',
          label: 'Exclusion of Reasonable Doubt',
          explanation: 'Do the 11:22 PM freight lift and ballistic height mismatch leave reasonable doubt?',
        },
      ],
      benchQuestions: [
        'Ask Prosecution how a 6’3" defendant fires at a shallow 12-degree angle from 18 inches without crouching awkwardly.',
        'Ask Defense why an innocent man wipes a doorknob and flees with an empty pistol case instead of calling 911.',
        'Probe who else knew the combination to the penthouse study safe where Mercer’s .22 was kept.',
      ],
      rulingOptions: {
        plaintiffWin: [
          'Guilty — First-Degree Premeditated Murder',
          'Guilty — Lesser Included Second-Degree Murder',
        ],
        defenseWin: [
          'Not Guilty — Acquitted (Reasonable Doubt Established)',
          'Not Guilty — State Failed to Exclude Alternate Access',
        ],
      },
    },
    lateDiscovery: {
      code: 'Court Exhibit C-1',
      title: 'Balcony Railing Blood-Drop & Oxidation Report',
      summary:
        'Lab oxidation testing on a microscopic blood speck on the terrace door handle dates the transfer to 11:28 PM (+/- 4 min), eight minutes before Mercer’s elevator swipe—matching a gloved hand exiting via the freight lift.',
      impactNote: 'Drops right before Closing: forces Prosecution to explain the 11:28 PM exit trace.',
    },
    hiddenTruth:
      'Mercer genuinely embezzled $3.8M and went to the penthouse to threaten Vance—but Elena Vance arrived first via the freight lift at 11:25 PM after discovering Arthur planned to divorce her penniless, shot him with Mercer’s spare pistol from the safe, and framed her partner.',
  },
  {
    id: 'arsenic-champagne',
    docketNumber: '26-CR-214',
    title: 'State v. Holloway: The Potassium Cyanide Toast',
    category: 'Homicide by Poisoning',
    tone: 'Criminal',
    difficulty: 'Complex',
    publicSummary:
      'Art philanthropist Victor Holloway collapsed and died 12 minutes after sipping vintage champagne at his 60th-birthday dinner. His disinherited niece Clara Holloway uncorked and carried his crystal flute from the butler’s pantry, while potassium cyanide residue was found in the kitchen trash.',
    claimOrCharge: 'First-Degree Murder by Poison (Model Penal Code § 210.2)',
    reliefSought: 'Murder Conviction & Criminal Forfeiture of Estate Claim',
    statutes: [
      {
        code: 'Model Penal Code § 210.2',
        title: 'Criminal Homicide — Purposeful or Knowing',
        summary:
          'Homicide constitutes murder when committed purposely or knowingly. Poisoning by stealth satisfies malice aforethought once intentional administration is proven.',
      },
      {
        code: '18 U.S.C. § 1365(a)',
        title: 'Consumer Product / Beverage Tampering',
        summary:
          'Prohibits knowingly tainting any consumable beverage with reckless disregard for human life or intent to cause death.',
      },
      {
        code: 'Probate Slayer Rule (§ 2-803)',
        title: 'Disqualification of Killer from Inheritance',
        summary:
          'A person who feloniously and intentionally kills the decedent forfeits all benefits under a will or trust.',
      },
    ],
    witnesses: [
      {
        id: 'w-cyanide-1',
        name: 'Dr. Priya Nair',
        role: 'State Forensic Toxicologist',
        side: 'plaintiff',
        publicSummary: 'Analyzed the victim’s crystal flute, the champagne bottle, and the pantry trash.',
        directTestimony:
          'Victor’s blood contained 6.4 mg/L potassium cyanide—triple a lethal dose. The crystal flute tested strongly positive for cyanide, yet the remaining liquid inside the uncorked champagne bottle tested completely clean.',
        crossExamHook:
          'If the bottle was clean, the poison had to be coated inside the chilled glass BEFORE pouring—meaning anyone with access to the freezer tray 30 minutes earlier could have laced the rim.',
      },
      {
        id: 'w-cyanide-2',
        name: 'Henri Laurent',
        role: 'Estate Private Sommelier',
        side: 'neutral',
        publicSummary: 'Chilled the birthday crystal flutes in the pantry freezer at 7:30 PM before stepping outside.',
        directTestimony:
          'I set Victor’s etched gold-rim flute on the top freezer rack at 7:30 PM. Clara entered the pantry at 8:05 PM, poured the champagne, and handed Victor his glass.',
        crossExamHook:
          'Laurent owes $410,000 in illicit wine-futures debt to Victor’s rival gallery owner—and Victor threatened to fire and report him for cellar substitution fraud that very afternoon.',
      },
      {
        id: 'w-cyanide-3',
        name: 'Sofia Holloway',
        role: 'Family Estate Attorney',
        side: 'defense',
        publicSummary: 'Drafted Victor’s revised will earlier that day and attended the dinner.',
        directTestimony:
          'Victor did sign a codicil at 4:00 PM cutting Clara’s share from $14M to $250,000, which upset her—but Clara told me at 7:50 PM she planned to contest it peacefully in probate court, not harm her uncle.',
        crossExamHook:
          'Under the prior 2022 will, Clara got $14M; under the new 4:00 PM codicil, a secret restoration charity run by Sommelier Henri Laurent’s brother receives $4M.',
      },
    ],
    plaintiff: {
      partyLabel: 'Prosecution',
      clientName: 'State Attorney Marcus Vance',
      objective:
        'Prove Clara Holloway laced her uncle’s private champagne glass with cyanide-laced silver-etching compound out of rage over losing a $14 million inheritance.',
      confidentialFacts: [
        'At 4:15 PM, Victor told Clara he was replacing her $14M bequest with a $250k stipend; guests overheard Clara say, "You won’t live to file that paper."',
        'Clara works as an antique silver conservator and keeps potassium cyanide salts in her studio kit.',
        'At 8:05 PM, Clara was alone in the butler’s pantry for four minutes pouring Victor’s special flute.',
        'A crumpled paper towel laced with trace cyanide was found under coffee grounds in the pantry bin.',
      ],
      vulnerability:
        'Waitstaff saw Sommelier Henri Laurent holding the chilled flutes with latex gloves at 7:45 PM, and the champagne bottle itself tested negative for poison.',
      exhibits: [
        {
          id: 'p-cyn-1',
          code: 'Exhibit P-1',
          title: 'Revised Codicil & Witnessed Threat (4:15 PM)',
          summary:
            'Notarized afternoon will change cutting Clara by $13.75M, paired with waiter testimony quoting Clara: "You won’t live to file that paper."',
          tacticalNote: 'Classic motive plus direct verbal threat four hours before death.',
        },
        {
          id: 'p-cyn-2',
          code: 'Exhibit P-2',
          title: 'Conservator Studio Chemical Inventory',
          summary:
            'Receipt and studio log confirming Clara purchased 250g potassium cyanide electroplating salts six months prior.',
          tacticalNote: 'Proves rare poison access unique to Clara’s profession.',
        },
        {
          id: 'p-cyn-3',
          code: 'Exhibit P-3',
          title: 'Pantry Trash Cyanide Paper Towel',
          summary:
            'Damp paper towel stuffed beneath coffee grounds in the butler’s pantry bearing cyanide crystals and Clara’s lipstick smudge from tasting sauce.',
          tacticalNote: 'Devastating physical link inside the pantry.',
        },
      ],
      wildcard: {
        id: 'wc-p-cyanide',
        title: 'Subpoena the Butler’s Pantry Motion Sensor',
        category: 'Surprise Evidence',
        description:
          'Present pantry smart-light logs showing Clara lingered in the unlit pantry for 3 minutes 40 seconds after everyone left.',
        effectText: 'Motion sensor timeline entered (+30s argument boost).',
        bonusSeconds: 30,
      },
    },
    defense: {
      partyLabel: 'Defense Counsel',
      clientName: 'Clara Holloway (Defendant)',
      objective:
        'Show Clara was framed using her own workshop towel, and point to Sommelier Henri Laurent—who had financial motive, access to the chilled glass before 8:00 PM, and a clean bottle defense.',
      confidentialFacts: [
        'Clara brought a small silver pocket-watch gift box wrapped in studio tissue—meaning cyanide dust on a paper towel could be cross-contamination or planted from her coat pocket.',
        'The champagne bottle itself tested clean; forensic glass swabbing showed dried white residue crystallized BEFORE warm liquid hit the bottom of the flute.',
        'Henri Laurent wore black latex kitchen gloves at 7:45 PM even though he never wears gloves to serve wine.',
        'Victor had discovered Laurent sold off $410,000 of authentic vintage Bordeaux and replaced them with counterfeit labels.',
      ],
      vulnerability:
        'Clara’s own fingerprints are the ONLY bare prints on the fatal crystal flute, and she did shout the impulsive threat at 4:15 PM.',
      exhibits: [
        {
          id: 'd-cyn-1',
          code: 'Exhibit D-1',
          title: 'Clean Bottle vs. Frosted Glass Crystal Report',
          summary:
            'Lab report confirms zero poison in the champagne bottle, and crystal drying rings at the bottom of the flute—meaning the poison dried in the freezer BEFORE 8:00 PM.',
          tacticalNote: 'Proves the glass was laced earlier than Clara’s 8:05 PM pour.',
        },
        {
          id: 'd-cyn-2',
          code: 'Exhibit D-2',
          title: 'Cellar Audit & Counterfeit Wine Ledger',
          summary:
            'Private appraiser note found on Victor’s desk flagging $410,000 of fake Bordeaux stocked by Henri Laurent, marked "Call Police Monday."',
          tacticalNote: 'Gives Sommelier Henri Laurent an overwhelming motive to silence Victor.',
        },
        {
          id: 'd-cyn-3',
          code: 'Exhibit D-3',
          title: 'Kitchen Hallway Photo (7:44 PM)',
          summary:
            'Guest candid photo showing Laurent standing by the freezer wearing nitrile gloves while carrying Victor’s distinct gold-rim glass.',
          tacticalNote: 'Places the second suspect with gloves and the exact glass.',
        },
      ],
      wildcard: {
        id: 'wc-d-cyanide',
        title: 'Summon Sommelier Laurent to the Stand',
        category: 'Witness Summons',
        description:
          'Put Prosecution on the Hot Seat to explain why Henri Laurent wore nitrile gloves at 7:44 PM handling Victor’s private glass.',
        effectText: 'Hot Seat triggered against Prosecution for 2 rapid questions!',
        summonHotSeat: true,
      },
    },
    judge: {
      legalStandard: 'Beyond a Reasonable Doubt (Model Penal Code § 210.2)',
      standardExplanation:
        'The State must prove Clara Holloway intentionally poisoned the flute. A credible alternate perpetrator with equal opportunity and motive creates reasonable doubt.',
      criteria: [
        {
          id: 'poison-timing',
          label: 'Timing of Glass Contamination',
          explanation: 'Did Clara lace the glass at 8:05 PM, or was it laced earlier in the freezer?',
        },
        {
          id: 'access-motive',
          label: 'Exclusive Motive & Chemical Access',
          explanation: 'Does the cyanide studio towel outweigh Henri Laurent’s counterfeit wine motive?',
        },
        {
          id: 'doubt-check',
          label: 'Reasonable Doubt Standard',
          explanation: 'Has the State eliminated Henri Laurent as a plausible killer?',
        },
      ],
      benchQuestions: [
        'Ask Prosecution why cyanide crystals were dried onto the frozen glass if Clara supposedly stirred it in at 8:05 PM.',
        'Ask Defense how Clara’s lipstick-stained paper towel with cyanide ended up buried under coffee grounds in the pantry.',
        'Weigh whether Clara’s angry 4:15 PM threat was literal intent or heat-of-the-moment bitterness.',
      ],
      rulingOptions: {
        plaintiffWin: [
          'Guilty — First-Degree Murder by Poisoning',
          'Guilty — Murder & Probate Slayer Disqualification',
        ],
        defenseWin: [
          'Not Guilty — Acquitted (Reasonable Doubt / Alternate Suspect)',
          'Not Guilty — Forensic Timing Fails Beyond Reasonable Doubt',
        ],
      },
    },
    lateDiscovery: {
      code: 'Court Exhibit C-1',
      title: 'Freezer Tray Condensation & Latex Fragment',
      summary:
        'A torn fingertip of black nitrile glove—matching Henri Laurent’s 7:44 PM glove box—was recovered frozen beneath the ice-tray liner directly under Victor’s gold-rim flute, carrying trace potassium cyanide.',
      impactNote: 'Unseals before Closing: ties the gloved freezer prep directly to the poison.',
    },
    hiddenTruth:
      'Sommelier Henri Laurent stole silver-cleaning cyanide from Clara’s unlocked coat pocket in the foyer, laced Victor’s chilled flute while wearing nitrile gloves at 7:44 PM to cover his $410k cellar fraud, and planted the towel in the bin!',
  },
  {
    id: 'harbor-self-defense',
    docketNumber: '26-CR-309',
    title: 'State v. Morales: Midnight at Harbor Warehouse 9',
    category: 'Murder vs. Self-Defense',
    tone: 'Criminal',
    difficulty: 'Complex',
    publicSummary:
      'Dock supervisor Ray Morales fatally struck union inspector Danny Cruz with a steel pry-bar inside darkened Warehouse 9 at 1:15 AM. Morales claims Cruz ambushed him with a pipe wrench in the dark; prosecutors say Morales lured Cruz there to bury a cargo-bribe audit.',
    claimOrCharge: 'Second-Degree Murder vs. Justifiable Homicide (Cal. Penal Code § 197)',
    reliefSought: 'Second-Degree Murder Conviction (15-to-Life) vs. Complete Acquittal',
    statutes: [
      {
        code: 'Cal. Penal Code § 188 / Second-Degree',
        title: 'Second-Degree Murder (Implied Malice)',
        summary:
          'Intentional killing without premeditation, or an intentional act whose natural consequences are dangerous to human life performed with conscious disregard.',
      },
      {
        code: 'Cal. Penal Code § 197(3)',
        title: 'Justifiable Homicide (Self-Defense)',
        summary:
          'Homicide is justifiable when committed in lawful defense of oneself against an imminent threat of death or great bodily injury, using only force reasonably necessary.',
      },
      {
        code: 'CALCRIM No. 505 / Burden Shift',
        title: 'Prosecution Disproof of Self-Defense',
        summary:
          'Once credible evidence of self-defense appears, the State bears the burden of proving beyond a reasonable doubt that the defendant did NOT act in lawful self-defense.',
      },
    ],
    witnesses: [
      {
        id: 'w-harbor-1',
        name: 'Officer Trey Dawson',
        role: 'Harbor Patrol First Responder',
        side: 'plaintiff',
        publicSummary: 'Arrived 4 minutes after Morales’s 911 call and photographed the warehouse floor.',
        directTestimony:
          'Cruz was face-down near the west exit door with a heavy 18-inch pipe wrench lying four feet away near a forklift. Morales had a bruised forearm and dropped the pry-bar by the office desk.',
        crossExamHook:
          'The west exit door was deadbolted from the INSIDE—so Cruz wasn’t blocked from leaving, OR someone didn’t want anyone walking in.',
      },
      {
        id: 'w-harbor-2',
        name: 'Dr. Samuel Okafor',
        role: 'Forensic Pathologist',
        side: 'neutral',
        publicSummary: 'Examined the fatal skull fracture and defensive bruises on both men.',
        directTestimony:
          'Cruz suffered two heavy blunt-force blows: first a glancing blow to the left shoulder while facing Morales, followed 1–2 seconds later by a fatal blow to the back-right skull while turning away.',
        crossExamHook:
          'A fatal second blow while the victim is turning away raises whether the imminent threat had already ended—turning lawful self-defense into excessive force.',
      },
      {
        id: 'w-harbor-3',
        name: 'Carla Reyes',
        role: 'Port Night Dispatch Clerk',
        side: 'defense',
        publicSummary: 'Logged gate entry cards and received radio chatter before the confrontation.',
        directTestimony:
          'Cruz actually punched into Gate B at 12:52 AM using a borrowed contractor badge, and asked me where Morales’s office keys were kept without telling Morales he was coming.',
        crossExamHook:
          'Yet Morales had sent Cruz an encrypted text at 11:40 PM reading: "Meet me inside 9 after midnight if you want the manifest."',
      },
    ],
    plaintiff: {
      partyLabel: 'Prosecution',
      clientName: 'State Prosecutor Elena Ortiz',
      objective:
        'Prove beyond a reasonable doubt that Morales lured Cruz to Warehouse 9 over bribe allegations and struck a second lethal blow as Cruz was turning away to flee.',
      confidentialFacts: [
        'Danny Cruz had drafted a federal customs complaint naming Morales in a $90,000 container kickback ring.',
        'Morales texted Cruz at 11:40 PM: "Meet me inside 9 after midnight if you want the manifest."',
        'Forensic pathology confirms two blows—and the fatal skull strike hit the BACK-RIGHT of Cruz’s head as he was angled toward the exit.',
        'The warehouse breaker switch had been flipped OFF two minutes before Cruz walked in.',
      ],
      vulnerability:
        'Cruz did arrive carrying an 18-inch steel wrench from his truck and left a deep radial bruise across Morales’s left forearm.',
      exhibits: [
        {
          id: 'p-harb-1',
          code: 'Exhibit P-1',
          title: 'Whistleblower Bribe Draft & 11:40 PM Text',
          summary:
            'Shows Cruz was reporting Morales’s $90k kickback scheme, followed by Morales’s text summoning Cruz after midnight.',
          tacticalNote: 'Rebuts "surprise ambush" by proving Morales arranged the meeting.',
        },
        {
          id: 'p-harb-2',
          code: 'Exhibit P-2',
          title: 'Autopsy Impact Angle Report',
          summary:
            'Documents first impact on the front shoulder and second fatal blow to the rear skull as Cruz turned toward the door.',
          tacticalNote: 'Destroys pure self-defense if the second strike hit a retreating man.',
        },
        {
          id: 'p-harb-3',
          code: 'Exhibit P-3',
          title: 'Breaker Panel Log (1:11 AM)',
          summary:
            'Warehouse main lights were manually tripped off inside the office 4 minutes before the 911 call.',
          tacticalNote: 'Points to a deliberate dark-room trap.',
        },
      ],
      wildcard: {
        id: 'wc-p-harbor',
        title: 'Play the 911 Dispatch Recording',
        category: 'Surprise Evidence',
        description:
          'Reveal Morales waited 6 minutes after the fatal strike before dialing 911—calling an associate first.',
        effectText: '6-minute 911 delay admitted (+30s argument boost).',
        bonusSeconds: 30,
      },
    },
    defense: {
      partyLabel: 'Defense Counsel',
      clientName: 'Ray Morales (Defendant)',
      objective:
        'Establish lawful self-defense under § 197: Cruz swung an 18-inch pipe wrench in pitch darkness, shattering Morales’s forearm brace, forcing a split-second survival reaction.',
      confidentialFacts: [
        'Morales has severe carpal-tunnel pain and left the warehouse lights off because a blown transformer tripped the breaker earlier during a storm—NOT from flipping a switch.',
        'Cruz swung the 18-inch pipe wrench first, leaving a 4-inch hematoma on Morales’s blocking left forearm.',
        'In pitch dark within 2 seconds of being struck, Morales grabbed a nearby pry-bar and swung twice without knowing Cruz had pivoted.',
        'Morales stayed on scene, rendered CPR, and surrendered immediately to Officer Dawson.',
      ],
      vulnerability:
        'Morales dialed his union boss for 40 seconds before hanging up and calling 911—and lied initially about texting Cruz at 11:40 PM.',
      exhibits: [
        {
          id: 'd-harb-1',
          code: 'Exhibit D-1',
          title: 'ER Forearm Hematoma & X-Ray (2:10 AM)',
          summary:
            'Hospital trauma photo showing a linear pipe-wrench defensive bruise across Morales’s left ulna consistent with blocking an overhead swing.',
          tacticalNote: 'Objective medical proof that Cruz swung first.',
        },
        {
          id: 'd-harb-2',
          code: 'Exhibit D-2',
          title: '18-Inch Wrench with Cruz’s Gloves',
          summary:
            'Pipe wrench recovered 4 feet from Cruz lacked any warehouse tool-tag—matching Cruz’s personal pickup toolbox.',
          tacticalNote: 'Proves Cruz brought his own weapon into the warehouse.',
        },
        {
          id: 'd-harb-3',
          code: 'Exhibit D-3',
          title: 'Gate B Badge & Storm Surge Log',
          summary:
            'Shows Cruz snuck in on a borrowed contractor badge while the dock grid logged two voltage surges prior to 1:11 AM.',
          tacticalNote: 'Supports accidental outage and covert entry by Cruz.',
        },
      ],
      wildcard: {
        id: 'wc-d-harbor',
        title: 'Cross-Examine First Responder Dawson',
        category: 'Witness Summons',
        description:
          'Force Prosecution onto the Hot Seat to reconcile Morales’s documented defensive forearm injury with a "planned ambush."',
        effectText: 'Hot Seat triggered against Prosecution for 2 rapid questions!',
        summonHotSeat: true,
      },
    },
    judge: {
      legalStandard: 'Beyond a Reasonable Doubt (Including Disproof of Self-Defense § 197)',
      standardExplanation:
        'Even if Morales caused Cruz’s death, the Judge must acquit unless the State proves beyond a reasonable doubt that Morales did NOT reasonably believe he faced imminent deadly force—or used excessive force after the threat ended.',
      criteria: [
        {
          id: 'initial-aggressor',
          label: 'Who Initiated Deadly Force',
          explanation: 'Did Cruz ambush with his truck wrench, or did Morales set a dark trap?',
        },
        {
          id: 'proportionality',
          label: 'Proportional & Ongoing Threat',
          explanation: 'Was the second skull strike a split-second dark-room swing or a blow to a fleeing victim?',
        },
        {
          id: 'credibility-harbor',
          label: 'Post-Incident Conduct',
          explanation: 'Does the 6-minute delay before calling 911 prove guilt or shock?',
        },
      ],
      benchQuestions: [
        'Ask Prosecution why an ambush planner would let Cruz hit his own forearm with a 4-pound pipe wrench first.',
        'Ask Defense why Morales called his union boss before calling 911 while Cruz lay bleeding.',
        'Probe whether two blows within 1.5 seconds in pitch dark can legally be separated into "excessive force."',
      ],
      rulingOptions: {
        plaintiffWin: [
          'Guilty — Second-Degree Murder (Excessive Force / Retreating Victim)',
          'Guilty — Voluntary Manslaughter (Imperfect Self-Defense)',
        ],
        defenseWin: [
          'Not Guilty — Justifiable Homicide (Lawful Self-Defense § 197)',
          'Not Guilty — State Failed to Disprove Self-Defense',
        ],
      },
    },
    lateDiscovery: {
      code: 'Court Exhibit C-1',
      title: 'Warehouse Motion-Light Micro-Chip Cache',
      summary:
        'Forensic readout from the office breaker confirms the breaker lever was manually pushed to OFF—yet Cruz’s wrench scraped paint off the concrete beam 0.8 seconds BEFORE the pry-bar left its rack.',
      impactNote: 'Unseals before Closing: both the manual blackout AND Cruz swinging first are true.',
    },
    hiddenTruth:
      'Morales DID flip the lights off hoping to scare Cruz out of turning over the bribe folder—but Cruz came armed with a pipe wrench, swung wildly in the dark at Morales’s arm, and Morales fatally struck back in two panicked seconds.',
  },
  {
    id: 'foggy-bridge-hitrun',
    docketNumber: '26-CR-418',
    title: 'People v. Sato: The Hit-and-Run on Foggy Bridge',
    category: 'Vehicular Manslaughter',
    tone: 'Criminal',
    difficulty: 'Standard',
    publicSummary:
      'Cyclist Leo Park was fatally struck on Crestview Bridge at 10:50 PM in heavy coastal fog. Surgeon Dr. Kenji Sato’s silver sedan was found in his driveway two miles away with a shattered right headlight and Park’s jacket fibers, and Sato blew 0.09% BAC at 12:20 AM.',
    claimOrCharge: 'Gross Vehicular Manslaughter While Intoxicated (Cal. Penal Code § 191.5)',
    reliefSought: 'Felony Manslaughter & Hit-and-Run Conviction (4–10 Years)',
    statutes: [
      {
        code: 'Cal. Penal Code § 191.5(a)',
        title: 'Gross Vehicular Manslaughter While Intoxicated',
        summary:
          'Unlawful killing of a human being without malice aforethought while driving under the influence (0.08%+ BAC) and committing an unlawful act with gross negligence.',
      },
      {
        code: 'Cal. Vehicle Code § 20001',
        title: 'Felony Hit-and-Run',
        summary:
          'Driver involved in an injury or fatal collision must immediately stop at the scene, render reasonable aid, and report to police.',
      },
      {
        code: 'Rising Blood Alcohol Doctrine',
        title: 'Post-Driving Consumption Defense',
        summary:
          'A breath test taken 90 minutes after driving only proves intoxication AT THE WHEEL if the State disproves credible post-collision drinking at home.',
      },
    ],
    witnesses: [
      {
        id: 'w-sato-1',
        name: 'Sgt. Hannah Brooks',
        role: 'Traffic Homicide Reconstructionist',
        side: 'plaintiff',
        publicSummary: 'Measured skid marks, fog visibility, and debris scatter on Crestview Bridge.',
        directTestimony:
          'There were zero brake skid marks prior to impact, indicating the driver was traveling at least 52 mph in a 35 mph fog zone and failed to react before striking Park’s rear tire.',
        crossExamHook:
          'Park’s bicycle was matte black with an uncharged dead tail-light battery—and Brooks’s own visibility test showed unlit objects appeared at under 35 feet in that fog.',
      },
      {
        id: 'w-sato-2',
        name: 'Toby Vance',
        role: 'Bridge Toll Booth Attendant',
        side: 'neutral',
        publicSummary: 'Worked the east toll kiosk 400 yards past the impact site at 10:50 PM.',
        directTestimony:
          'I heard a loud crack in the fog around 10:50 PM, and fifteen seconds later a silver sedan rolled past my booth at 25 mph with its right headlight dark. I couldn’t see who was inside because of tinted glass.',
        crossExamHook:
          'Wait—if the driver was going 25 mph past the booth 15 seconds later, why did the driver hesitate and nearly pull over at the shoulder before speeding off?',
      },
      {
        id: 'w-sato-3',
        name: 'Maya Sato',
        role: 'Defendant’s 19-Year-Old Daughter',
        side: 'defense',
        publicSummary: 'Lives at home with Dr. Sato and says she saw him pour whiskey immediately upon arriving.',
        directTestimony:
          'Dad came through the front door at 10:58 PM shaking violently, said he hit a deer or bollard on the bridge in zero fog visibility, and drank two neat pours of bourbon in front of me before police knocked at midnight.',
        crossExamHook:
          'Maya’s own college parking pass was tucked inside the sedan’s driver-side visor—and her sneakers were drying by the garage heater at 12:15 AM.',
      },
    ],
    plaintiff: {
      partyLabel: 'Prosecution',
      clientName: 'Assistant DA Rachel Kim',
      objective:
        'Prove Dr. Sato drove home intoxicated from a hospital retirement dinner, struck Leo Park at 52 mph without braking, and invented post-driving whiskey to mask his 0.09% BAC.',
      confidentialFacts: [
        'Credit card receipt from Harbour Steakhouse shows Dr. Sato paid for three neat scotches between 8:15 PM and 10:25 PM before driving across Crestview Bridge.',
        'Car telemetry shows 52 mph with zero pre-impact braking in a posted 35 mph fog-warning zone.',
        'Sato never called 911 or Animal Control about hitting "a deer"—instead he backed the car nose-in against the garage door.',
        'Sato’s breathalyzer at 12:20 AM was 0.09%, and his blood serum ethanol curve fits heavy drinking BEFORE 10:50 PM.',
      ],
      vulnerability:
        'Cyclist Leo Park’s rear LED tail light had a completely dead battery, and no witness saw Sato personally behind the wheel on the bridge.',
      exhibits: [
        {
          id: 'p-sato-1',
          code: 'Exhibit P-1',
          title: 'Steakhouse Bar Tab (8:15–10:25 PM)',
          summary:
            'Signed receipt showing three double scotches billed to Dr. Kenji Sato 25 minutes before the fatal bridge collision.',
          tacticalNote: 'Destroys the "I was completely sober while driving" claim.',
        },
        {
          id: 'p-sato-2',
          code: 'Exhibit P-2',
          title: 'Onboard Telemetry & Zero-Brake Log',
          summary:
            'Sedan black box logged 52 mph in a 35 mph zone with zero ABS engagement before impact.',
          tacticalNote: 'Proves gross negligence regardless of the cyclist’s light.',
        },
        {
          id: 'p-sato-3',
          code: 'Exhibit P-3',
          title: 'Jacket Fiber & Shattered Glass Match',
          summary:
            'Forensic lab matched nylon fibers from Leo Park’s windbreaker embedded in Sato’s right grille.',
          tacticalNote: 'Indisputably ties this vehicle to the fatal impact.',
        },
      ],
      wildcard: {
        id: 'wc-p-sato',
        title: 'Toxicology Back-Calculation Chart',
        category: 'Surprise Evidence',
        description:
          'Introduce metabolic elimination math proving 0.09% at 12:20 AM—paired with three scotches at dinner—puts Sato at ~0.11% on the bridge.',
        effectText: 'Retrograde BAC chart admitted (+30s argument boost).',
        bonusSeconds: 30,
      },
    },
    defense: {
      partyLabel: 'Defense Counsel',
      clientName: 'Dr. Kenji Sato (Defendant)',
      objective:
        'Show zero visibility + an unlit black-clad cyclist made impact unavoidable without gross negligence, and invoke the Rising BAC defense plus reasonable doubt on intoxication.',
      confidentialFacts: [
        'Sato ordered three drinks for a 4-person table at the retirement dinner—he sipped less than one himself and drank water before leaving.',
        'At 10:58 PM in shock at home, Sato genuinely drank two doubles of bourbon in front of Maya before officers arrived at 12:05 AM.',
        'Crestview Bridge fog lights were out on Span 3 that night, and Leo Park wore all-black rain gear with a dead rear bike light.',
        'The car’s pedestrian-alert radar logged an error fault ("Sensor Obscured by Dense Fog") four minutes before the bridge.',
      ],
      vulnerability:
        'Driving 52 mph through fog with a fog-obscured radar warning—and failing to stop or call police after hearing a loud smash—still looks reckless.',
      exhibits: [
        {
          id: 'd-sato-1',
          code: 'Exhibit D-1',
          title: 'Dead Bike Light & Bridge Lamp Outage Log',
          summary:
            'Confirms Park’s rear light battery was 0V and three overhead bridge lamps on Span 3 were burned out.',
          tacticalNote: 'Shows even a sober driver could not see an unlit cyclist in dense fog.',
        },
        {
          id: 'd-sato-2',
          code: 'Exhibit D-2',
          title: 'Itemized Dinner Split & Waiter Statement',
          summary:
            'Table of four shared the bar tab; waiter confirms Sato drank sparkling water for the final 45 minutes.',
          tacticalNote: 'Neutralizes the Steakhouse bar tab exhibit.',
        },
        {
          id: 'd-sato-3',
          code: 'Exhibit D-3',
          title: 'Sworn Witness Statement — Maya Sato',
          summary:
            'Testifies she watched her father pour and drink two neat glasses of bourbon at 11:02 PM in the kitchen.',
          tacticalNote: 'Grounds the Rising Blood Alcohol defense under oath.',
        },
      ],
      wildcard: {
        id: 'wc-d-sato',
        title: 'Put Sgt. Brooks on the Hot Seat',
        category: 'Witness Summons',
        description:
          'Challenge Prosecution on how any driver could brake within 35 feet of visibility in unlit Span 3 fog.',
        effectText: 'Hot Seat triggered against Prosecution for 2 rapid questions!',
        summonHotSeat: true,
      },
    },
    judge: {
      legalStandard: 'Beyond a Reasonable Doubt (Cal. Penal Code § 191.5 & VC § 20001)',
      standardExplanation:
        'Judge may convict on Gross Vehicular Manslaughter While Intoxicated, or acquit on DUI manslaughter while weighing Hit-and-Run separately based on whether Sato knew he struck a person or property.',
      criteria: [
        {
          id: 'bac-driving',
          label: 'Intoxicated at the Wheel',
          explanation: 'Did the State disprove post-collision home drinking beyond reasonable doubt?',
        },
        {
          id: 'gross-neg',
          label: 'Gross Negligence vs. Unlit Hazard',
          explanation: 'Was driving 52 mph in Span 3 fog grossly negligent despite the unlit cyclist?',
        },
        {
          id: 'hit-run',
          label: 'Knowing Hit-and-Run (VC § 20001)',
          explanation: 'Did the driver know or reasonably suspect a person/property was hit and flee?',
        },
      ],
      benchQuestions: [
        'Ask Defense why a trauma surgeon who thought he hit something at 52 mph didn’t pull over for 15 seconds or call police.',
        'Ask Prosecution why the shared table tab proves Sato personally drank all three scotches.',
        'Probe Maya Sato’s wet sneakers and college pass inside the car—was Kenji covering for someone or himself?',
      ],
      rulingOptions: {
        plaintiffWin: [
          'Guilty — Gross Vehicular Manslaughter & Felony Hit-and-Run',
          'Guilty — Felony Hit-and-Run Only (Acquitted on DUI)',
        ],
        defenseWin: [
          'Not Guilty — Acquitted (Unavoidable Fog Hazard & Rising BAC Doubt)',
          'Not Guilty — State Failed to Prove Intoxication at Time of Impact',
        ],
      },
    },
    lateDiscovery: {
      code: 'Court Exhibit C-1',
      title: 'Garage Keyfob & Seat-Memory Telemetry',
      summary:
        'Car telemetry reveals Driver Profile #1 (Kenji Sato’s seat height) drove at 10:50 PM, AND confirms the vehicle paused for 11 seconds right past the toll booth before accelerating home.',
      impactNote: 'Unseals before Closing: eliminates the "daughter drove" theory and spotlights the 11-second pause.',
    },
    hiddenTruth:
      'Dr. Sato WAS driving (around 0.05% BAC—under the limit—from one dinner scotch), sped recklessly at 52 mph in zero-fog visibility, hit the unlit cyclist, panicked after pausing 11 seconds, and drank two neat bourbons at home to steady his nerves—pushing him over 0.08% by midnight!',
  },
  {
    id: 'arson-felony-murder',
    docketNumber: '26-CR-522',
    title: 'People v. Sterling: The Antiques Shop Arson Murder',
    category: 'Felony Murder & Arson',
    tone: 'Criminal',
    difficulty: 'Complex',
    publicSummary:
      'A 3:00 AM four-alarm fire destroyed Sterling Antiques, killing 62-year-old night watchman Gabe Miller from smoke inhalation. Owner Evelyn Sterling had tripled her fire policy 19 days earlier and hauled her late mother’s prized paintings home that Sunday.',
    claimOrCharge: 'Felony Murder & First-Degree Arson (Model Penal Code § 210.2 & 18 U.S.C. § 844)',
    reliefSought: 'Felony Murder Conviction (25-to-Life) & Arson Penalty',
    statutes: [
      {
        code: 'Model Penal Code § 210.2(1)(b)',
        title: 'Felony Murder Rule',
        summary:
          'Criminal homicide constitutes murder when committed recklessly under circumstances manifesting extreme indifference, or during the commission of an inherently dangerous felony such as Arson.',
      },
      {
        code: '18 U.S.C. § 844(i) / Arson',
        title: 'Malicious Burning of Commercial Structure',
        summary:
          'Willfully and maliciously setting fire to a building. Under felony murder, even an unintended death of a watchman inside makes the arsonist liable for murder.',
      },
      {
        code: 'Accidental Electrical Cause Standard',
        title: 'Corpus Delicti of Arson',
        summary:
          'Prosecution must exclude accidental electrical or spontaneous combustion causes before convicting on circumstantial financial motive.',
      },
    ],
    witnesses: [
      {
        id: 'w-arson-1',
        name: 'Chief Mateo Cruz',
        role: 'Fire Marshal & Arson Investigator',
        side: 'plaintiff',
        publicSummary: 'Examined burn patterns in the back restoration room and alarm wiring.',
        directTestimony:
          'Two separate ignition points were found—one beside the varnish shelf and one under the accounting file cabinet—with petroleum accelerant signatures and an unlatched sprinkler shutoff valve.',
        crossExamHook:
          'Varnish shops naturally store mineral spirits and linseed oil rags—and spontaneous combustion of boiled linseed oil rags mimics petroleum signatures in older lab tests.',
      },
      {
        id: 'w-arson-2',
        name: 'Owen Shaw',
        role: 'Commercial Insurance Underwriter',
        side: 'neutral',
        publicSummary: 'Approved Sterling’s policy increase from $250,000 to $750,000 nineteen days before the fire.',
        directTestimony:
          'Ms. Sterling requested a $750k replacement rider on November 11—nearly triple her prior $250k coverage—citing "new French estate inventory" that had not yet arrived in customs.',
        crossExamHook:
          'Shaw’s own inspection firm appraised the building’s historic timber ceiling at $700k and actually recommended she raise coverage to avoid a co-insurance penalty.',
      },
      {
        id: 'w-arson-3',
        name: 'Hannah Miller',
        role: 'Victim’s Sister & Shop Bookkeeper',
        side: 'defense',
        publicSummary: 'Worked part-time keeping Sterling’s ledger and knew Gabe’s nightly routine.',
        directTestimony:
          'Evelyn adored Gabe—she paid his hospital bills last winter and explicitly texted him at 8:00 PM to stay home because the antique radiator was acting up, though Gabe came in anyway to sleep off an argument at home.',
        crossExamHook:
          'Even if Evelyn warned Gabe to stay home, setting fire to a commercial block in an urban row still triggers Felony Murder if anyone dies inside.',
      },
    ],
    plaintiff: {
      partyLabel: 'Prosecution',
      clientName: 'State Prosecutor Marcus Vance',
      objective:
        'Prove Evelyn Sterling staged an insurance arson—tripling coverage, evacuating sentimental heirlooms, shutting the sprinkler valve, and igniting two spots—causing Gabe Miller’s death.',
      confidentialFacts: [
        'Sterling Antiques was $140,000 behind on commercial mortgage payments with foreclosure notice due December 5.',
        'Sterling moved four irreplaceable family portraits and her dog’s crate out of the upstairs loft on Sunday afternoon.',
        'The basement sprinkler main valve was manually cranked shut with a red wheel lock.',
        'Two distinct fire origins (varnish rack and file cabinet) show intentional multi-point ignition.',
      ],
      vulnerability:
        'Sterling texted Gabe Miller at 8:00 PM offering him a paid night off ("Take tonight off, heaters are noisy"), and no security camera shows Sterling near the shop after 7:15 PM.',
      exhibits: [
        {
          id: 'p-ars-1',
          code: 'Exhibit P-1',
          title: 'Foreclosure Notice & $750k Policy Rider',
          summary:
            'Pairs an imminent Dec 5 foreclosure letter with Sterling’s 3x insurance coverage increase 19 days before the blaze.',
          tacticalNote: 'Establishes overwhelming financial desperation and motive.',
        },
        {
          id: 'p-ars-2',
          code: 'Exhibit P-2',
          title: 'Fire Marshal Two-Origin & Valve Report',
          summary:
            'Documents two separate burn pools and a manually closed basement sprinkler valve.',
          tacticalNote: 'Kills the "freak electrical accident" defense.',
        },
        {
          id: 'p-ars-3',
          code: 'Exhibit P-3',
          title: 'Sunday Loft Removal Photo',
          summary:
            'Neighbor photo showing Sterling loading her late mother’s paintings and business hard-drives into an SUV 30 hours before the fire.',
          tacticalNote: 'Classic pre-arson asset evacuation.',
        },
      ],
      wildcard: {
        id: 'wc-p-arson',
        title: 'Reveal Unpaid City Sprinkler Citation',
        category: 'Surprise Evidence',
        description:
          'Produce a fire-inspector warning showing Sterling personally held the only padlock key to the basement sprinkler valve cage.',
        effectText: 'Exclusive valve-key evidence admitted (+30s argument boost).',
        bonusSeconds: 30,
      },
    },
    defense: {
      partyLabel: 'Defense Counsel',
      clientName: 'Evelyn Sterling (Defendant)',
      objective:
        'Prove the fire was accidental linseed-rag / faulty-knob-and-tube wiring ignition, the insurance increase was underwriter-advised, and Sterling had an airtight alibi 18 miles away.',
      confidentialFacts: [
        'Sterling took the paintings to a gallery appraisal showcase—documented with a signed consignment receipt—not to hide them from a fire.',
        'The shop’s ancient knob-and-tube wiring in the back hall had tripped three times that week; Sterling called an electrician booked for Wednesday.',
        'Sterling was checked into her sister’s lakeside cabin 18 miles away at 9:30 PM (verified by toll transponder and cabin Wi-Fi login).',
        'A plumber had shut the basement sprinkler valve two weeks earlier to fix a frozen pipe leak and forgot to reopen it.',
      ],
      vulnerability:
        'Why did Sterling ask Gabe to take the night off at 8:00 PM if she wasn’t expecting trouble, and why were there two separate fire spots?',
      exhibits: [
        {
          id: 'd-ars-1',
          code: 'Exhibit D-1',
          title: 'Gallery Appraisal Consignment & Cabin Alibi',
          summary:
            'Signed gallery receipt for the 4 portraits PLUS 9:30 PM highway toll transponder placing Sterling 18 miles away all night.',
          tacticalNote: 'Accounts for the paintings AND gives a physical alibi.',
        },
        {
          id: 'd-ars-2',
          code: 'Exhibit D-2',
          title: 'Booked Electrician Work Order & Plumber Invoice',
          summary:
            'Confirms Sterling scheduled wiring repairs for Wednesday and shows a plumber worked on the basement main valve 12 days prior.',
          tacticalNote: 'Explains both the electrical hazard and the shut sprinkler valve.',
        },
        {
          id: 'd-ars-3',
          code: 'Exhibit D-3',
          title: '8:00 PM Text ("Take the Night Off, Gabe")',
          summary:
            'Shows Sterling cared for Gabe’s comfort during noisy heater repairs—directly contradicting reckless disregard.',
          tacticalNote: 'Humanizes Sterling and challenges intent.',
        },
      ],
      wildcard: {
        id: 'wc-d-arson',
        title: 'Call Fire Marshal Cruz to the Stand',
        category: 'Witness Summons',
        description:
          'Put Prosecution on the Hot Seat to answer whether boiled linseed-oil rags + falling ceiling embers explain "two burn spots."',
        effectText: 'Hot Seat triggered against Prosecution for 2 rapid questions!',
        summonHotSeat: true,
      },
    },
    judge: {
      legalStandard: 'Beyond a Reasonable Doubt (Felony Murder & Arson § 844)',
      standardExplanation:
        'To convict for Felony Murder, the State must prove beyond a reasonable doubt that Sterling intentionally caused the fire (personally or via a hired hand)—and not accidental wiring or spontaneous rag combustion.',
      criteria: [
        {
          id: 'arson-corpus',
          label: 'Intentional Arson vs. Accident',
          explanation: 'Did Prosecution prove willful arson rather than linseed-rag / wiring ignition?',
        },
        {
          id: 'alibi-agency',
          label: 'Personal Involvement / Agency',
          explanation: 'How could Sterling ignite a 3:00 AM blaze while 18 miles away at her sister’s cabin?',
        },
        {
          id: 'felony-death',
          label: 'Liability for Watchman’s Death',
          explanation: 'If arson is proven, Felony Murder applies even if she texted Gabe to stay home.',
        },
      ],
      benchQuestions: [
        'Ask Prosecution how Sterling started a 3:00 AM fire when toll logs place her 18 miles away at 9:30 PM—was there a timer or accomplice?',
        'Ask Defense why two separate burn pools (varnish rack AND file cabinet) happened simultaneously.',
        'Clarify that under Felony Murder, telling a victim to stay home does NOT excuse an arsonist if the victim unexpectedly enters.',
      ],
      rulingOptions: {
        plaintiffWin: [
          'Guilty — Felony Murder & First-Degree Arson',
          'Guilty — Arson Only (No Foreseeable Presence)',
        ],
        defenseWin: [
          'Not Guilty — Acquitted (Accidental Cause Not Excluded)',
          'Not Guilty — Alibi & Plumber Valve Leave Reasonable Doubt',
        ],
      },
    },
    lateDiscovery: {
      code: 'Court Exhibit C-1',
      title: 'Melted Soldering Iron & Burned Timer Plug',
      summary:
        'Sifting beneath the accounting file cabinet recovered a cheap mechanical outlet timer melted to a space-heater cord wired beside a rag-soaked paper stack—set for 2:45 AM.',
      impactNote: 'Drops before Closing: explains how a fire can start at 3:00 AM with an 18-mile alibi!',
    },
    hiddenTruth:
      'Evelyn Sterling DID set up a delayed 2:45 AM outlet-timer fire beside the cabinet to rescue herself from foreclosure, never dreaming Gabe Miller would return after an argument at home and sleep in the back office—making it textbook Felony Murder.',
  },
];
