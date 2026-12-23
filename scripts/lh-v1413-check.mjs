import fs from "node:fs";
import path from "node:path";

const root = process.cwd();
const read = (rel) => fs.readFileSync(path.join(root, rel), "utf8");
let failed = 0;

function check(label, cond) {
  if (cond) console.log("PASS:", label);
  else {
    console.error("FAIL:", label);
    failed++;
  }
}

function walk(dir, acc = []) {
  for (const name of fs.readdirSync(dir)) {
    const p = path.join(dir, name);
    const st = fs.statSync(p);
    if (st.isDirectory()) walk(p, acc);
    else acc.push(p);
  }
  return acc;
}

const rootTsx = read("src/routes/__root.tsx");
const gameApp = read("src/components/lh/GameApp.tsx");
const engine = read("src/game/engine.ts");
const types = read("src/game/types.ts");
const sound = read("src/game/sound.ts");
const toggles = read("src/components/lh/SoundToggles.tsx");
const play = read("src/components/lh/Play.tsx");
const instr = read("src/components/lh/Instructions.tsx");
const people = read("src/game/people.ts");
const events = read("src/game/events.ts");
const londonMap = read("src/components/lh/LondonMap.tsx");
const styles = read("src/styles.css");
const articlesPath = "src/game/chronicleArticles.ts";
const articles = fs.existsSync(path.join(root, articlesPath)) ? read(articlesPath) : "";
const chronicleUi = play + (fs.existsSync(path.join(root, "src/components/lh/ChronicleBroadsheet.tsx")) ? read("src/components/lh/ChronicleBroadsheet.tsx") : "");

