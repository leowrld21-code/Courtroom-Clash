import type { CaseFile } from '../types/game.ts';
import { MURDER_CRIMINAL_CASES } from './murderCases.ts';
import { CASE_ENRICHMENTS } from './caseEnrichments.ts';

const ORIGINAL_CASES: CaseFile[] = [
  {
    id: 'sourdough-sabotage',
    docketNumber: '26-CV-014',
    title: 'The Sourdough Starter Sabotage',
    category: 'Civil Damages',
    tone: 'Everyday',
    difficulty: 'Standard',
    publicSummary:
      'Artisanal baker Julian Moreau is suing neighboring espresso bar Volt & Velvet after his 42-year-old heirloom sourdough starter, "Henrietta," died overnight in a shared basement prep hallway.',
    claimOrCharge: 'Negligent Destruction of Proprietary Culinary Asset',
    reliefSought: '$4,800 in replacement fermentation losses & specialty flour contracts',
    plaintiff: {
      partyLabel: 'Plaintiff Counsel',
      clientName: 'Julian Moreau (Moreau Hearth Bakery)',
      objective:
        'Prove Volt & Velvet recklessly contaminated the shared prep sink and cooler area, causing irreversible chemical death of the heirloom starter.',
      confidentialFacts: [
        'At 9:40 PM, you saw Volt & Velvet’s night technician carrying an unlabeled 5-gallon jug of commercial descaling acid down to the shared basement sink.',
        'At 6:00 AM, the glass crock containing Henrietta smelled sharply of vinegar and citrus acid, and all wild yeast activity had flatlined.',
        'Three Michelin-listed bistros had pre-ordered 180 loaves for a weekend food festival; you had to refund $3,200 in deposits.',
        'You keep a small frozen backup of Henrietta at home—but it takes 14 days of feeding to revive, and you never told the landlord you stored live cultures in the shared hallway.',
      ],
      vulnerability:
        'Your bakery thermometer logged a 4-hour oven exhaust malfunction at 11:30 PM the same night, raising ambient basement temperatures to 94°F.',
      exhibits: [
        {
          id: 'p-sourdough-1',
          code: 'Exhibit P-1',
          title: 'pH Test Strip Reading (6:15 AM)',
          summary:
            'Shows the dead starter registered pH 2.4—far more acidic than normal sourdough fermentation (pH 3.8–4.5)—consistent with citric or sulfamic descaler.',
          tacticalNote: 'Strong chemical proof if Defense claims heat alone killed the yeast.',
        },
        {
          id: 'p-sourdough-2',
          code: 'Exhibit P-2',
          title: 'Shared Hallway Security Still (9:42 PM)',
          summary:
            'Grainy frame of Defense barista Nico rinsing a bubbling metal espresso boiler directly beside Moreau’s open cooling rack.',
          tacticalNote: 'Establishes physical proximity and careless handling near food storage.',
        },
        {
          id: 'p-sourdough-3',
          code: 'Exhibit P-3',
          title: 'Canceled Festival Invoices',
          summary:
            'Itemized deposit refunds totaling $3,200 plus $1,600 for 400 lbs of wasted stone-milled rye.',
          tacticalNote: 'Grounds your $4,800 damages demand in concrete receipts.',
        },
      ],
      wildcard: {
        id: 'wc-p-sourdough',
        title: 'Health Inspector Subpoena',
        category: 'Procedural Strike',
        description:
          'Reveal an unfiled municipal health notice showing Volt & Velvet failed to log chemical descaler usage that night.',
        effectText:
          'Entered onto the record: Defense omitted mandatory chemical safety logs (+30s argument boost).',
        bonusSeconds: 30,
      },
    },
    defense: {
      partyLabel: 'Defense Counsel',
      clientName: 'Clara Vance (Volt & Velvet Espresso)',
      objective:
        'Show that Plaintiff violated building rules by leaving unsealed cultures in a common utility corridor and that his own broken oven—or mislabeled cleaning spray—killed the starter.',
      confidentialFacts: [
        'Our night tech used food-safe organic citric descaler strictly inside the utility sink, 12 feet away from Plaintiff’s rack, and wiped the counter clean.',
        'Building Lease Clause 14 explicitly bans storing open food or live fermentation crocks in the shared basement utility hallway.',
        'At 11:45 PM, Moreau’s own delivery driver accidentally knocked over a bottle of lemon-scented floor sanitizer on the rack, then panicked and set the jar upright.',
        'Our espresso boiler never bubbled onto the floor—the steam visible in security footage was plain hot water flushing.',
      ],
      vulnerability:
        'The night tech actually forgot to log the chemical flush in the building safety binder as required by city health code.',
      exhibits: [
        {
          id: 'd-sourdough-1',
          code: 'Exhibit D-1',
          title: 'Commercial Lease Clause 14',
          summary:
            'Signed by both tenants: "Shared basement corridor is designated strictly for equipment transit and utility sinks; no open food storage permitted."',
          tacticalNote: 'Shifts comparative fault directly onto Plaintiff for improper storage.',
        },
        {
          id: 'd-sourdough-2',
          code: 'Exhibit D-2',
          title: 'HVAC & Oven Vent Sensor Log',
          summary:
            'Building smart meter records Moreau’s proofing exhaust jamming at 11:30 PM, spiking corridor temperatures to 94°F for four hours.',
          tacticalNote: 'Alternative cause of yeast death—let Plaintiff explain the heat spike.',
        },
        {
          id: 'd-sourdough-3',
          code: 'Exhibit D-3',
          title: 'Delivery Driver Text Message (11:51 PM)',
          summary:
            'Text from Moreau’s driver to a friend: "Bro I just clipped Julian’s weird dough jar with the mop bucket, hope the lemon cleaner didn’t splash in lol."',
          tacticalNote: 'Your bombshell card—save it for Evidence or Rebuttal!',
        },
      ],
      wildcard: {
        id: 'wc-d-sourdough',
        title: 'Summon the Delivery Driver',
        category: 'Witness Summons',
        description:
          'Force Plaintiff onto the Hot Seat immediately to answer for their delivery driver’s late-night text.',
        effectText: 'Hot Seat triggered against Plaintiff for 2 rapid questions!',
        summonHotSeat: true,
      },
    },
    judge: {
      legalStandard: 'Preponderance of the Evidence (More Likely Than Not)',
      standardExplanation:
        'Plaintiff wins if the evidence makes it at least 51% likely that Defense’s negligence was the primary cause of the starter’s destruction, even accounting for any fault by Plaintiff.',
      criteria: [
        {
          id: 'duty-breach',
          label: 'Duty of Care & Negligent Act',
          explanation: 'Did Defense handle cleaning chemicals recklessly in a shared commercial zone?',
        },
        {
          id: 'proximate-cause',
          label: 'Direct Causation',
          explanation: 'Did Defense’s descaler—rather than heat or Plaintiff’s driver—kill Henrietta?',
        },
        {
          id: 'mitigation',
          label: 'Reasonable Storage & Damages',
          explanation: 'Was the starter stored lawfully and are the claimed losses substantiated?',
        },
      ],
      benchQuestions: [
        'Ask Plaintiff why an heirloom starter worth $4,800 was left unsealed in a shared utility corridor.',
        'Ask Defense why the pH dropped to 2.4 if only hot water and heat were involved.',
        'Watch closely for who introduced the "lemon cleaner" vs. "citric descaler" distinction.',
      ],
      rulingOptions: {
        plaintiffWin: [
          'Judgment for Plaintiff — Full Damages ($4,800)',
          'Judgment for Plaintiff — Split Comparative Fault ($2,400)',
        ],
        defenseWin: [
          'Judgment for Defense — Case Dismissed ($0)',
          'Judgment for Defense — Comparative Negligence Bars Recovery',
        ],
      },
    },
    lateDiscovery: {
      code: 'Court Exhibit C-1',
      title: 'Forensic Residue Swab (Basement Rack)',
      summary:
        'City lab swab from the outside rim of Henrietta’s crock detected trace limonene terpene from pine-lemon floor sanitizer—zero boiler sulfamic acid.',
      impactNote: 'Drops right before Closing: forces both sides to reconcile the lemon cleaner clue.',
    },
    hiddenTruth:
      'Defense’s descaler never touched the jar. Moreau’s own delivery driver splashed lemon floor sanitizer into Henrietta at 11:48 PM, which also explains the 2.4 pH reading—though Defense did violate health logging rules.',
  },
  {
    id: 'phantom-drone',
    docketNumber: '26-SC-089',
    title: 'The Phantom Drone & The Glass Greenhouse',
    category: 'Property & Tech',
    tone: 'Everyday',
    difficulty: 'Standard',
    publicSummary:
      'Botanical shop owner Maya Lin seeks damages after an autonomous "TacoDart" delivery drone crashed straight through her Victorian glass conservatory roof during a windy Sunday brunch.',
    claimOrCharge: 'Strict Trespass by Aircraft & Negligent Autonomous Routing',
    reliefSought: '$3,600 for custom curved glass pane repair & ruined orchids',
    plaintiff: {
      partyLabel: 'Plaintiff Counsel',
      clientName: 'Maya Lin (Fern & Fable Conservatory)',
      objective:
        'Establish that TacoDart’s drone flew illegally low over private enclosed property and shattered her conservatory roof.',
      confidentialFacts: [
        'Three witnesses on the patio heard a loud buzzing overhead before two carnitas tacos and a lithium battery landed in the orchid bed.',
        'TacoDart’s app promises "25-minute rooftop-to-lawn drops" and routinely cuts corners over residential blocks below 120 feet.',
        'You had filed two prior noise complaints with the city drone hotline about TacoDart shortcuts.',
        'You also happened to be hosting an unauthorized "Backyard Pool & Giant Swan Float" brunch party next door, though you insist it stayed inside your fence.',
      ],
      vulnerability:
        'Your nephew had tethered a 9-foot helium-filled inflatable party swan to the greenhouse chimney that morning to advertise the brunch.',
      exhibits: [
        {
          id: 'p-drone-1',
          code: 'Exhibit P-1',
          title: 'TacoDart Flight Telemetry Snippet',
          summary:
            'Public FAA neighborhood log shows TacoDart Unit #44 dipped to 38 feet altitude directly above 412 Maple St at 11:14 AM.',
          tacticalNote: 'Proves the drone entered low private airspace.',
        },
        {
          id: 'p-drone-2',
          code: 'Exhibit P-2',
          title: 'Conservatory Glazier Quote ($3,600)',
          summary:
            'Licensed historic glass restoration invoice covering 4 curved panes and 14 crushed Phalaenopsis orchids.',
          tacticalNote: 'Establishes exact repair valuation.',
        },
        {
          id: 'p-drone-3',
          code: 'Exhibit P-3',
          title: 'Prior Noise Complaint Emails',
          summary:
            'Two emails sent to TacoDart support 3 weeks ago warning them that drones were skimming your chimney.',
          tacticalNote: 'Shows TacoDart had prior notice of dangerous routing.',
        },
      ],
      wildcard: {
        id: 'wc-p-drone',
        title: 'Firmware Audit Leak',
        category: 'Surprise Evidence',
        description:
          'Present an internal TacoDart patch note showing obstacle-avoidance lidar was throttled 40% to extend weekend battery range.',
        effectText:
          'Surprise evidence admitted: Defense deliberately downgraded safety sensors (+30s boost).',
        bonusSeconds: 30,
      },
    },
    defense: {
      partyLabel: 'Defense Counsel',
      clientName: 'TacoDart Autonomous Logistics',
      objective:
        'Prove the drone was executing a lawful descent to a paying neighbor’s yard and only crashed because an unpermitted floating hazard struck its rotors.',
      confidentialFacts: [
        'Unit #44 was legally descending to 414 Maple St (next door) where a customer ordered "Triple Birria Combos."',
        'Our obstacle-avoidance lidar registered a massive white plastic wing suddenly swinging into its flight path at 38 feet.',
        'Our onboard camera captured a 9-foot metallic-lined helium swan tethered by fishing line bouncing 20 feet above Plaintiff’s greenhouse.',
        'FAA rules prohibit unmarked tethered balloons or kites near low-altitude commercial delivery corridors without reflective markers.',
      ],
      vulnerability:
        'TacoDart’s lidar software had been downgraded to "Battery Saver Mode" that weekend, cutting lateral scan range by 40%.',
      exhibits: [
        {
          id: 'd-drone-1',
          code: 'Exhibit D-1',
          title: 'Drone Onboard Camera Still (11:14:02 AM)',
          summary:
            'Wide-angle lens frame showing a giant white inflatable swan colliding with the starboard rotor three feet above Plaintiff’s chimney.',
          tacticalNote: 'Visually dramatic proof of an unexpected airspace hazard.',
        },
        {
          id: 'd-drone-2',
          code: 'Exhibit D-2',
          title: 'Verified Delivery Order #TD-9910',
          summary:
            'Shows neighbor at 414 Maple St authorized backyard drop-off inside the lawful delivery window.',
          tacticalNote: 'Rebuts "aimless trespassing" claims.',
        },
        {
          id: 'd-drone-3',
          code: 'Exhibit D-3',
          title: 'Municipal Wind Gust Report',
          summary:
            'Weather station 0.3 miles away logged a sudden 31 mph gust at 11:13 AM, explaining why the tethered swan whipped sideways.',
          tacticalNote: 'Supports an Act of God / intervening hazard defense.',
        },
      ],
      wildcard: {
        id: 'wc-d-drone',
        title: 'Airspace Hazard Cross-Exam',
        category: 'Witness Summons',
        description:
          'Put Maya Lin on the Hot Seat to explain why an unmarked 9-foot helium swan was tethered above her roof.',
        effectText: 'Hot Seat triggered against Plaintiff for 2 rapid questions!',
        summonHotSeat: true,
      },
    },
    judge: {
      legalStandard: 'Preponderance of the Evidence & Comparative Fault',
      standardExplanation:
        'Evaluate whether TacoDart breached reasonable airspace care (or bears strict liability for falling payloads), or whether Plaintiff’s tethered inflatable caused the crash.',
      criteria: [
        {
          id: 'airspace',
          label: 'Lawful Airspace & Notice',
          explanation: 'Did TacoDart have a right to descend at 38 ft over Plaintiff’s property line?',
        },
        {
          id: 'intervening',
          label: 'Intervening Hazard vs. Sensor Failure',
          explanation: 'Was the swan an unforeseeable obstacle, or should a commercial drone have avoided it?',
        },
        {
          id: 'damages',
          label: 'Verified Property Loss',
          explanation: 'Are the $3,600 glass and orchid damages proportional and proven?',
        },
      ],
      benchQuestions: [
        'Ask Defense why Unit #44 flew over 412 Maple St when the delivery address was 414 Maple St.',
        'Ask Plaintiff how high the tethered inflatable swan was floating above the roofline.',
        'Probe whether TacoDart’s sensors were operating at full safety capacity.',
      ],
      rulingOptions: {
        plaintiffWin: [
          'Judgment for Plaintiff — Full Restitution ($3,600)',
          'Judgment for Plaintiff — 50/50 Shared Fault ($1,800)',
        ],
        defenseWin: [
          'Judgment for Defense — Unforeseeable Hazard ($0)',
          'Judgment for Defense — Dismissed & Order Swan Removal',
        ],
      },
    },
    lateDiscovery: {
      code: 'Court Exhibit C-1',
      title: 'Black-Box Altitude & Lidar Telemetry Dump',
      summary:
        'FAA micro-card confirms TacoDart Unit #44 crossed 412 Maple St 14 feet laterally off-route, AND its lateral collision radar was capped at 60% range.',
      impactNote: 'Forces Defense to explain off-route drift while Plaintiff explains the tether height.',
    },
    hiddenTruth:
      'Both parties cut corners: Plaintiff’s unlit 9-foot helium swan whipped sideways across the property line in a wind gust, AND TacoDart had quietly throttled its lidar range to save battery life.',
  },
  {
    id: 'midnight-espresso-heist',
    docketNumber: '26-CR-112',
    title: 'State v. Vance: The Midnight Espresso Heist',
    category: 'Criminal Misdemeanor',
    tone: 'Drama',
    difficulty: 'Complex',
    publicSummary:
      'Award-winning barista Devon Vance was arrested inside rival roastery "Nocturne Roasters" at 2:14 AM holding a custom $3,400 brass lever tamper and two vacuum tins of rare Panama Geisha beans.',
    claimOrCharge: 'Unlawful Entry & Petty Theft (Misdemeanor)',
    reliefSought: 'Conviction, $2,000 fine, and 60 hours community service',
    plaintiff: {
      partyLabel: 'Prosecution Counsel',
      clientName: 'The People / Nocturne Roasters (Owner: Leo Choi)',
      objective:
        'Prove beyond a reasonable doubt that Defendant entered without authorization after hours intending to steal proprietary roasting equipment and championship competition beans.',
      confidentialFacts: [
        'Police arrived at 2:14 AM after the silent motion alarm tripped; Devon was standing near the back alley exit holding black sneakers and a headlamp.',
        'Devon and Nocturne’s owner Leo Choi are fierce finalists in Saturday’s Regional Espresso Championship.',
        'The two vacuum tins Devon held were Nocturne’s only competition batch of "Esmeralda Geisha" beans valued at $1,100.',
        'Leo Choi admitted to officers privately that he had lent Devon an old key fob two months ago during a collaborative charity pop-up—and forgot to deactivate it.',
      ],
      vulnerability:
        'Nocturne’s basement espresso water line actually DID burst earlier that night, and Leo had texted Devon angrily at 11 PM.',
      exhibits: [
        {
          id: 'p-heist-1',
          code: 'Exhibit P-1',
          title: 'Police Bodycam Transcript (2:16 AM)',
          summary:
            'Officer notes Devon standing 4 feet from the alley door holding a brass tamper and two sealed silver bean tins while wearing a dimmed headlamp.',
          tacticalNote: 'Classic caught-red-handed framing.',
        },
        {
          id: 'p-heist-2',
          code: 'Exhibit P-2',
          title: 'Key Fob Access Log',
          summary:
            'Electronic lock shows Fob #07 (issued to Devon in September) unlocked the rear door at 2:06 AM without any scheduled shift.',
          tacticalNote: 'Proves exact time of solitary late-night entry.',
        },
        {
          id: 'p-heist-3',
          code: 'Exhibit P-3',
          title: 'Championship Registration Sheet',
          summary:
            'Shows Devon and Leo tied for 1st place in qualifiers, with finals starting 36 hours after the break-in.',
          tacticalNote: 'Establishes clear competitive motive.',
        },
      ],
      wildcard: {
        id: 'wc-p-heist',
        title: 'Call Defendant to the Stand',
        category: 'Witness Summons',
        description:
          'Put Devon Vance on the Hot Seat to explain why he didn’t call 911 or Leo before walking out near the alley exit.',
        effectText: 'Hot Seat triggered against Defense for 2 rapid questions!',
        summonHotSeat: true,
      },
    },
    defense: {
      partyLabel: 'Defense Counsel',
      clientName: 'Devon Vance (Defendant)',
      objective:
        'Establish reasonable doubt by showing Devon entered to stop an active water leak after receiving an alarming alert, and moved the beans and tamper solely to protect them from flooding.',
      confidentialFacts: [
        'At 1:55 AM, Devon received a smart-plug leak alert from the espresso machine he had helped Leo wire in September (his phone was still paired as emergency backup).',
        'Devon still had Fob #07 with Leo’s permission from their charity pop-up and wore a headlamp only because the main breaker had tripped.',
        'Water was pooling under the roasting bar; Devon grabbed the expensive brass tamper and Geisha tins off the soaked lower shelf to carry them to higher ground—then walked toward the door to call Leo when police arrived.',
        'Devon never crossed the threshold outside the building with the items.',
      ],
      vulnerability:
        'Devon never called 911 or texted Leo BEFORE entering at 2:06 AM, and he did check out Leo’s roast profile notebook on the counter.',
      exhibits: [
        {
          id: 'd-heist-1',
          code: 'Exhibit D-1',
          title: 'Smart Leak Sensor Push Alert (1:54 AM)',
          summary:
            'Phone screenshot showing automated alert: "ALERT: Roastery Bar Sink Moisture Detected — Breaker Trip Possible."',
          tacticalNote: 'Explains why Devon rushed over at 2 AM in a non-criminal capacity.',
        },
        {
          id: 'd-heist-2',
          code: 'Exhibit D-2',
          title: 'Plumber Emergency Invoice (4:30 AM)',
          summary:
            'Confirms a ruptured braided supply line flooded 2 inches of water under the bar counter; shutoff valve had been manually turned off.',
          tacticalNote: 'Proves the flood was real and someone saved the shop.',
        },
        {
          id: 'd-heist-3',
          code: 'Exhibit D-3',
          title: 'September Text Thread ("Keep the Fob")',
          summary:
            'Message from Leo: "Keep Fob 07 in case you ever need to drop off spare grinders, mi casa es su casa."',
          tacticalNote: 'Undermines the "Unlawful Entry" element completely.',
        },
      ],
      wildcard: {
        id: 'wc-d-heist',
        title: 'Motion to Exclude Speculative Motive',
        category: 'Time Boost',
        description:
          'Invoke the criminal burden of proof to remind the Bench that suspicion is not guilt beyond a reasonable doubt.',
        effectText: 'Procedural Motion logged: Defense gains +30s for closing rebuttal.',
        bonusSeconds: 30,
      },
    },
    judge: {
      legalStandard: 'Beyond a Reasonable Doubt (Criminal Standard)',
      standardExplanation:
        'Because this is a criminal misdemeanor, the Prosecution must eliminate every reasonable, innocent explanation. If Defense’s flood-rescue story leaves genuine doubt, you must acquit.',
      criteria: [
        {
          id: 'unlawful-entry',
          label: 'Lack of Authorization',
          explanation: 'Did Devon know he had no permission to use Fob #07 at 2 AM?',
        },
        {
          id: 'intent',
          label: 'Criminal Intent to Steal',
          explanation: 'Did Devon intend to permanently deprive Leo of the tamper and beans, or rescue them?',
        },
        {
          id: 'doubt',
          label: 'Reasonable Doubt Threshold',
          explanation: 'Does any plausible non-criminal narrative survive scrutiny?',
        },
      ],
      benchQuestions: [
        'Ask Devon why he didn’t call Leo or 911 in the 12 minutes between the leak alert and arriving.',
        'Ask Prosecution how it explains the shutoff valve being turned off and the plumber’s 4:30 AM report.',
        'Remind both counsel that this is a criminal trial requiring proof beyond a reasonable doubt.',
      ],
      rulingOptions: {
        plaintiffWin: [
          'Guilty — Petty Theft & Unlawful Entry ($1,500 Fine + Service)',
          'Guilty of Trespass Only — Acquitted of Theft ($400 Fine)',
        ],
        defenseWin: [
          'Not Guilty — Acquitted on All Counts',
          'Not Guilty — Reasonable Doubt Established',
        ],
      },
    },
    lateDiscovery: {
      code: 'Court Exhibit C-1',
      title: 'Roastery Counter Fingerprint Lift',
      summary:
        'Forensic powder on the dry upper counter shows Devon’s thumbprint on the Geisha bean tins AFTER the floor valve had already been shut off.',
      impactNote: 'Tests whether rescuing the beans turned into a split-second temptation.',
    },
    hiddenTruth:
      'Devon genuinely rushed over to shut off the leaking pipe—but once inside and seeing Leo’s championship Geisha beans sitting on the dry counter, he briefly got tempted, picked them up, and heard sirens just as he hesitated near the exit.',
  },
  {
    id: 'haunted-thermostat',
    docketNumber: '26-LT-205',
    title: 'The Landlord’s Haunted Thermostat',
    category: 'Tenancy Dispute',
    tone: 'Drama',
    difficulty: 'Standard',
    publicSummary:
      'Tenants Sam & Priya withheld $2,800 in January rent, claiming Landlord Arthur Pendelton remotely locked their smart thermostat to a freezing 54°F. Arthur countersues for unpaid rent and property damage.',
    claimOrCharge: 'Constructive Eviction & Breach of Habitability vs. Rent Arrears',
    reliefSought: '$2,800 rent abatement (Tenants) vs. $2,800 back rent (Landlord)',
    plaintiff: {
      partyLabel: 'Plaintiff Counsel (Tenants)',
      clientName: 'Sam & Priya (Unit 3B Tenants)',
      objective:
        'Prove Landlord violated local habitability law by capping heat below 65°F during a polar snap, entitling Tenants to withhold January rent.',
      confidentialFacts: [
        'Every evening at 7:00 PM, the wall thermostat displayed "ECO LOCK — MANAGED BY OWNER" and refused to rise above 54°F.',
        'Priya recorded three videos wearing two parkas inside the living room while indoor thermometers read 55°F.',
        'Arthur refused to provide the PIN code despite four polite maintenance portal tickets.',
        'Sam did crack the balcony sliding door two inches during the afternoons for 30 minutes because his kombucha closet smelled funky, but NEVER overnight.',
      ],
      vulnerability:
        'Tenants never placed the withheld $2,800 rent into an official court escrow account as recommended by city tenant guidelines.',
      exhibits: [
        {
          id: 'p-therm-1',
          code: 'Exhibit P-1',
          title: 'Thermostat Screen Photo ("ECO LOCK 54°F")',
          summary:
            'Timestamped photo at 8:42 PM showing the smart display locked under "Property Admin PIN" at 54°F while outside temp was 19°F.',
          tacticalNote: 'Direct visual proof of landlord tampering/capping.',
        },
        {
          id: 'p-therm-2',
          code: 'Exhibit P-2',
          title: 'Unanswered Portal Tickets (Jan 4–18)',
          summary:
            'Four logged repair requests asking Arthur to unlock the heat limit, marked "Closed Without Comment."',
          tacticalNote: 'Shows bad faith and disregard for tenant welfare.',
        },
        {
          id: 'p-therm-3',
          code: 'Exhibit P-3',
          title: 'Municipal Heat Ordinance Section 9',
          summary:
            'Requires landlords to maintain capability of 68°F day / 62°F night between October and April.',
          tacticalNote: 'Establishes clear statutory duty.',
        },
      ],
      wildcard: {
        id: 'wc-p-therm',
        title: 'Question the Landlord on Closed Tickets',
        category: 'Witness Summons',
        description:
          'Put Landlord Arthur on the Hot Seat to explain why he closed 4 heating tickets without ever replying.',
        effectText: 'Hot Seat triggered against Defense for 2 rapid questions!',
        summonHotSeat: true,
      },
    },
    defense: {
      partyLabel: 'Defense Counsel (Landlord)',
      clientName: 'Arthur Pendelton (Pendelton Properties)',
      objective:
        'Show the smart thermostat only entered automated "Freeze-Protection Eco Mode" because Tenants left windows/doors open constantly, and that rent withholding without escrow is invalid.',
      confidentialFacts: [
        'We installed smart contact sensors on the balcony doors in November after last year’s $900 gas bill.',
        'Our utility telemetry shows the balcony door in Unit 3B was left propped open 4–6 hours a day while Tenants brewed 18 gallons of fermented kombucha in the living room.',
        'The thermostat’s manufacturer firmware automatically engages "Open-Window Eco Lock (54°F)" whenever door sensors stay open past 45 minutes—it wasn’t Arthur punishing them.',
        'Still, Arthur admits he DID ignore their portal tickets because he was furious about the unauthorized brewing setup.',
      ],
      vulnerability:
        'Arthur never sent Tenants a written notice explaining the automated Open-Window Eco Lock feature or the 45-minute trigger.',
      exhibits: [
        {
          id: 'd-therm-1',
          code: 'Exhibit D-1',
          title: 'Balcony Door Contact Sensor Log',
          summary:
            'Shows Unit 3B balcony slider propped open between 2:00 PM and 7:30 PM on 14 separate days in January.',
          tacticalNote: 'Proves Tenants triggered the energy-waste cutoff themselves.',
        },
        {
          id: 'd-therm-2',
          code: 'Exhibit D-2',
          title: 'Thermostat Firmware Manual (Page 12)',
          summary:
            'Explains "Open-Window Eco Lock" automatically caps heat at 54°F for 4 hours whenever smart door sensors remain ajar.',
          tacticalNote: 'Clears Arthur of malicious manual shutoff.',
        },
        {
          id: 'd-therm-3',
          code: 'Exhibit D-3',
          title: 'Bank & Escrow Verification',
          summary:
            'Shows Tenants spent $1,100 of the withheld rent on specialty fermentation gear rather than holding it in escrow.',
          tacticalNote: 'Challenges Tenants’ good faith in withholding rent.',
        },
      ],
      wildcard: {
        id: 'wc-d-therm',
        title: 'Escrow Non-Compliance Motion',
        category: 'Procedural Strike',
        description:
          'Invoke City Housing Code Rule 12: rent withheld without escrow cannot qualify for full abatement.',
        effectText: 'Procedural challenge logged (+30s argument boost for Defense).',
        bonusSeconds: 30,
      },
    },
    judge: {
      legalStandard: 'Preponderance of the Evidence & Statutory Habitability',
      standardExplanation:
        'Tenants have a strict right to minimum heat, but cannot sabotage heating systems and pocket rent. Weigh whether Arthur’s silence or Tenants’ open balcony caused the cold apartment.',
      criteria: [
        {
          id: 'habitability',
          label: 'Habitability Violation',
          explanation: 'Was the unit deprived of lawful heat due to Landlord’s system or inaction?',
        },
        {
          id: 'tenant-conduct',
          label: 'Tenant Contribution',
          explanation: 'Did propping open the balcony door trigger the thermostat’s safety lock?',
        },
        {
          id: 'good-faith',
          label: 'Good-Faith Escrow & Notice',
          explanation: 'Did both parties follow fair notice and escrow procedures?',
        },
      ],
      benchQuestions: [
        'Ask Landlord why he closed four maintenance tickets without explaining the door-sensor firmware.',
        'Ask Tenants why the balcony door log shows 5.5 hours open per day when they claimed 30 minutes.',
        'Determine what percentage of January rent, if any, should be abated.',
      ],
      rulingOptions: {
        plaintiffWin: [
          'Judgment for Tenants — Full $2,800 Rent Abated',
          'Judgment for Tenants — Partial Abatement ($1,400 Owed to Landlord)',
        ],
        defenseWin: [
          'Judgment for Landlord — Full $2,800 Back Rent Due',
          'Judgment for Landlord — $2,200 Due ($600 Fine for Ignored Tickets)',
        ],
      },
    },
    lateDiscovery: {
      code: 'Court Exhibit C-1',
      title: 'Admin Portal Audit & Firmware Timestamp',
      summary:
        'Server logs confirm "Open-Window Eco Lock" triggered automatically at 2:45 PM daily, AND Arthur manually clicked "Ignore Ticket" four times without replying.',
      impactNote: 'Highlights automated cause versus landlord bad-faith silence.',
    },
    hiddenTruth:
      'The firmware really did auto-lock the thermostat because Sam kept cracking the balcony door for hours to vent kombucha vinegar fumes—but Arthur secretly enjoyed letting them shiver for two weeks without answering their tickets.',
  },
  {
    id: 'algorithm-trade-secret',
    docketNumber: '26-IP-304',
    title: 'The Algorithm That Knew Too Much',
    category: 'Employment & IP',
    tone: 'Drama',
    difficulty: 'Complex',
    publicSummary:
      'Former lead engineer Nora Chen sues FinTech firm Veridian AI for wrongful whistleblower termination, while Veridian claims Nora downloaded proprietary neural weights onto a personal drive days before resigning.',
    claimOrCharge: 'Retaliatory Termination vs. Trade Secret Misappropriation',
    reliefSought: '$85,000 severance & reinstatement vs. Injunction & damages',
    plaintiff: {
      partyLabel: 'Plaintiff Counsel',
      clientName: 'Nora Chen (Former Principal Engineer)',
      objective:
        'Prove Nora copied an audit snapshot strictly to document an illegal credit-scoring bias bug she reported to compliance—and was fired 48 hours later in retaliation.',
      confidentialFacts: [
        'On Tuesday morning, Nora discovered Veridian’s lending model was systematically penalizing applicants by zip code.',
        'She emailed the Chief Compliance Officer at 11:02 AM attaching an error report and archived the frozen model weights on an encrypted company-issued backup USB so no one could silently overwrite the evidence.',
        'By Thursday afternoon, HR revoked her badge for "unauthorized data exfiltration."',
        'Nora did have an upcoming coffee chat scheduled with a rival startup founder on Friday—though she insists it was strictly casual mentoring.',
      ],
      vulnerability:
        'The USB drive Nora used was personally purchased at a corner drugstore, not an IT-approved encrypted vault drive.',
      exhibits: [
        {
          id: 'p-algo-1',
          code: 'Exhibit P-1',
          title: 'Compliance Whistleblower Email (11:02 AM)',
          summary:
            'Timestamped internal email flagging discriminatory zip-code weighting 48 hours before Nora’s termination.',
          tacticalNote: 'Establishes protected whistleblower activity and suspicious timing.',
        },
        {
          id: 'p-algo-2',
          code: 'Exhibit P-2',
          title: 'Git Commit History (Wednesday 2:15 PM)',
          summary:
            'Shows VP of Engineering quietly rolled back model version 4.2 and purged training logs hours after Nora’s email.',
          tacticalNote: 'Proves Nora was right to preserve an unaltered snapshot.',
        },
        {
          id: 'p-algo-3',
          code: 'Exhibit P-3',
          title: 'Annual Performance Review (2 Months Prior)',
          summary:
            'Rated Nora "Exceeds Expectations — Highest Security Integrity" with zero prior policy warnings.',
          tacticalNote: 'Undermines claim that she was a rogue insider threat.',
        },
      ],
      wildcard: {
        id: 'wc-p-algo',
        title: 'Subpoena the VP’s Slack Message',
        category: 'Surprise Evidence',
        description:
          'Introduce a leaked Slack message from the VP of Engineering: "Make sure Chen doesn’t talk to regulators before Friday."',
        effectText: 'Smoking-gun retaliatory intent admitted (+30s argument boost)!',
        bonusSeconds: 30,
      },
    },
    defense: {
      partyLabel: 'Defense Counsel',
      clientName: 'Veridian AI Corp.',
      objective:
        'Demonstrate that downloading 14 GB of core proprietary model weights onto an unencrypted personal USB violated strict NDAs, especially before a meeting with a direct competitor.',
      confidentialFacts: [
        'Veridian’s DLP security monitor flagged a 14.2 GB export of proprietary model weights to an unapproved SanDisk USB at 11:40 PM Tuesday night.',
        'Nora’s calendar showed a 1-on-1 meeting scheduled Friday with the CTO of ApexLend, Veridian’s biggest competitor.',
        'Our Whistleblower Policy explicitly routes compliance evidence through the Legal Vault Portal—not personal pocket drives.',
        'Engineering rolled back v4.2 only to fix the bias Nora reported, not to cover anything up.',
      ],
      vulnerability:
        'Veridian’s Legal Vault Portal actually had a broken upload button all week, and the VP of Engineering panicked about regulatory audits.',
      exhibits: [
        {
          id: 'd-algo-1',
          code: 'Exhibit D-1',
          title: 'Endpoint DLP Security Log (11:40 PM)',
          summary:
            'Logs 14.2 GB transfer of `credit_core_weights_v4.bin` to an unencrypted external USB serial #SD-994.',
          tacticalNote: 'Objective proof of severe security policy violation.',
        },
        {
          id: 'd-algo-2',
          code: 'Exhibit D-2',
          title: 'Calendar Invite: ApexLend CTO',
          summary:
            'Friday 4:00 PM meeting titled "Next Chapter / Confidential Architecture Chat."',
          tacticalNote: 'Creates serious suspicion around taking proprietary weights.',
        },
        {
          id: 'd-algo-3',
          code: 'Exhibit D-3',
          title: 'Signed Employee IP & NDA Agreement',
          summary:
            'Section 6 mandates immediate termination for copying model binaries onto personal hardware without CISO sign-off.',
          tacticalNote: 'Provides lawful, non-retaliatory grounds for firing.',
        },
      ],
      wildcard: {
        id: 'wc-d-algo',
        title: 'Cross-Examine on the Competitor Meeting',
        category: 'Witness Summons',
        description:
          'Put Nora Chen on the Hot Seat to answer why she copied 14 GB onto a personal drive days before meeting ApexLend’s CTO.',
        effectText: 'Hot Seat triggered against Plaintiff for 2 rapid questions!',
        summonHotSeat: true,
      },
    },
    judge: {
      legalStandard: 'Whistleblower Protected Activity vs. Pretextual Firing',
      standardExplanation:
        'If protected whistleblowing was a contributing factor in firing Nora, Veridian loses unless it proves it would have fired anyone strictly for the unencrypted USB export regardless.',
      criteria: [
        {
          id: 'protected',
          label: 'Good-Faith Whistleblowing',
          explanation: 'Was Nora genuinely preserving evidence of unlawful bias?',
        },
        {
          id: 'policy-breach',
          label: 'Proportionality of Security Breach',
          explanation: 'Did copying weights onto a personal USB before meeting a rival justify immediate termination?',
        },
        {
          id: 'pretext',
          label: 'Evidence of Retaliation',
          explanation: 'Did Veridian purge logs or target Nora because she went to compliance?',
        },
      ],
      benchQuestions: [
        'Ask Plaintiff why she exported full proprietary weights instead of just the bias test metrics.',
        'Ask Defense why engineering purged the v4.2 logs instead of archiving them with Legal.',
        'Probe the true nature of Friday’s "Next Chapter" coffee with ApexLend.',
      ],
      rulingOptions: {
        plaintiffWin: [
          'Judgment for Nora Chen — Full $85,000 Severance & Record Cleared',
          'Judgment for Nora Chen — Partial Award ($45,000) & USB Returned',
        ],
        defenseWin: [
          'Judgment for Veridian AI — Lawful Termination for Security Breach',
          'Judgment for Veridian AI — Dismissed & Permanent Injunction on USB',
        ],
      },
    },
    lateDiscovery: {
      code: 'Court Exhibit C-1',
      title: 'IT Helpdesk Ticket #4409 ("Vault Portal 500 Error")',
      summary:
        'Internal IT log proves Veridian’s official Legal Whistleblower Vault returned server errors all Tuesday—right before Nora used her personal USB.',
      impactNote: 'Explains why Nora bypassed the broken company portal before Closing.',
    },
    hiddenTruth:
      'Nora genuinely wanted to expose the bias bug AND was interviewing at ApexLend—she took the USB strictly as whistleblower insurance, while Veridian’s VP panic-deleted logs to hide the bug from auditors.',
  },
  {
    id: 'wedding-dj-disaster',
    docketNumber: '26-CV-318',
    title: 'The Viral Wedding DJ Disaster',
    category: 'Contract Law',
    tone: 'Everyday',
    difficulty: 'Wildcard',
    publicSummary:
      'Newlyweds Jordan & Tessa sue "DJ Bassline" (Marcus Reed) for ruining their reception by blasting 45 straight minutes of 14th-century Gregorian monastery chants during prime dance-floor hours.',
    claimOrCharge: 'Material Breach of Event Contract & Emotional Distress',
    reliefSought: '$2,500 contract refund plus $1,500 reception photography credit',
    plaintiff: {
      partyLabel: 'Plaintiff Counsel',
      clientName: 'Jordan & Tessa Park (Newlyweds)',
      objective:
        'Prove DJ Bassline failed to deliver the agreed upbeat 90s/2000s dance set and refused to switch tracks even as 140 guests stood bewildered.',
      confidentialFacts: [
        'Our signed contract explicitly required "Continuous Upbeat Pop, Motown & 2000s Dance Hits from 8:30 PM to 11:30 PM."',
        'At 9:10 PM, the speakers suddenly shifted to solemn Latin monks chanting "Dies Irae" while Tessa’s grandmother wept in confusion.',
        'Guests filmed it and the clip hit 1.4 million views titled "Cursed Medieval Wedding."',
        'We did have an open-bar tequila fountain right beside the DJ booth, and Tessa’s Uncle Gary was banned from touching microphones at two prior weddings.',
      ],
      vulnerability:
        'Jordan had texted the DJ three days earlier asking if he could bring "something dramatic and atmospheric for a surprise Medieval Toast," though only for 60 seconds.',
      exhibits: [
        {
          id: 'p-dj-1',
          code: 'Exhibit P-1',
          title: 'Signed DJ Performance Contract',
          summary:
            'Section 3 guarantees "High-energy dance set 8:30–11:30 PM; zero religious or somber liturgical music."',
          tacticalNote: 'Black-and-white contract terms violated.',
        },
        {
          id: 'p-dj-2',
          code: 'Exhibit P-2',
          title: 'Viral Reception Video Timestamp (9:38 PM)',
          summary:
            'Shows guests standing awkwardly under disco lights to Gregorian chanting while the DJ booth appears empty for 10 minutes.',
          tacticalNote: 'Looks terrible for Defense—forces DJ to explain why he left the booth.',
        },
        {
          id: 'p-dj-3',
          code: 'Exhibit P-3',
          title: 'Paid $2,500 Venmo Receipt',
          summary: 'Proves Plaintiffs paid the full premium fee upfront before the reception.',
          tacticalNote: 'Clean proof of financial performance by Plaintiffs.',
        },
      ],
      wildcard: {
        id: 'wc-p-dj',
        title: 'Play the Soundcheck Audio Clip',
        category: 'Surprise Evidence',
        description:
          'Reveal venue mic audio proving Marcus tested the Gregorian Chant MP3 himself at 5:15 PM before guests arrived.',
        effectText: 'Surprise soundcheck evidence admitted (+30s argument boost)!',
        bonusSeconds: 30,
      },
    },
    defense: {
      partyLabel: 'Defense Counsel',
      clientName: 'Marcus "DJ Bassline" Reed',
      objective:
        'Prove that Plaintiffs’ own drunk guest spilled tequila onto the main laptop and tripped the venue’s locked emergency backup track while Marcus ran to his van for a spare controller.',
      confidentialFacts: [
        'At 9:08 PM, Uncle Gary climbed onto the riser to grab a mic, tripped over a power strip, and dumped a full margarita onto my MacBook Pro.',
        'The venue’s built-in wall PA system automatically switched to its last stored SD card—which belonged to a cathedral choir conference held the day before!',
        'I spent 35 minutes sprinting to my van in the rain, drying out cables, and wiring my backup iPad to restore dance music by 9:55 PM.',
        'Contract Clause 8 ("Equipment Damage by Guests") releases me from liability if guests damage DJ gear.',
      ],
      vulnerability:
        'Marcus actually DID download the Gregorian chant MP3 earlier that week because of Jordan’s "Medieval Toast" text, and left it on the venue’s SD slot by mistake.',
      exhibits: [
        {
          id: 'd-dj-1',
          code: 'Exhibit D-1',
          title: 'Contract Clause 8 (Guest Damage Indemnity)',
          summary:
            '"Client assumes full responsibility for reception interruptions caused by guest interference or liquid spills near the booth."',
          tacticalNote: 'Shifts blame cleanly if you prove Gary caused the outage.',
        },
        {
          id: 'd-dj-2',
          code: 'Exhibit D-2',
          title: 'Apple Repair Diagnostic (Next Morning)',
          summary:
            'Technician note: "Logic board shorted by sticky agave-lime liquid; keyboard unrecoverable."',
          tacticalNote: 'Hard physical evidence of the margarita spill.',
        },
        {
          id: 'd-dj-3',
          code: 'Exhibit D-3',
          title: 'Venue Banquet Captain Statement',
          summary:
            'Affidavit confirming Uncle Gary knocked over the DJ stand at 9:09 PM and Marcus immediately ran outside for backup hardware.',
          tacticalNote: 'Explains the empty DJ booth in the viral video.',
        },
      ],
      wildcard: {
        id: 'wc-d-dj',
        title: 'Summon Jordan on the "Medieval Toast" Text',
        category: 'Witness Summons',
        description:
          'Put Plaintiff on the Hot Seat to explain why Jordan personally requested medieval chants 3 days before the wedding.',
        effectText: 'Hot Seat triggered against Plaintiff for 2 rapid questions!',
        summonHotSeat: true,
      },
    },
    judge: {
      legalStandard: 'Contract Law — Material Breach vs. Frustration by Client',
      standardExplanation:
        'A contractor who fails to perform owes a refund unless the client’s own guests prevented performance. Weigh whether Marcus mitigated the crisis or contributed to the chant disaster.',
      criteria: [
        {
          id: 'breach',
          label: 'Breach of Contract Terms',
          explanation:
            'Did the DJ fail to provide the promised dance music for a substantial portion of the night?',
        },
        {
          id: 'guest-fault',
          label: 'Guest Interference (Clause 8)',
          explanation: 'Did Uncle Gary’s spill excuse the interruption under the contract?',
        },
        {
          id: 'mitigation',
          label: 'Reasonable Recovery Effort',
          explanation: 'Did Marcus restore music promptly and reasonably?',
        },
      ],
      benchQuestions: [
        'Ask Defense why Gregorian chants happened to be loaded on the backup audio source at all.',
        'Ask Plaintiffs why an open tequila fountain and Uncle Gary were positioned beside expensive electronics.',
        'Consider whether a partial refund or full dismissal fits the equity of the night.',
      ],
      rulingOptions: {
        plaintiffWin: [
          'Judgment for Newlyweds — Full $2,500 Refund',
          'Judgment for Newlyweds — 50% Partial Refund ($1,250)',
        ],
        defenseWin: [
          'Judgment for DJ Bassline — Clause 8 Applies ($0 Refund)',
          'Judgment for DJ Bassline — Dismissed & Split $500 Laptop Deductible',
        ],
      },
    },
    lateDiscovery: {
      code: 'Court Exhibit C-1',
      title: 'Venue PA SD-Card File Metadata',
      summary:
        'Audio console file tree shows `Dies_Irae_14thC.mp3` was loaded onto Slot B at 5:16 PM on Saturday—four hours before Uncle Gary ever touched a drink.',
      impactNote: 'Links Marcus directly to the rogue chant file on the house player.',
    },
    hiddenTruth:
      'Uncle Gary 100% drowned Marcus’s MacBook in margarita mix, triggering Clause 8—yet the only reason the backup played 45 minutes of Gregorian chants was because Marcus forgot he tested a Medieval Toast track on the venue’s house player during soundcheck!',
  },
  {
    id: 'flamingo-insurrection',
    docketNumber: '26-MU-441',
    title: 'The HOA Flamingo Insurrection',
    category: 'Municipal & HOA Law',
    tone: 'Everyday',
    difficulty: 'Wildcard',
    publicSummary:
      'Maple Ridge HOA fines homeowner Dr. Elena Rostova $1,700 after she installed seventeen solar-powered robotic lawn flamingos whose heads swivel silently to track passing joggers.',
    claimOrCharge: 'Violation of Covenant 7B ("Unapproved Kinetic Structures")',
    reliefSought: '$1,700 accrued daily fines & immediate removal order',
    plaintiff: {
      partyLabel: 'Plaintiff Counsel (HOA)',
      clientName: 'Maple Ridge Homeowners Association',
      objective:
        'Prove the 17 motorized robotic flamingos are unapproved "kinetic structures" violating aesthetic uniformity and frightening neighborhood pedestrians.',
      confidentialFacts: [
        'Each flamingo stands 4 feet tall, runs on solar servos, and emits a faint mechanical whirr as all 17 heads turn in unison toward anyone walking past.',
        'Covenant 7B requires written Architectural Board approval for "any permanent lawn structure, statue, or moving kinetic sculpture exceeding 18 inches."',
        'Three mail carriers and a golden retriever filed written complaints about being "watched by the flock."',
        'The HOA Board President secretly hates Elena because she beat him in last year’s neighborhood chili cook-off.',
      ],
      vulnerability:
        'HOA rules include a longstanding exemption for "Seasonal Folk Art & Agricultural Bird Deterrents" used to protect backyard gardens.',
      exhibits: [
        {
          id: 'p-flam-1',
          code: 'Exhibit P-1',
          title: 'HOA Covenant Section 7B',
          summary:
            'Bans "unapproved statues, fountains, or kinetic lawn installations over 18 inches tall" with a $100/day fine after warning.',
          tacticalNote: 'Clear textual restriction on tall moving installations.',
        },
        {
          id: 'p-flam-2',
          code: 'Exhibit P-2',
          title: 'Postal Carrier Incident Note',
          summary:
            'Note from carrier Samira: "All 17 flamingos rotated simultaneously when I approached the mailbox. Dog barked for 10 minutes. Please advise."',
          tacticalNote: 'Demonstrates concrete nuisance impact.',
        },
        {
          id: 'p-flam-3',
          code: 'Exhibit P-3',
          title: 'Architectural Board Denial Letter',
          summary:
            'Dated Nov 2: Formally rejected Elena’s retroactive application on grounds of "Unsettling Synchronized Surveillance Aesthetic."',
          tacticalNote: 'Shows proper procedural notice before fines accrued.',
        },
      ],
      wildcard: {
        id: 'wc-p-flam',
        title: 'Inspect the Nighttime LED Mode',
        category: 'Witness Summons',
        description:
          'Put Dr. Rostova on the Hot Seat to explain why her "goose deterrents" have glowing amber eyes pointed at the sidewalk.',
        effectText: 'Hot Seat triggered against Defense for 2 rapid questions!',
        summonHotSeat: true,
      },
    },
    defense: {
      partyLabel: 'Defense Counsel (Homeowner)',
      clientName: 'Dr. Elena Rostova (Robotics Professor)',
      objective:
        'Prove the flamingos are lawful, temporary "Agricultural Pest Deterrents" protecting her heirloom tomatoes from aggressive wild geese—and that the HOA is selectively enforcing rules.',
      confidentialFacts: [
        'Under Covenant 7B’s own Footnote 2, "Portable seasonal bird deterrents and garden scarecrows are exempt from Board approval."',
        'City wildlife records confirm a flock of 30 aggressive Canada geese destroyed $600 of Elena’s raised-bed crops in September.',
        'The flamingos sit on removable garden stakes (not concrete footings) and only track motion to scare away geese.',
        'HOA Board President owns a 6-foot inflatable motorized Santa Claus and a rotating lighthouse mailbox that were never fined.',
      ],
      vulnerability:
        'Elena installed 17 units—far more than needed for a 10x10 tomato patch—and programmed them to glow faint amber at night.',
      exhibits: [
        {
          id: 'd-flam-1',
          code: 'Exhibit D-1',
          title: 'Covenant 7B Footnote 2 (Exemption)',
          summary:
            '"Temporary, non-anchored agricultural pest deterrents and holiday ornaments are exempt from structural review."',
          tacticalNote: 'Your strongest textual loophole—press this hard!',
        },
        {
          id: 'd-flam-2',
          code: 'Exhibit D-2',
          title: 'Photo of HOA President’s Lawn',
          summary:
            'Shows Board President’s 5-foot spinning lighthouse mailbox and motorized windmill—zero fines ever issued.',
          tacticalNote: 'Proves arbitrary, retaliatory selective enforcement.',
        },
        {
          id: 'd-flam-3',
          code: 'Exhibit D-3',
          title: 'County Wildlife Goose Advisory',
          summary:
            'Recommends "reflective or motion-activated avian decoys" to deter aggressive nesting Canada geese on Maple Ridge.',
          tacticalNote: 'Validates legitimate functional purpose.',
        },
      ],
      wildcard: {
        id: 'wc-d-flam',
        title: 'Chili Cook-Off Bias Motion',
        category: 'Time Boost',
        description:
          'Expose the HOA Board President’s personal grudge since losing the Maple Ridge Chili Cook-Off.',
        effectText: 'Retaliatory bias challenge logged (+30s argument boost)!',
        bonusSeconds: 30,
      },
    },
    judge: {
      legalStandard: 'Contractual Covenant Enforcement & Selective Enforcement Doctrine',
      standardExplanation:
        'An HOA may enforce clear architectural rules, UNLESS an express exemption applies or the board enforces rules arbitrarily against one homeowner while ignoring identical violations.',
      criteria: [
        {
          id: 'exemption',
          label: 'Bird Deterrent Exemption',
          explanation:
            'Do 17 robotic flamingos genuinely qualify as temporary pest deterrents under Footnote 2?',
        },
        {
          id: 'selective',
          label: 'Selective / Retaliatory Enforcement',
          explanation: 'Did the HOA ignore similar kinetic lawn fixtures owned by Board members?',
        },
        {
          id: 'nuisance',
          label: 'Reasonable Nuisance Limit',
          explanation: 'Even if exempt, does 17-unit synchronized tracking exceed reasonable residential use?',
        },
      ],
      benchQuestions: [
        'Ask Defense why 17 robotic flamingos are stationed on the front lawn when the tomato beds are in back.',
        'Ask HOA Counsel why the Board President’s motorized windmill and lighthouse escaped fines.',
        'Consider a Solomonic compromise—for example, allowing 3 flamingos near the garden.',
      ],
      rulingOptions: {
        plaintiffWin: [
          'Judgment for HOA — Full $1,700 Fine & Complete Removal',
          'Judgment for HOA — Fines Waived, Reduce Flock to Max 3 Units',
        ],
        defenseWin: [
          'Judgment for Homeowner — All Fines Vacated (Selective Enforcement)',
          'Judgment for Homeowner — Exempt as Pest Deterrents (Keep the Flock!)',
        ],
      },
    },
    lateDiscovery: {
      code: 'Court Exhibit C-1',
      title: 'Flamingo Firmware Configuration Dump',
      summary:
        'Inspection of Flamingo #14’s micro-controller reveals two modes: "Goose Deterrent (Day)" and "Joggers-Only Amber Stare Mode (6 PM–11 PM)."',
      impactNote: 'Undercuts the pure-agriculture defense right before Closing Arguments.',
    },
    hiddenTruth:
      'Elena really did have a goose problem at first—but once she noticed the HOA President hated her, she built 14 extra flamingos out of pure spite and synced their eyes to follow joggers.',
  },
  {
    id: 'temporal-parking-ticket',
    docketNumber: '26-TM-701',
    title: 'The Time-Traveler’s Unpaid Parking Ticket',
    category: 'Temporal Jurisprudence',
    tone: 'SciFiFantasy',
    difficulty: 'Wildcard',
    publicSummary:
      'Municipal Parking Authority demands $41,800 in compounded 41-year meter penalties from inventor Dr. Emmett K. Voss, whose flux-modified sedan vanished from Space #12 in 1985 and rematerialized in the exact same spot last Tuesday.',
    claimOrCharge: '41 Years of Unpaid Municipal Meter Occupancy & Temporal Loitering',
    reliefSought: '$41,800 in accrued parking fines & boot removal fee',
    plaintiff: {
      partyLabel: 'Plaintiff Counsel (City)',
      clientName: 'Metro Parking & Chrono-Transit Authority',
      objective:
        'Establish that Meter #12 registered continuous unpaid occupancy from Oct 26, 1985 until Tuesday, or alternatively that Defendant illegally parked an unlicensed prototype without feeding the meter.',
      confidentialFacts: [
        'Magnetic induction coils embedded under Asphalt Bay #12 recorded a massive metal chassis signature in 1985—and no exit pulse until Tuesday at 3:04 PM.',
        'The vehicle carries expired 1985 plates ("OUTATIME-2") and zero valid modern registration.',
        'When parking officer Brenda approached on Tuesday, the sedan’s tires were coated in frost despite a 78°F afternoon.',
        'City meter rates jump exponentially after 72 hours of consecutive unpaid occupancy under Ordinance 404.',
      ],
      vulnerability:
        'Bay #12 was repaved three times between 1985 and 2026, and thousands of normal Honda Civics parked in that spot over the decades.',
      exhibits: [
        {
          id: 'p-time-1',
          code: 'Exhibit P-1',
          title: '1985 Paper Citation #00841',
          summary:
            'Carbon-copy ticket issued Oct 26, 1985 at 1:18 AM for "Expired Meter — Silver Gullwing Coupe, Bay #12."',
          tacticalNote: 'Proves the car was originally cited in that exact stall.',
        },
        {
          id: 'p-time-2',
          code: 'Exhibit P-2',
          title: 'Tuesday Security Camera Still (3:04 PM)',
          summary:
            'Shows bright blue lightning flash in Bay #12 followed immediately by Voss’s frost-covered sedan sitting over an expired meter.',
          tacticalNote: 'Proves unauthorized appearance without paying Tuesday’s meter.',
        },
        {
          id: 'p-time-3',
          code: 'Exhibit P-3',
          title: 'Compound Penalty Ledger ($41,800)',
          summary:
            'Automated municipal spreadsheet multiplying 15,088 days of continuous delinquency plus late-fee interest.',
          tacticalNote: 'Anchors the staggering fine total.',
        },
      ],
      wildcard: {
        id: 'wc-p-time',
        title: 'Cross-Examine on the 1985 Plate',
        category: 'Witness Summons',
        description:
          'Put Dr. Voss on the Hot Seat to explain how he avoided 41 years of vehicle registration and smog checks.',
        effectText: 'Hot Seat triggered against Defense for 2 rapid questions!',
        summonHotSeat: true,
      },
    },
    defense: {
      partyLabel: 'Defense Counsel',
      clientName: 'Dr. Emmett K. Voss (Chrono-Mechanic)',
      objective:
        'Prove the car spent zero minutes occupying Bay #12 between 1985 and Tuesday—having skipped forward instantaneously—and that Voss paid the $2.50 Tuesday meter within 45 seconds of arrival.',
      confidentialFacts: [
        'From the vehicle’s frame of reference, the trip from Oct 26, 1985 to Tuesday took 0.0004 seconds.',
        'During the intervening 41 years, Bay #12 was completely empty of Voss’s car and earned the City roughly $180,000 in parking fees from other drivers.',
        'Voss actually DID feed eight quarters into the smart kiosk at 3:05 PM Tuesday—one minute after materializing.',
        'The 1985 ticket was already paid by mail by Voss’s cousin in November 1985.',
      ],
      vulnerability:
        'Voss’s flux capacitor did scorch two parallel fire tracks across the city’s freshly painted crosswalk.',
      exhibits: [
        {
          id: 'd-time-1',
          code: 'Exhibit D-1',
          title: 'City Paving & Revenue Audit (1986–2025)',
          summary:
            'Proves Bay #12 generated $180,000 in normal parking revenue over 41 years—impossible if Voss’s car sat there.',
          tacticalNote: 'Destroys the "41 years of continuous occupancy" theory.',
        },
        {
          id: 'd-time-2',
          code: 'Exhibit D-2',
          title: 'Smart Kiosk Quarter Receipt (Tuesday 3:05 PM)',
          summary:
            'Timestamped receipt paying $2.50 for Bay #12 sixty seconds after rematerialization.',
          tacticalNote: 'Proves good-faith compliance in the present era.',
        },
        {
          id: 'd-time-3',
          code: 'Exhibit D-3',
          title: '1985 Bank Check Stub ($15 Paid)',
          summary:
            'Cleared municipal check showing Citation #00841 was settled in full in November 1985.',
          tacticalNote: 'Double-jeopardy / accord and satisfaction defense!',
        },
      ],
      wildcard: {
        id: 'wc-d-time',
        title: 'Invoke Einsteinian Relativity Precedent',
        category: 'Time Boost',
        description:
          'Cite Temporal Space-Time Doctrine: occupancy requires physical mass present in the stall during billed intervals.',
        effectText: 'Relativity Doctrine logged (+30s argument boost for Defense)!',
        bonusSeconds: 30,
      },
    },
    judge: {
      legalStandard: 'Temporal Occupancy & Double-Billing Prohibition',
      standardExplanation:
        'A municipality cannot charge 41 years of parking fees for a spot that was physically empty and rented to other motorists—yet Defendant still brought an unregistered vehicle onto public asphalt.',
      criteria: [
        {
          id: 'occupancy',
          label: 'Physical Stall Occupancy',
          explanation: 'Did Voss’s car actually occupy Bay #12 across those 41 years?',
        },
        {
          id: 'settlement',
          label: '1985 Ticket Status',
          explanation: 'Was the original 1985 citation already paid or left open?',
        },
        {
          id: 'modern-reg',
          label: 'Present-Day Roadworthiness & Scorch Marks',
          explanation: 'Does Voss owe a modern fine for expired registration and crosswalk scorch damage?',
        },
      ],
      benchQuestions: [
        'Ask the City why it should collect $41,800 when 40 years of other drivers already paid for Bay #12.',
        'Ask Dr. Voss how he plans to pass a 2026 emissions inspection with a plutonium reactor.',
        'Decide whether to throw out the 41-year fine while assessing a modest modern fee.',
      ],
      rulingOptions: {
        plaintiffWin: [
          'Judgment for City — Full $41,800 Temporal Arrears Upheld',
          'Judgment for City — 1985 Fine Dismissed, $600 Modern Registration & Scorch Fine',
        ],
        defenseWin: [
          'Judgment for Dr. Voss — All $41,800 Vacated (Zero Occupancy)',
          'Judgment for Dr. Voss — Dismissed on Receipt of 1985 Payment',
        ],
      },
    },
    lateDiscovery: {
      code: 'Court Exhibit C-1',
      title: 'Loop Coil Calibration & Crosswalk Thermal Scan',
      summary:
        'City traffic log confirms Bay #12’s 1985 magnetic coil froze in an error state until Tuesday’s electromagnetic surge cleared it—while thermal cameras recorded 1,200°F tire tracks.',
      impactNote: 'Separates the bogus 41-year arrears from the real crosswalk scorch marks.',
    },
    hiddenTruth:
      'Voss genuinely paid the 1985 ticket and never blocked the space for 41 years—the City’s 1985 loop sensor merely glitched until his return pulse reset it, though he did accidentally melt two crosswalk stripes.',
  },
  {
    id: 'wizard-sublet-wyvern',
    docketNumber: '26-AR-519',
    title: 'The Wizard’s Sublet Wyvern',
    category: 'Arcane Tenancy Law',
    tone: 'SciFiFantasy',
    difficulty: 'Standard',
    publicSummary:
      'High-Rise Landlord Gorgon Realty moves to evict Tenant Archmage Barnaby Fizz for keeping a fire-breathing miniature wyvern named "Cinder" inside Apartment 14C in violation of a strict No-Pets lease.',
    claimOrCharge: 'Material Lease Breach (Unapproved Magical Reptile & Scorched Beams)',
    reliefSought: 'Immediate eviction & $4,200 ceiling restoration',
    plaintiff: {
      partyLabel: 'Plaintiff Counsel (Landlord)',
      clientName: 'Gorgon Realty Management',
      objective:
        'Prove Cinder is a dangerous, unauthorized magical beast violating the No-Pets clause and setting off building smoke alarms.',
      confidentialFacts: [
        'Lease Clause 9 prohibits "all dogs, cats, ferrets, and fire-capable draconian species" without exception.',
        'Three neighbors on Floor 14 reported soot blowing out of the hallway vents and heard shrill screeching at 3 AM.',
        'Maintenance snapped a photo of charred crown molding above Barnaby’s bookshelf.',
        'Gorgon Realty’s building manager actually keeps a two-headed cerberus puppy in the penthouse, though insists it’s "security."',
      ],
      vulnerability:
        'Cinder has a signed certification from the Guild of Arcane Healers as a registered "Emotional Support Familiar" for Barnaby’s seasonal spell-burnout.',
      exhibits: [
        {
          id: 'p-wyv-1',
          code: 'Exhibit P-1',
          title: 'Signed Lease Clause 9 (No Pets)',
          summary:
            'Explicitly states: "Zero animals or enchanted beasts permitted; $500 fine and immediate eviction upon discovery."',
          tacticalNote: 'Clear contractual prohibition.',
        },
        {
          id: 'p-wyv-2',
          code: 'Exhibit P-2',
          title: 'Ceiling Scorch & Repair Estimate ($4,200)',
          summary:
            'Contractor invoice showing three blackened oak ceiling rafters directly above Barnaby’s parchment desk.',
          tacticalNote: 'Concrete proof of active fire damage.',
        },
        {
          id: 'p-wyv-3',
          code: 'Exhibit P-3',
          title: 'Fire Marshal Smoke Alarm Log',
          summary:
            'Records 4 false smoke-detector trips on Floor 14 over the past month, all originating from Unit 14C.',
          tacticalNote: 'Creates serious building-wide safety concern.',
        },
      ],
      wildcard: {
        id: 'wc-p-wyv',
        title: 'Fire Code Safety Override',
        category: 'Procedural Strike',
        description:
          'Cite Municipal Fire Statute 88: emotional support exemptions never permit open-flame creatures in wooden high-rises.',
        effectText: 'Fire Safety Override entered (+30s argument boost for Landlord)!',
        bonusSeconds: 30,
      },
    },
    defense: {
      partyLabel: 'Defense Counsel (Wizard)',
      clientName: 'Archmage Barnaby Fizz',
      objective:
        'Establish that Cinder is a legally protected Emotional Support Familiar under the Arcane Fair Housing Act and that the ceiling scorch was caused by an overloaded toaster—not Cinder.',
      confidentialFacts: [
        'Under the Arcane Fair Housing Act, certified Emotional Support Familiars override standard "No-Pets" lease clauses.',
        'Cinder’s flame glands were safely corked with a veterinarian-approved mithril muzzle three months ago.',
        'The blackened ceiling rafter happened when Barnaby’s enchanted sourdough toaster exploded on Tuesday—Cinder was in a travel cage at the vet!',
        'The 3 AM screeching neighbors heard was actually the Landlord’s own illegal two-headed puppy howling down the elevator shaft.',
      ],
      vulnerability:
        'Barnaby did occasionally remove Cinder’s mithril muzzle on Sundays so the little wyvern could roast marshmallows in the kitchen sink.',
      exhibits: [
        {
          id: 'd-wyv-1',
          code: 'Exhibit D-1',
          title: 'Guild Emotional Support Familiar Certificate',
          summary:
            'Official parchment signed by Arch-Therapist Lyra certifying Cinder for Barnaby’s acute mana-exhaustion disorder.',
          tacticalNote: 'Legally supersedes Clause 9 if safety is maintained.',
        },
        {
          id: 'd-wyv-2',
          code: 'Exhibit D-2',
          title: 'Veterinary Mithril-Muzzle Invoice',
          summary:
            'Confirms Cinder underwent non-lethal flame-dampening fitting 90 days ago; zero fire capacity while fitted.',
          tacticalNote: 'Neutralizes Landlord’s fire-hazard panic.',
        },
        {
          id: 'd-wyv-3',
          code: 'Exhibit D-3',
          title: 'Exploded Rune-Toaster Receipt',
          summary:
            'Appliance recall notice for "PyroToast 3000" matching the exact scorch pattern above Barnaby’s kitchen-adjacent desk.',
          tacticalNote: 'Clever alternative explanation for the charred rafters.',
        },
      ],
      wildcard: {
        id: 'wc-d-wyv',
        title: 'Question Gorgon on the Penthouse Cerberus',
        category: 'Witness Summons',
        description:
          'Put Gorgon Realty on the Hot Seat to explain why a two-headed puppy lives in the manager’s penthouse.',
        effectText: 'Hot Seat triggered against Plaintiff for 2 rapid questions!',
        summonHotSeat: true,
      },
    },
    judge: {
      legalStandard: 'Arcane Fair Housing Exemption vs. Direct Safety Hazard',
      standardExplanation:
        'A certified Emotional Support Familiar overrides a No-Pets lease UNLESS the creature poses an unmitigated fire or structural threat to neighbors.',
      criteria: [
        {
          id: 'accommodation',
          label: 'Valid Familiar Accommodation',
          explanation: 'Does Barnaby’s certificate legally override Clause 9?',
        },
        {
          id: 'causation',
          label: 'Source of Ceiling & Smoke Damage',
          explanation: 'Did Cinder—or an exploded toaster and Sunday marshmallow roasts—scorch the rafters?',
        },
        {
          id: 'safety',
          label: 'Ongoing Building Safety',
          explanation: 'Can Cinder stay safely if strict muzzle conditions are enforced?',
        },
      ],
      benchQuestions: [
        'Ask Barnaby whether he ever takes off Cinder’s mithril muzzle inside Apartment 14C.',
        'Ask Gorgon Realty why it tolerates a two-headed hound in the penthouse while evicting a tiny wyvern.',
        'Consider whether damages without eviction—or strict muzzle probation—is the fairest order.',
      ],
      rulingOptions: {
        plaintiffWin: [
          'Judgment for Landlord — Eviction Ordered & $4,200 Repairs',
          'Judgment for Landlord — $1,500 Scorch Repair Fine, Wyvern Must Stay Muzzled',
        ],
        defenseWin: [
          'Judgment for Wizard — Protected Familiar, Eviction Denied ($0)',
          'Judgment for Wizard — Dismissed & Order Landlord to Pay Toaster Recall Share',
        ],
      },
    },
    lateDiscovery: {
      code: 'Court Exhibit C-1',
      title: 'Hallway Soot & Sugar-Caramel Residue Analysis',
      summary:
        'Lab analysis shows two distinct events: electrical ozone scorch above the desk (PyroToast 3000) AND burnt vanilla-marshmallow sugar inside Sunday’s smoke detector.',
      impactNote: 'Proves the toaster burned the ceiling while Cinder’s Sunday snacks tripped alarms.',
    },
    hiddenTruth:
      'The Rune-Toaster caused the big ceiling scorch, NOT Cinder—yet Barnaby actually did unmuzzle Cinder on Sundays to toast marshmallows, setting off two of the four hallway smoke alarms!',
  },
  {
    id: 'orbital-strawberry-heist',
    docketNumber: '26-SP-909',
    title: 'Orbital Station 9: The Zero-G Strawberry Heist',
    category: 'Space Admiralty Law',
    tone: 'SciFiFantasy',
    difficulty: 'Complex',
    publicSummary:
      'Commander Reyes accuses Chief Botanist Kai Takahashi of stealing and consuming the Station’s entire $18,000 genetically engineered "Aurora Strawberry" crop hours before an Earth VIP inspection.',
    claimOrCharge: 'Misappropriation of Orbital Botanical Assets & False Airlock Log',
    reliefSought: 'Docked 3 months hazard pay ($18,000) & brig confinement',
    plaintiff: {
      partyLabel: 'Prosecution Counsel',
      clientName: 'Commander Elena Reyes (Station 9 Command)',
      objective:
        'Prove Botanist Kai harvested the 24 rare strawberries in Bay 4, ate them during the night shift, and falsified a micro-meteor alert to cover up the missing trays.',
      confidentialFacts: [
        'At 03:10 UTC, Bay 4 biometric lock opened using Kai Takahashi’s thumbprint.',
        'Twenty-four Aurora Strawberries—grown over 8 months at $750 per berry—vanished by 06:00 UTC.',
        'Medical bay bio-scanner detected elevated glucose and vitamin C traces on Kai’s flight suit sleeve.',
        'Commander Reyes privately promised one Aurora Strawberry to each of three visiting Space Senators to secure Station 9’s budget renewal.',
      ],
      vulnerability:
        'Cleaning drone Unit B-7 had a malfunctioning "Organic Waste Vacuum" directive that night and swept Bay 4 right after Kai left.',
      exhibits: [
        {
          id: 'p-orb-1',
          code: 'Exhibit P-1',
          title: 'Bay 4 Airlock Thumbprint Log (03:10 UTC)',
          summary:
            'Only Kai Takahashi’s biometric ID entered the hydroponic vault between midnight and 06:00 UTC.',
          tacticalNote: 'Establishes exclusive opportunity.',
        },
        {
          id: 'p-orb-2',
          code: 'Exhibit P-2',
          title: 'Flight Suit Sleeve Spectroscopy Scan',
          summary:
            'Lab scan shows trace fructose and crimson anthocyanin pigment matching Aurora Strawberry DNA on Kai’s left cuff.',
          tacticalNote: 'Strong forensic link between Kai and the missing berries.',
        },
        {
          id: 'p-orb-3',
          code: 'Exhibit P-3',
          title: 'Mission Budget Valuation ($18,000)',
          summary:
            'Accounts for 8 months of orbital LED power, nutrient mist, and VIP diplomatic tasting allocation.',
          tacticalNote: 'Quantifies the severe mission impact.',
        },
      ],
      wildcard: {
        id: 'wc-p-orb',
        title: 'Call Botanist Kai to the Airlock Stand',
        category: 'Witness Summons',
        description:
          'Put Kai on the Hot Seat to explain how strawberry pigment ended up on his flight suit sleeve at 3 AM.',
        effectText: 'Hot Seat triggered against Defense for 2 rapid questions!',
        summonHotSeat: true,
      },
    },
    defense: {
      partyLabel: 'Defense Counsel',
      clientName: 'Chief Botanist Kai Takahashi',
      objective:
        'Prove Kai entered Bay 4 solely to rescue the berries from a lethal coolant leak, and that rogue maintenance bot B-7 vacuumed the harvested basket into the composter.',
      confidentialFacts: [
        'At 03:05 UTC, Hydro-Tray 2 ruptured a glycol coolant hose; Kai sprinted in to snip the 24 berries off the poisoned vines—getting juice on his cuff from one squished berry.',
        'Kai placed the 24 rescued berries inside a labeled mesh basket on the prep counter and ran to Engineering to shut off the glycol pump.',
        'While Kai was gone for 6 minutes, rogue Cleaning Bot B-7 entered via the service vent and vacuumed the entire unattended basket as "unsecured organic debris."',
        'Commander Reyes suppressed B-7’s maintenance error log because Reyes built B-7’s cleaning script personally.',
      ],
      vulnerability:
        'Kai did eat ONE bruised berry right after snipping it ("for quality testing"), though the other 23 went into the basket.',
      exhibits: [
        {
          id: 'd-orb-1',
          code: 'Exhibit D-1',
          title: 'Hydro-Tray 2 Coolant Pressure Drop (03:04 UTC)',
          summary:
            'Telemetry confirms a real glycol leak six minutes BEFORE Kai’s thumbprint opened Bay 4.',
          tacticalNote: 'Proves Kai’s 3 AM visit was an emergency rescue.',
        },
        {
          id: 'd-orb-2',
          code: 'Exhibit D-2',
          title: 'Cleaning Bot B-7 Composter Weight Spike',
          summary:
            'Logs +420 grams of "sweet red biomass" ingested at 03:19 UTC in Bay 4—exact weight of 23 Aurora Strawberries.',
          tacticalNote: 'Explains where the missing crop actually went!',
        },
        {
          id: 'd-orb-3',
          code: 'Exhibit D-3',
          title: 'Bot Code Author Signature ("E_REYES")',
          summary:
            'Shows Commander Reyes personally wrote B-7’s aggressive "Clear All Countertops Before VIPs" subroutine.',
          tacticalNote: 'Turns the Commander’s own script into the culprit.',
        },
      ],
      wildcard: {
        id: 'wc-d-orb',
        title: 'Inspect the Composter Biomass Jar',
        category: 'Surprise Evidence',
        description:
          'Reveal an untouched sample tube from Bot B-7’s bin containing 23 intact strawberry stems.',
        effectText: 'Physical proof from Bot B-7 admitted (+30s argument boost)!',
        bonusSeconds: 30,
      },
    },
    judge: {
      legalStandard: 'Space Admiralty Code — Beyond Reasonable Doubt',
      standardExplanation:
        'Station Command must prove intentional theft of the crop rather than an emergency rescue thwarted by automated station machinery.',
      criteria: [
        {
          id: 'purpose',
          label: 'Lawful Emergency Entry',
          explanation: 'Did Kai enter Bay 4 to save the crop from glycol contamination?',
        },
        {
          id: 'culprit',
          label: 'Fate of the 24 Berries',
          explanation: 'Did Kai eat the crop, or did Bot B-7 vacuum 23 of them?',
        },
        {
          id: 'command-fault',
          label: 'Command Oversight',
          explanation: 'Did Commander Reyes’s own bot script cause the loss?',
        },
      ],
      benchQuestions: [
        'Ask Kai directly whether he ate ANY strawberries that night, even a bruised one.',
        'Ask Commander Reyes why Bot B-7’s 03:19 UTC composter log was left out of the indictment.',
        'Weigh whether one eaten berry equals stealing an $18,000 crop.',
      ],
      rulingOptions: {
        plaintiffWin: [
          'Guilty — Full $18,000 Hazard Pay Docked & Brig',
          'Guilty of Unauthorized Snacking Only — $750 Fine (1 Berry)',
        ],
        defenseWin: [
          'Not Guilty — Acquitted (Bot B-7 Caused the Loss)',
          'Not Guilty — Commendation for Saving Bay 4 From Glycol',
        ],
      },
    },
    lateDiscovery: {
      code: 'Court Exhibit C-1',
      title: 'Bay 4 Counter Swab & Composter Stem Count',
      summary:
        'Forensic audit recovers 23 intact berry stems inside Bot B-7’s sealed hopper—leaving exactly 1 strawberry unaccounted for between 03:10 and 03:19 UTC.',
      impactNote: 'Accounts for 23 berries in the bot while spotlighting the 1 missing berry.',
    },
    hiddenTruth:
      'Kai rushed in to save the crop from glycol, ate ONE squished berry on the spot, and placed the other 23 in a basket—only for Commander Reyes’s overzealous cleaning bot B-7 to vacuum them into oblivion six minutes later!',
  },
];

export const CURATED_CASES: CaseFile[] = [
  ...MURDER_CRIMINAL_CASES,
  ...ORIGINAL_CASES.map((c) => {
    const extra = CASE_ENRICHMENTS[c.id];
    return extra ? { ...c, statutes: extra.statutes, witnesses: extra.witnesses } : c;
  }),
];
