import type { CaseStatute, CaseWitness } from '../types/game.ts';

export interface CaseEnrichment {
  statutes: CaseStatute[];
  witnesses: CaseWitness[];
}

export const CASE_ENRICHMENTS: Record<string, CaseEnrichment> = {
  'sourdough-sabotage': {
    statutes: [
      {
        code: 'Restatement (Second) of Torts § 282',
        title: 'Ordinary Negligence & Duty of Care',
        summary:
          'Failure to exercise the care a reasonably prudent commercial tenant would use when handling caustic descalers near food prep zones.',
      },
      {
        code: 'Comparative Fault Doctrine (§ 1714)',
        title: 'Proportional Allocation of Fault',
        summary:
          'Even if Defense was careless, damages may be reduced or barred if Plaintiff violated building storage rules or caused the harm.',
      },
    ],
    witnesses: [
      {
        id: 'w-sour-1',
        name: 'Nico Alvarez',
        role: 'Volt & Velvet Night Barista',
        side: 'defense',
        publicSummary: 'Rinsed the espresso boiler in the basement sink at 9:42 PM.',
        directTestimony:
          'I flushed the boiler strictly inside the deep utility sink twelve feet from Julian’s rack and wiped every drop on the counter before locking up.',
        crossExamHook:
          'Nico admits he skipped writing the mandatory chemical flush entry in the city health binder because he was running late for the last train.',
      },
      {
        id: 'w-sour-2',
        name: 'Ricky Cho',
        role: 'Moreau Bakery Night Delivery Driver',
        side: 'neutral',
        publicSummary: 'Loaded flour sacks in the basement at 11:48 PM—five minutes before texting a friend.',
        directTestimony:
          'I rolled the mop cart past Julian’s shelf around 11:45 PM. It was already 94 degrees down there and stuffy, so I hurried out.',
        crossExamHook:
          'At 11:51 PM Ricky texted his friend: "Bro I just clipped Julian’s weird dough jar with the mop bucket, hope the lemon cleaner didn’t splash in lol."',
      },
    ],
  },
  'phantom-drone': {
    statutes: [
      {
        code: '14 C.F.R. Part 107 / FAA Airspace Rule',
        title: 'Low-Altitude Unmanned Aircraft Operations',
        summary:
          'Commercial drones must avoid reckless operation near structures and maintain functional obstacle-avoidance safeguards.',
      },
      {
        code: 'Restatement of Torts § 159 (Aerial Trespass)',
        title: 'Immediate Reaches Airspace Intrusion',
        summary:
          'Flight entering the immediate usable airspace of private property constitutes actionable trespass if it causes physical harm.',
      },
    ],
    witnesses: [
      {
        id: 'w-drone-1',
        name: 'Devon Park',
        role: 'Brunch Guest & Amateur Photographer',
        side: 'plaintiff',
        publicSummary: 'Was sitting on the conservatory patio at 11:14 AM when Unit #44 descended.',
        directTestimony:
          'I heard an aggressive high-pitched buzz skim right over the glass ridge at roof height, then two tacos and a charred drone battery dropped straight through the orchids.',
        crossExamHook:
          'Devon’s own brunch selfie background clearly shows the 9-foot silver-lined party swan bobbing right next to the conservatory chimney.',
      },
      {
        id: 'w-drone-2',
        name: 'Tessa Ward',
        role: 'TacoDart Fleet Safety Lead',
        side: 'defense',
        publicSummary: 'Reviewed Unit #44’s weekend software build and wind telemetry.',
        directTestimony:
          'Unit #44 was lawfully descending to 414 Maple St when a sudden 31 mph gust whipped an unmarked helium swan directly into its starboard rotor.',
        crossExamHook:
          'TacoDart pushed a silent "Battery Saver" weekend firmware patch that cut lateral lidar scan distance by 40%.',
      },
    ],
  },
  'midnight-espresso-heist': {
    statutes: [
      {
        code: 'Cal. Penal Code § 459 (Commercial Burglary)',
        title: 'Unlawful Entry With Intent to Commit Theft',
        summary:
          'Entering a locked commercial premises with specific intent to steal or commit a felony at the moment of entry.',
      },
      {
        code: 'Shopkeeper’s & Owner’s Consent Defense',
        title: 'Good-Faith Claim of Right / Mistake of Fact',
        summary:
          'An honest belief that one had permission or ownership rights negates felonious criminal intent.',
      },
    ],
    witnesses: [
      {
        id: 'w-heist-1',
        name: 'Officer Grant Bell',
        role: 'Responding Patrol Officer',
        side: 'plaintiff',
        publicSummary: 'Stopped Julian Vance outside the café at 2:16 AM with the espresso grinder.',
        directTestimony:
          'Vance came out the side alley carrying a commercial grinder wrapped in a canvas tarp and initially told me he was "taking it for deep cleaning."',
        crossExamHook:
          'Vance didn’t run, had a working front keyfob on his keychain, and handed Officer Bell a faded receipt from 2023 showing Vance’s credit card bought the grinder.',
      },
      {
        id: 'w-heist-2',
        name: 'Sasha Patel',
        role: 'Café Co-Owner & Bookkeeper',
        side: 'neutral',
        publicSummary: 'Signed the partnership dissolution notice three days before the midnight incident.',
        directTestimony:
          'Our breakup agreement froze all café equipment pending inventory division on Monday—nobody was authorized to remove appliances at 2 AM.',
        crossExamHook:
          'Sasha changed the front door padlock on Tuesday afternoon without texting Vance, leaving Vance’s old keyfob active on the back service door.',
      },
    ],
  },
  'haunted-thermostat': {
    statutes: [
      {
        code: 'Implied Warranty of Habitability (Civ. Code § 1941)',
        title: 'Duty to Maintain Safe Heating & Utilities',
        summary:
          'Landlords must maintain working heating and safe electrical systems and may not harass tenants by remotely sabotaging climate controls.',
      },
      {
        code: 'Constructive Eviction & Privacy Breach',
        title: 'Unlawful Utility Manipulation',
        summary:
          'Deliberately rendering a unit unlivable or monitoring inside occupancy violates statutory quiet enjoyment.',
      },
    ],
    witnesses: [
      {
        id: 'w-therm-1',
        name: 'Liam O’Connor',
        role: 'HVAC Smart-Home Technician',
        side: 'plaintiff',
        publicSummary: 'Inspected Unit 4B’s wall thermostat firmware and cloud audit logs.',
        directTestimony:
          'Every time the tenant missed a rent reminder email by 24 hours, an administrator account pushed a "54°F Eco Lock" schedule override at midnight.',
        crossExamHook:
          'The cloud schedule also triggered once while Plaintiff was out of town—when Plaintiff’s own smart-plug space heater tripped the sub-panel breaker.',
      },
      {
        id: 'w-therm-2',
        name: 'Arthur Sterling',
        role: 'Building Property Manager',
        side: 'defense',
        publicSummary: 'Configured the building’s automated green-energy thermostat template.',
        directTestimony:
          'We enabled city-mandated night setbacks to stop tenants from running 85°F heat with windows cracked open in January.',
        crossExamHook:
          'Only Unit 4B—the sole tenant suing over mold repairs—had its PIN lock changed to prevent local manual override.',
      },
    ],
  },
  'algorithm-trade-secret': {
    statutes: [
      {
        code: 'Defend Trade Secrets Act (18 U.S.C. § 1836)',
        title: 'Misappropriation of Proprietary Trade Secrets',
        summary:
          'Protects confidential formulas, source code, or pricing models that derive independent economic value from not being generally known.',
      },
      {
        code: 'Cal. Bus. & Prof. Code § 16600',
        title: 'Employee Mobility & General Skill Exception',
        summary:
          'Former employees cannot be barred from using general industry knowledge or clean-room algorithms built from public math.',
      },
    ],
    witnesses: [
      {
        id: 'w-algo-1',
        name: 'Dr. Nina Cho',
        role: 'Independent Code Forensics Auditor',
        side: 'neutral',
        publicSummary: 'Compared NovaCart’s legacy pricing engine against Vance’s new startup repo.',
        directTestimony:
          'Both codebases share a 94% identical variable-decay constant table and an unusual typo ("defualt_margin") inside the seasonal elasticity module.',
        crossExamHook:
          'That exact constant table—including the typo—was published two years ago in an open-source MIT-licensed paper co-authored by Vance before joining NovaCart.',
      },
      {
        id: 'w-algo-2',
        name: 'Derek Vance',
        role: 'Former Principal ML Engineer',
        side: 'defense',
        publicSummary: 'Left NovaCart after his severance dispute and launched PulsePrice AI.',
        directTestimony:
          'I rebuilt my pricing architecture from scratch on a clean laptop using my own 2023 university whitepaper.',
        crossExamHook:
          'Vance’s Git commit log shows he plugged a personal USB-C backup drive into his NovaCart workstation 20 minutes before his exit interview.',
      },
    ],
  },
  'wedding-dj-disaster': {
    statutes: [
      {
        code: 'UCC § 2-314 / Common Law Contract Breach',
        title: 'Material Breach & Substantial Performance',
        summary:
          'A party hired for specialized event services breaches the contract if defective performance destroys the core purpose of the reception.',
      },
      {
        code: 'Consequential Damages (Hadley v. Baxendale)',
        title: 'Foreseeable Emotional & Event Losses',
        summary:
          'Recovery beyond a refund requires proof that special damages were reasonably foreseeable when the contract was signed.',
      },
    ],
    witnesses: [
      {
        id: 'w-dj-1',
        name: 'Toby Morales',
        role: 'Banquet Hall Sound Engineer',
        side: 'neutral',
        publicSummary: 'Worked the reception hall AV rack when the wrong audio track played.',
        directTestimony:
          'DJ Fizz’s laptop auto-cued a viral diss track over the first-dance speakers for 14 seconds before I killed the master house fader.',
        crossExamHook:
          'The groom’s best man had plugged his own phone into Channel 2 five minutes earlier during speeches without telling the DJ.',
      },
      {
        id: 'w-dj-2',
        name: 'Chloe Bennett',
        role: 'Wedding Planner',
        side: 'plaintiff',
        publicSummary: 'Sent DJ Fizz the locked cue sheet 72 hours before the ceremony.',
        directTestimony:
          'We marked "Etta James — At Last" in bold red on line 1. DJ Fizz arrived 25 minutes late and never ran a pre-reception soundcheck.',
        crossExamHook:
          'The couple signed a last-minute contract addendum waiving liability for guest-connected auxiliary devices.',
      },
    ],
  },
  'flamingo-insurrection': {
    statutes: [
      {
        code: 'Restatement of Property — CC&R Covenants',
        title: 'Reasonable Enforcement of HOA Architectural Rules',
        summary:
          'HOA fines are enforceable only if applied consistently, without selective retaliation, and within the plain wording of the bylaws.',
      },
      {
        code: 'First Amendment / Expressive Lawn Display',
        title: 'Overbreadth & Arbitrary Fine Review',
        summary:
          'Vague bans on "non-traditional lawn ornamentation" cannot be enforced selectively against a single dissenting homeowner.',
      },
    ],
    witnesses: [
      {
        id: 'w-flam-1',
        name: 'Brenda Vance',
        role: 'HOA Architectural Chair',
        side: 'plaintiff',
        publicSummary: 'Issued the 14 consecutive $100 daily fines for 47 plastic flamingos.',
        directTestimony:
          'Bylaw 9.3 caps front-yard seasonal figurines at two items under 18 inches. Forty-seven neon flamingos arrayed in battle formation clearly violated the rule.',
        crossExamHook:
          'Board minutes show Brenda’s next-door neighbor kept twelve ceramic gnomes on his porch all summer without receiving a single citation.',
      },
      {
        id: 'w-flam-2',
        name: 'Gary Miller',
        role: 'Corner-Lot Homeowner',
        side: 'defense',
        publicSummary: 'Installed the flamingo squad after his birdbath permit was rejected.',
        directTestimony:
          'Bylaw 9.3 only restricts "permanent concrete statuary"—my flamingos are removable holiday-grade yard art honoring National Flamingo Day.',
        crossExamHook:
          'Gary cemented the lead "Commander Pinky" flamingo into a flowerpot with quick-set mortar so nobody could pull it up.',
      },
    ],
  },
  'temporal-parking-ticket': {
    statutes: [
      {
        code: 'Municipal Meter Code § 12.04',
        title: 'Strict Liability for Expired Meter Parking',
        summary:
          'A vehicle parked beyond paid meter duration violates § 12.04 regardless of operator intent—unless valid time-dilation exemption applies.',
      },
      {
        code: 'Chrono-Transit Act § 88(b)',
        title: 'Relativistic Time-Loop Grace Period',
        summary:
          'Registered temporal couriers are granted a 15-minute local-frame buffer when causality loops displace departure timestamps.',
      },
    ],
    witnesses: [
      {
        id: 'w-time-1',
        name: 'Officer K. Vance',
        role: 'Metro Chrono-Traffic Enforcer',
        side: 'plaintiff',
        publicSummary: 'Issued citation #4490-T at 14:02 PM—two minutes before the vehicle technically arrived.',
        directTestimony:
          'The meter display read EXPIRED in crimson plasma, and a hover-sedan occupied Space 4B for three consecutive temporal cycles without paying.',
        crossExamHook:
          'The citation timestamp (14:02) predates the parking app’s bank confirmation (14:04) solely because of Officer Vance’s own miscalibrated tachyon watch.',
      },
      {
        id: 'w-time-2',
        name: 'Dr. Aris Thorne',
        role: 'Department of Temporal Weights & Measures',
        side: 'neutral',
        publicSummary: 'Audited the curb meter’s quartz-tachyon clock drift.',
        directTestimony:
          'Curb Meter 4B ran 11 minutes fast relative to Greenwich Mean Spacetime due to an unshielded flux capacitor idling across the street.',
        crossExamHook:
          'Even after adjusting for the 11-minute clock drift, Defendant still stayed parked for 47 minutes on a 30-minute meter.',
      },
    ],
  },
  'wizard-sublet-wyvern': {
    statutes: [
      {
        code: 'Arcane Residential Tenancy Code § 404',
        title: 'Prohibition on Unregistered Fire-Breathing Familiars',
        summary:
          'Tenants may keep domestic familiars under 20 lbs, but scorch-capable draconic sub-tenants require landlord written endorsement and warded ceilings.',
      },
      {
        code: 'Implied Warranty of Safe Appliances (§ 7B)',
        title: 'Defective Enchanted Fixture Liability',
        summary:
          'Landlords who supply uninspected enchanted appliances remain liable for fires originating from faulty runes.',
      },
    ],
    witnesses: [
      {
        id: 'w-wyv-1',
        name: 'Aldous Finch',
        role: 'Downstairs Apothecary Tenant',
        side: 'plaintiff',
        publicSummary: 'Heard wingbeats above his ceiling and smelled toasted marshmallows on Sunday.',
        directTestimony:
          'Every Sunday at 4 PM I heard chirping, flapping, and claws scraping the floorboards—followed by hallway smoke detectors screaming.',
        crossExamHook:
          'Aldous also testified the ceiling scorch smelled sharply of metallic ozone and burnt copper wire—NOT dragon sulfur.',
      },
      {
        id: 'w-wyv-2',
        name: 'Pippa Thorne',
        role: 'Guild Fire Ward Inspector',
        side: 'neutral',
        publicSummary: 'Tested the soot pattern above the kitchenette and inspected Cinder’s brass muzzle.',
        directTestimony:
          'The deep 3-foot ceiling char directly matches a recalled PyroToast 3000 rune-coil short-circuit.',
        crossExamHook:
          'Inside Sunday’s smoke detector vents, Pippa also scraped off sticky caramelized marshmallow residue consistent with open-flame snacking.',
      },
    ],
  },
  'orbital-strawberry-heist': {
    statutes: [
      {
        code: 'Orbital Admiralty Code Art. 14',
        title: 'Misappropriation of Station Life-Support Crops',
        summary:
          'Unauthorized consumption or destruction of high-value station hydroponics carries hazard-pay forfeiture unless done in bona fide emergency salvage.',
      },
      {
        code: 'Maritime Emergency Necessity Doctrine',
        title: 'Privilege to Harvest During Equipment Failure',
        summary:
          'Crew acting urgently to rescue station assets from toxic coolant leaks are immune from theft charges for damaged or salvaged goods.',
      },
    ],
    witnesses: [
      {
        id: 'w-orb-1',
        name: 'Lt. Samira Patel',
        role: 'Station 9 Night Duty Engineer',
        side: 'neutral',
        publicSummary: 'Received the glycol leak alarm at 03:04 UTC and saw Kai sprint past Engineering.',
        directTestimony:
          'Kai yelled "Bay 4 coolant rupture!" while holding a stained cuff and immediately shut off the main glycol valve—saving the remaining orchid and lettuce bays.',
        crossExamHook:
          'Patel noticed Kai chewing something red while sprinting down Corridor C at 03:13 UTC.',
      },
      {
        id: 'w-orb-2',
        name: 'Dr. Kai Takahashi',
        role: 'Chief Botanist (Defendant)',
        side: 'defense',
        publicSummary: 'Harvested the 24 berries into a labeled mesh basket during the 03:05 UTC leak.',
        directTestimony:
          'I clipped all 24 berries off the poisoned vines to save them, put them in the basket on the counter, and ran to shut the glycol pump.',
        crossExamHook:
          'Kai admits popping ONE squished berry into his mouth "to test if glycol contaminated the fruit," though Bot B-7 ate the other 23.',
      },
    ],
  },
};