const EXPECTED_ARTICLES = [
  {
    "id": "mc01",
    "headline": "DISPUTE OVER OMNIBUS STANDS IN CHEAPSIDE",
    "body": "Three rival omnibus proprietors appeared before the aldermen yesterday after their conductors came to blows over a patch of kerb outside Bow Church. The Bench fined each party five shillings and advised them to keep their horses out of the shopfronts."
  },
  {
    "id": "mc02",
    "headline": "THE GREAT BELL FOR WESTMINSTER",
    "body": "Gentlemen of the Board of Works report that the new sixteen-ton bell for the Clock Tower at Westminster has been safely landed at the river stairs. Crowds gathered along the bridge to watch the dray-horses pull it yard by yard through the mud."
  },
  {
    "id": "mc03",
    "headline": "UNLICENSED ORGAN-GRINDERS IN BLOOMSBURY",
    "body": "A petition signed by fourteen barristers and two clergymen complains that street-organs outside Russell Square have rendered serious study impossible between eleven and three. One correspondent notes that the same monkey has now learned to doff its cap at the parish beadle."
  },
  {
    "id": "mc04",
    "headline": "VESTRY QUARREL OVER NEW GAS-POSTS",
    "body": "The St Pancras vestry adjourned in high dudgeon after two hours of debate on whether copper or iron brackets best suit the parish lanterns. Meanwhile, the lane behind the coal-wharf remains as dark as it was under King George."
  },
  {
    "id": "mc05",
    "headline": "A PRIZE MARROW AT COVENT GARDEN",
    "body": "A market-gardener from Fulham drew a brisk crowd at dawn with a vegetable marrow weighing thirty-one pounds and shaped, according to several onlookers, remarkably like a retired magistrate. It was purchased for twelve shillings by a chop-house in Fleet Street."
  },
  {
    "id": "mc06",
    "headline": "CONCERNING THE SMELL OF THE THAMES",
    "body": "Letters continue to arrive from riverside parishes urging Parliament to settle the question of the main drainage before another warm season returns. A gentleman from Lambeth writes that his silver tea-spoons now tarnish merely by being left near an open window."
  },
  {
    "id": "mc07",
    "headline": "STRAY SWAN DETAINED AT SOUTHWARK",
    "body": "A large river swan of decidedly hostile temper held the steps of a Borough tavern for nearly an hour yesterday morning, refusing passage to both the pot-boy and the postman. It was at last coaxed back to the water with half a stale loaf and a broom."
  },
  {
    "id": "mc08",
    "headline": "COMPLAINT AGAINST THE PENNY POST",
    "body": "A merchant of Cornhill begs to know why a letter posted to Clapham on Monday reached him again on Wednesday marked \\\"Not Known at This Address,\\\" despite his having resided there twenty years. The Post Office attributes the delay to smudged sealing-wax."
  },
  {
    "id": "mc09",
    "headline": "TEA-CLIPPERS RACING FOR WEST INDIA DOCKS",
    "body": "Two Foochow clippers were sighted off the Nore at daybreak, running neck and neck for the first bonus on the new season's chest-tea. Brokers on Mincing Lane have already laid brisk wagers on which skipper clears the lock-gates first."
  },
  {
    "id": "mc10",
    "headline": "CRIMEAN TRANSPORT PAID OFF AT WOOLWICH",
    "body": "The steam-transport *Harbinger* discharged the last of her cavalry stores and returned regiments at Woolwich yesterday morning. Several officers were observed taking the first packet upriver in search of dry boots and a decent chop."
  },
  {
    "id": "mc11",
    "headline": "UNUSUAL CARGO AT LIMEHOUSE BASIN",
    "body": "Customs officers spent four hours cataloguing an East Indiaman's private consignment of Burmese brassware, pickled limes, and thirty-two crates of pressed ferns. Two crates of unlabeled grey stone were held back for inspection by the British Museum."
  },
  {
    "id": "mc12",
    "headline": "PACKET-BOAT DELAYED OFF DOVER",
    "body": "The Calais mail-packet arrived three hours behind her timetable after drifting in a thick channel haze with her bell ringing continuously. Passengers report that the sea was flat as pewter and the gulls refused to leave the rigging."
  },
  {
    "id": "mc13",
    "headline": "THE QUESTION OF WIDE SKIRTS IN CABRIOLETS",
    "body": "A correspondent from Mayfair observes that the latest steel-hooped petticoats have made it nearly impossible for two ladies to share a hansom without leaving the doors half-latched. Several cabmen have begun charging an extra sixpence for \\\"excess circumference.\\\""
  },
  {
    "id": "mc14",
    "headline": "CONCERT OF HANDEL AT SYDENHAM",
    "body": "Upwards of nine thousand Londoners took the rail to the Crystal Palace at Sydenham for yesterday's rehearsal, where the great chorus was audible as far as the carriage-park. Refreshment stalls ran dry of ginger-beer by four o'clock."
  },
  {
    "id": "mc15",
    "headline": "PRIVATE AUCTION IN BELGRAVIA",
    "body": "A collection of seventeenth-century astrolabes and Venetian mirrors fetched surprising sums at a closed sale off Grosvenor Square last evening. Several lots were knocked down to bidders who never lowered their hats or gave their names to the clerk."
  },
  {
    "id": "mc16",
    "headline": "A WAGER AT THE CARLTON CLUB",
    "body": "Two gentlemen of the club have settled a twenty-guinea wager on whether a man may walk from Temple Bar to Hyde Park Corner at noon without passing three chimney-sweeps. The gentleman who bet against the sweeps lost before he reached the Strand."
  },
  {
    "id": "mc17",
    "headline": "A PEA-SOUPER OF THE OLD SCHOOL",
    "body": "Link-boys did a brisk trade along Fleet Street before three o'clock yesterday as a yellow river-fog swallowed the upper stories of every house. One cabman drove twice around Lincoln's Inn Fields under the impression he was crossing Holborn."
  },
  {
    "id": "mc18",
    "headline": "CELLARS FLOODED IN WHITECHAPEL",
    "body": "Two days of steady downpour have turned the lower courts off Commercial Road into ankle-deep brooks. Parish carpenters were seen laying planks across the gutters so shopkeepers might reach their own doorsteps."
  },
  {
    "id": "mc19",
    "headline": "COAL-BARGES ICE-BOUND ABOVE PUTNEY",
    "body": "A sharp east wind has glazed the upper reaches of the Thames, slowing coal deliveries to the City wharves. Householders are advised that best Wallsend has risen two shillings a ton since Monday."
  },
  {
    "id": "mc20",
    "headline": "GREENWICH TIME-BALL OBSERVED CLEARLY",
    "body": "For the first time in a fortnight, the crimson ball at the Royal Observatory dropped against a clean sky at one o'clock sharp. Ship-masters in the Pool set their chronometers accordingly, though two captains swore their watches had lost a minute overnight."
  },
  {
    "id": "mc21",
    "headline": "LAMP-POSTS BURNING AT NOONDAY",
    "body": "The Gas Light and Coke Company kept the main thoroughfares lit past midday as coal-smoke pinned the mist to the roofs. Clerks at the Bank of England worked by tallow candles as though it were midnight."
  },
  {
    "id": "mc22",
    "headline": "CURIOUS SILENCE AMONG THE ROOKS",
    "body": "Readers near Gray's Inn Gardens report that the rooks have not uttered a sound since Thursday, sitting motionless in the bare elms even when carriages rattle beneath. An amateur naturalist attributes it to barometric pressure."
  },
  {
    "id": "mc23",
    "headline": "UNUSUAL NUMBER OF STOPPED WATCHES",
    "body": "A Clerkenwell watchmaker writes that nineteen pocket-watches were brought to his counter yesterday morning, every one stopped within two minutes of three o'clock. He blames damp air from the river, though none of the springs showed rust."
  },
  {
    "id": "mc24",
    "headline": "LETTERS CONCERNING SLEEPING HABITS",
    "body": "So many correspondents have written of waking at the same hour with the impression that a bell had just ceased ringing that the Editor must beg readers to spare further accounts. London is a noisy metropolis, and the wind plays tricks upon the chimney-pots."
  },
  {
    "id": "mc25",
    "headline": "HOUSEHOLDERS URGED TO CHECK THEIR LATCHES",
    "body": "Constables in three wards note a peculiar spate of front doors found standing neatly ajar at daybreak with nothing stolen from the hall. The Yard reminds citizens to draw the chain at night and refrain from repeating idle alley-talk."
  },
  {
    "id": "mc26",
    "headline": "THE QUESTION OF OLD SMITHFIELD",
    "body": "Aldermen and butchers spent a spirited afternoon debating whether the empty pens of old Smithfield ought to become a public garden, a dead-meat market, or a grand terminus. A citizen in the gallery suggested leaving the ground alone until someone remembers how to sweep it."
  },
  {
    "id": "mc27",
    "headline": "ESCAPED PARROT IN LINCOLN'S INN",
    "body": "A grey African parrot belonging to a Chancery solicitor perched atop the pump in New Square for three hours yesterday, loudly repeating \\\"Adjourned with costs!\\\" to every clerk who passed beneath. It was at last tempted down with a Brazil nut and a folded brief."
  },
  {
    "id": "mc28",
    "headline": "PENNY STEAMBOAT CROWDING AT HUNGERFORD",
    "body": "The Watermen's Company has issued a fresh warning after a river steamer bound for London Bridge departed with twenty-four passengers more than her bench-tickets allowed. Two gentlemen lost their tall hats to the funnel-smoke before reaching Blackfriars."
  },
  {
    "id": "mc29",
    "headline": "BROKEN PAVING-STONES IN HOLBORN",
    "body": "Shopkeepers along High Holborn complain that the paving board opened a trench for a water-main last Tuesday and have not been seen since. A crossing-sweeper has turned a tidy profit laying two barrel-staves over the pit at a halfpenny a crossing."
  },
  {
    "id": "mc30",
    "headline": "NEW HIPPOPOTAMUS VIEWED AT REGENT'S PARK",
    "body": "Crowds pressed three deep around the enclosure at the Zoological Gardens yesterday to view the river-horse taking its afternoon bath. Several young ladies expressed disappointment that the creature remained mostly submerged save for its ears."
  },
  {
    "id": "mc31",
    "headline": "ALLEGED SHORT WEIGHT IN COALS",
    "body": "An inspector of weights and measures summoned two carters in Bermondsey after their sacks of \\\"best Newcastle\\\" proved to contain nearly a stone of wet Thames gravel apiece. The magistrate remarked that London already possesses enough river-bed without paying for it by the bushel."
  },
  {
    "id": "mc32",
    "headline": "CLOCK AT ST DUNSTAN'S RUNNING FAST",
    "body": "Solicitors along Fleet Street note with vexation that St Dunstan's clock gained four minutes between Monday and Wednesday, causing two witnesses to miss their morning call. The parish clerk insists the fault lies with the vibration of the coal-waggons."
  },
  {
    "id": "mc33",
    "headline": "DISPUTE OVER A LOST UMBRELLA AT THE MUSEUM",
    "body": "A heated exchange occurred in the cloakroom of the British Museum after two antiquarians claimed the same whalebone umbrella with a brass duck's head. Neither gentleman would yield until the attendant produced a third identical umbrella from behind the umbrella-stand."
  },
  {
    "id": "mc34",
    "headline": "MAILS FROM BOMBAY VIA MARSEILLES",
    "body": "The overland Indian mails reached the General Post Office an hour ahead of schedule this morning, bringing commercial letters from Calcutta and indigo prices from Madras. Merchants report brisk demand for Bengal silk ahead of the winter season."
  },
  {
    "id": "mc35",
    "headline": "TIMBER-SHIP GROUNDED OFF GRAVESEND",
    "body": "A Norwegian barque carrying Baltic deal missed the channel at slack tide yesterday evening and rested softly on the mudbank off Gravesend. She floated clear at dawn with no damage beyond a bent bowsprit and a great deal of colourful language from the pilot."
  },
  {
    "id": "mc36",
    "headline": "NEW TELEGRAPH LINE TO THE COAST",
    "body": "Engineers report that the freshly strung telegraph wires along the South Eastern line are carrying dispatches cleanly despite the salt air. A farmer near Ashford complained that the humming of the posts in a high wind has unsettled his sheep."
  },
  {
    "id": "mc37",
    "headline": "ICE IMPORTED FROM NORWAY",
    "body": "Two vessels discharged four hundred tons of clear Wenham and Christiania lake-ice at the Regent's Canal basin yesterday for the use of West End confectioners and fishmongers. Street-boys gathered in force to catch the chips falling from the carts."
  },
  {
    "id": "mc38",
    "headline": "LECTURE ON FERNS AT THE ROYAL INSTITUTION",
    "body": "A capacity audience of ladies and gentlemen attended last evening's discourse on the classification of British ferns, illustrated with forty pressed specimens. Two elderly fellows in the third row slept peaceably through the spores and woke in time to applaud."
  },
  {
    "id": "mc39",
    "headline": "THE FASHION FOR MOURNING BROOCHES",
    "body": "Jewellers in Bond Street report a brisk trade in Whitby jet and woven-hair lockets this quarter, even among households that have suffered no recent bereavement. One shopkeeper observes that solemnity is always becoming by gas-light."
  },
  {
    "id": "mc40",
    "headline": "DISAGREEMENT AT A PICCADILLY BOOK-SALE",
    "body": "Bidding grew unusually sharp at Sotheby's yesterday over a water-stained seventeenth-century folio on Mesopotamian star-tables. The lot was carried off at ninety guineas by an agent acting for a private library that declined to be named in the catalogue."
  },
  {
    "id": "mc41",
    "headline": "LETTER ON THE NOISE OF MILK-CARTS",
    "body": "A retired colonel in Kensington begs the Editor to inquire why milk-men must announce their arrival at half-past five with a cry resembling a wounded peacock. He proposes that the parish issue them small wooden rattles instead."
  },
  {
    "id": "mc42",
    "headline": "APRIL SQUALLS OVER HYDE PARK",
    "body": "A sudden hailstorm scattered riders along Rotten Row yesterday afternoon, sending top-hats rolling halfway to the Serpentine. Within twenty minutes the sun broke out again as though nothing had occurred."
  },
  {
    "id": "mc43",
    "headline": "HEAT WAVE ON THE STRAND",
    "body": "Thermometers outside Charing Cross stood at eighty-two degrees at noon, driving cab-horses into the narrow strip of shade beneath the porticoes. Water-carts made three extra turns along the Strand to lay the dust."
  },
  {
    "id": "mc44",
    "headline": "RIVER-MIST CLOSES THE FERRY STAIRS",
    "body": "Watermen at Wapping and Rotherhithe tied up their wherries before dusk yesterday as a low bank of white mist rolled off the marshes. Voices carried clearly from shore to shore, though no lantern could be seen across ten yards of water."
  },
  {
    "id": "mc45",
    "headline": "SKATING ON THE SERPENTINE",
    "body": "Three nights of hard frost have borne skaters on the shallower reaches of the Serpentine, where the Humane Society's icemen stood ready with ladders and ropes. Vendors did a brisk trade in hot roasted chestnuts along the bank."
  },
  {
    "id": "mc46",
    "headline": "CHIMNEY-POTS DOWN IN SOUTHWARK",
    "body": "A stiff southwest gale unseated six chimney-pots along Borough High Street before daybreak, fortunately injuring only a greengrocer's cabbage-crate. Roofers are already asking double rates for ladder-work before Sunday."
  },
  {
    "id": "mc47",
    "headline": "ODD ECHO REPORTED IN ST PAUL'S GALLERY",
    "body": "A verger at St Paul's dismisses talk among visitors that the Whispering Gallery has begun returning words a half-second before the speaker finishes them. The Dean's office reminds sightseers that stone domes play tricks upon nervous ears."
  },
  {
    "id": "mc48",
    "headline": "UNCLAIMED COATS AT LONDON BRIDGE TERMINUS",
    "body": "The Left-Luggage clerk at London Bridge notes an unusual accumulation of neatly folded overcoats and valises left on the platform by passengers who never returned from the refreshment room. All articles will be auctioned if unclaimed at month's end."
  },
  {
    "id": "mc49",
    "headline": "CAB-HORSES REFUSING TWO CITY LANES",
    "body": "Drivers plying between Threadneedle Street and the river report that steady horses have taken to balking at two narrow turnings after dusk, even with blinkers on. Farriers blame a bad batch of oats or leaking gas-pipes beneath the flags."
  },
  {
    "id": "mc50",
    "headline": "PARISH ROLLS UNDER REVIEW",
    "body": "Several East End vestry clerks have met quietly to reconcile an unusual number of lodgers marked \\\"Removed, address unknown\\\" since the turn of the season. Officials assure the public that London's population is forever shifting with the work at the docks."
  }
];

// 1. Version & saves
check('VER = "1.413"', gameApp.includes('VER = "1.413"'));
check('displayVersion: "1.413"', engine.includes('displayVersion: "1.413"'));
check('APP_NAME = "London Horror v1.413"', rootTsx.includes('APP_NAME = "London Horror v1.413"'));
check('loadableVersion contains "1." + "412"', gameApp.includes('v === "1." + "412"'));
check("types.ts still has version: 1", /version:\s*1;/.test(types));

// 2. Booklet
check("Instructions.tsx has id: 21,", instr.includes("id: 21,"));
check("Page {page.id} of {last} logic intact", instr.includes("Page {page.id} of {last}"));
check("Instructions.tsx contains Edition v1.413", instr.includes("Edition v1.413"));
check("Instructions.tsx contains LONDON NOTICES & MISCELLANY", instr.includes("LONDON NOTICES & MISCELLANY"));
check("Instructions.tsx contains World & Case", instr.includes("World & Case"));
check("Instructions.tsx contains Table & Log", instr.includes("Table & Log"));
const pageCount = (instr.match(/^\s+id: \d+,/gm) || []).length;
check("MANUAL_PAGES has 21 pages", pageCount === 21);

// 3. Title music
check("sound.ts exports isAudioRunning", /export function isAudioRunning/.test(sound));
check("sound.ts exports tryAutoplayAudio", /export function tryAutoplayAudio/.test(sound));
check('sound.ts listens for "statechange"', sound.includes('"statechange"'));
check("GameApp.tsx calls tryAutoplayAudio()", gameApp.includes("tryAutoplayAudio()"));
check('GameApp.tsx contains data-audio-wake-cue=""', gameApp.includes('data-audio-wake-cue=""'));
check("GameApp.tsx contains Click anywhere for music", gameApp.includes("Click anywhere for music"));
check("SoundToggles.tsx contains isAudioRunning()", toggles.includes("isAudioRunning()"));
check(
  "SoundToggles wake branch returns early without setAudioPrefs",
  /if \(sound && !isAudioRunning\(\)\) \{\s*unlockAudio\(\);[\s\S]*?return;\s*\}/.test(toggles) &&
    /if \(music && !isAudioRunning\(\)\) \{\s*unlockAudio\(\);\s*return;\s*\}/.test(toggles),
);

// 4. Flat board
const srcFiles = walk(path.join(root, "src"));
const tiltHits = srcFiles.filter((f) => fs.readFileSync(f, "utf8").includes("lh-tilt-3d"));
check("no file in src/ contains lh-tilt-3d", tiltHits.length === 0);
check("LondonMap.tsx still contains lh-thames-mist", londonMap.includes("lh-thames-mist"));
check("LondonMap.tsx still contains lh-gaslamp-spot", londonMap.includes("lh-gaslamp-spot"));
check("LondonMap.tsx still contains lh-ink-scar", londonMap.includes("lh-ink-scar"));

// 5. Tactile CSS
check("styles.css contains .lh-btn-primary", styles.includes(".lh-btn-primary"));
check("styles.css contains .lh-btn-secondary", styles.includes(".lh-btn-secondary"));
check("styles.css contains translateY(-1px)", styles.includes("translateY(-1px)"));
check("styles.css contains translateY(1px)", styles.includes("translateY(1px)"));
check("styles.css contains transform: none !important", styles.includes("transform: none !important"));
check("styles.css contains .lh-pawn-halo", styles.includes(".lh-pawn-halo"));
const lanternBefore = styles.match(/\.lh-lantern-halo::before\s*\{[\s\S]*?\}/);
check(
  ".lh-lantern-halo::before contains inset: -24% and closest-side",
  !!lanternBefore && lanternBefore[0].includes("inset: -24%") && lanternBefore[0].includes("closest-side"),
);
check("styles.css no longer contains inset: 10% 20%", !styles.includes("inset: 10% 20%"));

// 6. Chronicle articles
check("src/game/chronicleArticles.ts exists", fs.existsSync(path.join(root, articlesPath)));
for (let i = 1; i <= 50; i++) {
  const id = "mc" + String(i).padStart(2, "0");
  const hits = articles.split('"' + id + '"').length - 1;
  check(id + " appears exactly once", hits === 1);
}
for (const art of EXPECTED_ARTICLES) {
  check(art.id + " headline verbatim", articles.includes(art.headline));
  check(art.id + " body verbatim", articles.includes(art.body));
}

// 7. Chronicle save fields
check("types.ts declares seenChronicleIds?: string[]", types.includes("seenChronicleIds?: string[]"));
check("types.ts declares chronicleFillers?", types.includes("chronicleFillers?"));
check("engine.ts defines stampChronicleFillers", /function stampChronicleFillers/.test(engine));
check("stampDawn calls stampChronicleFillers", /function stampDawn[\s\S]*stampChronicleFillers\(g\)/.test(engine));

// 8. Broadsheet
check("ChronicleBroadsheet component exists", /function ChronicleBroadsheet|const ChronicleBroadsheet/.test(chronicleUi));
check("Dawn Chronicle uses ChronicleBroadsheet", /m\.kind === "dawn"[\s\S]{0,200}ChronicleBroadsheet/.test(play));
check("Day Chronicle uses ChronicleBroadsheet", /m\.kind === "paper"[\s\S]{0,240}ChronicleBroadsheet/.test(play));
check('broadsheet has data-chronicle-broadsheet=""', chronicleUi.includes('data-chronicle-broadsheet=""'));
check('broadsheet has data-chronicle-miscellany=""', chronicleUi.includes('data-chronicle-miscellany=""'));
check("broadsheet has LONDON NOTICES & MISCELLANY", chronicleUi.includes("LONDON NOTICES & MISCELLANY"));
check("broadsheet has PRICE ONE PENNY", chronicleUi.includes("PRICE ONE PENNY"));
check("broadsheet has THE MORNING CHRONICLE", chronicleUi.includes("THE MORNING CHRONICLE"));
check("broadsheet has The day begins", chronicleUi.includes("The day begins"));
check("broadsheet has Back to the day", chronicleUi.includes("Back to the day"));

// 9. Character creation
check('GameApp.tsx contains data-cc-top-bar=""', gameApp.includes('data-cc-top-bar=""'));
check('GameApp.tsx contains data-cc-primary-cta=""', gameApp.includes('data-cc-primary-cta=""'));
check("GameApp.tsx contains Choose a Calling to continue", gameApp.includes("Choose a Calling to continue"));
check("GameApp.tsx contains Choose a Past to continue", gameApp.includes("Choose a Past to continue"));
check("GameApp.tsx contains previewSeason", gameApp.includes("previewSeason"));
check("engine.ts exports previewSeason", /export function previewSeason/.test(engine));

// 10. Play dock
check('Play.tsx contains data-vitals-strip=""', play.includes('data-vitals-strip=""'));
check('Play.tsx contains data-play-dock-tabs=""', play.includes('data-play-dock-tabs=""'));
check("Play.tsx contains World & Case", play.includes("World & Case"));
check("Play.tsx contains Table & Log", play.includes("Table & Log"));
check("Play.tsx contains max-w-7xl", play.includes("max-w-7xl"));
check('Play.tsx still contains data-weather-card=""', play.includes('data-weather-card=""'));
check('Play.tsx still contains data-season-card=""', play.includes('data-season-card=""'));
check('Play.tsx still contains data-vp-ledger=""', play.includes('data-vp-ledger=""'));
check('Play.tsx still contains data-witness-card=""', play.includes('data-witness-card=""'));
check("Play.tsx still contains data-calling-art=", play.includes("data-calling-art="));
check('Play.tsx still contains data-pending-encounter=""', play.includes('data-pending-encounter=""'));
check("Play.tsx still contains data-terror-notch=", play.includes("data-terror-notch="));
check("Play.tsx still contains WHAT THE CITY KEEPS", play.includes("WHAT THE CITY KEEPS"));
check("Play.tsx still contains AT THE TABLE", play.includes("AT THE TABLE"));

// 11. Pawn
check("LondonMap.tsx contains lh-pawn-halo", londonMap.includes("lh-pawn-halo"));
check("LondonMap.tsx contains investigator-pawn.webp", londonMap.includes("investigator-pawn.webp"));

// 12. Regressions
const callingCount = (people.match(/calling:/g) || []).length;
check("people.ts has 420 calling: entries", callingCount === 420);
const uns = events.match(/export const UNSETTLING_EVENTS[\s\S]*?=\s*\[([\s\S]*?)\];/);
const unsCount = uns ? (uns[1].match(/^\s*\{\s*id:/gm) || []).length : 0;
check("UNSETTLING_EVENTS has 24 entries", unsCount === 24);
check('types.ts includes "equinox"', types.includes('"equinox"'));
check('types.ts includes "ninebells"', types.includes('"ninebells"'));
check("Play.tsx contains data-guided-day1", play.includes("data-guided-day1"));
check("Play.tsx contains data-terror-strike", play.includes("data-terror-strike"));

// 13. Assets
const plates = fs.readdirSync(path.join(root, "public/plates"));
check("public/plates/ has 34 files", plates.length === 34);
const portraits = fs.readdirSync(path.join(root, "public/portraits")).filter((n) => n.endsWith(".jpg"));
check("public/portraits/ has 63 .jpg", portraits.length === 63);
check("public/favicon.ico exists", fs.existsSync(path.join(root, "public/favicon.ico")));
for (const rel of [
  "public/assets/3d/gas-lantern-lit.webp",
  "public/assets/3d/gas-lantern-low.webp",
  "public/assets/3d/wax-seal.webp",
  "public/assets/3d/investigator-pawn.webp",
  "public/assets/3d/_proof/turnaround-proof.jpg",
]) {
  const p = path.join(root, rel);
  const ok = fs.existsSync(p) && fs.statSync(p).size > 1000;
  check(rel + " exists and is larger than 1000 bytes", ok);
}

if (failed) {
  console.error("\n" + failed + " check(s) failed");
  process.exit(1);
}
console.log("\nAll checks PASS");
