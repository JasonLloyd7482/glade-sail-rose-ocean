import { pick } from "@/game/rng";
import type { Game } from "@/game/types";

export interface VeiledTruthDef {
  id: string;
  scenarioId: "H1" | "H2" | "H3" | "H4" | "G1" | "G2" | "G3" | "G4";
  name: string;
  vignette: string;
  headline: string;
  rule: string;
}

export const VEILED_TRUTHS: Record<"H1" | "H2" | "H3" | "H4" | "G1" | "G2" | "G3" | "G4", readonly VeiledTruthDef[]> = {
  H1: [
    {
      id: "H1-tide",
      scenarioId: "H1",
      name: "The False Low Tide",
      vignette: "The river is not rising—it is pulling back to uncover a stair that should stay submerged.",
      headline: "THAMES FALLS SIX FEET PAST THE MARK; MUDLARKS REPORT CARVED STEPS.",
      rule: "Tests at water sites take +1 Peril, but Full Success at any water site awards +1 bonus Chart.",
    },
    {
      id: "H1-choir",
      scenarioId: "H1",
      name: "The Bargemen's Choir",
      vignette: "Half the lightermen on the foreshore have stopped speaking above a whisper; they answer a bell beneath the piers.",
      headline: "LIGHTERMEN FALL SILENT ALONG LIMEHOUSE REACH.",
      rule: "Placing a Ward in Docks & Limehouse also grants +1 Deeds and +1 Sanity; Night rolls of 1–4 in Docks inflict −1 Sanity.",
    },
    {
      id: "H1-crown",
      scenarioId: "H1",
      name: "The Salt-Crown Ledger",
      vignette: "A merchant syndicate has been dredging the King's tribute for ten years—and selling it as ballast.",
      headline: "CUSTOMS LEDGERS MISSING FROM WEST INDIA HOUSE.",
      rule: "Confronting or Banishing awards +2s and +1 Standing here, while Market purchases cost +1s.",
    },
  ],
  H2: [
    {
      id: "H2-guest",
      scenarioId: "H2",
      name: "The Extra Place-Setting",
      vignette: "Every dinner in Belgravia now sets one chair no host remembers ordering.",
      headline: "HOSTESSES IN MAYFAIR COMPLAIN OF UNINVITED SILVER AT TABLE.",
      rule: "Charm tests in Mayfair & Belgravia take +1 Peril, but Full Success on any Mayfair test awards +1 bonus Testimony.",
    },
    {
      id: "H2-names",
      scenarioId: "H2",
      name: "The Erased Calling-Cards",
      vignette: "Men who met him on Tuesday cannot recall their own solicitors by Friday.",
      headline: "THREE CARLTON CLUB MEMBERS FORGET THEIR OWN ADDRESSES.",
      rule: "Delivering a Commission in Mayfair or City awards +1 extra Standing, while failing a Lore or Investigation test costs −1 extra Sanity.",
    },
    {
      id: "H2-mirror",
      scenarioId: "H2",
      name: "The Looking-Glass Alibi",
      vignette: "He was seen at the Carlton Club and St Paul's at the exact same chime of six.",
      headline: "TWIN WITNESSES SWEAR TO IMPOSSIBLE MEETING IN TWO PARISHES.",
      rule: "Warding an Omen-named site lowers Terror −1 (once per run); an unwarded Omen strike adds +1 extra Terror.",
    },
  ],
  H3: [
    {
      id: "H3-oil",
      scenarioId: "H3",
      name: "The Sour Tallow",
      vignette: "The lamp-oil in the parish cisterns smells of coal-cellars and wet iron; the flame burns blue.",
      headline: "PARISH LAMPS BURN BLUE FROM WHITECHAPEL TO CHEAPSIDE.",
      rule: "After Dusk, Perception tests take +1 Peril; your first Ritual or Ward each day awards +1 bonus Arcane.",
    },
    {
      id: "H3-steps",
      scenarioId: "H3",
      name: "The Seventh Landing",
      vignette: "Cellar stairs in Whitechapel are counting one step deeper after midnight than they did at noon.",
      headline: "BRICKLAYERS REFUSE CELLAR REPAIRS OFF COMMERCIAL STREET.",
      rule: "Walking inside Whitechapel ignores fog/rain extra hours and discovering a hidden site awards +2 Deeds, while failures at ruin/necropolis sites cost −1 extra Health.",
    },
    {
      id: "H3-wick",
      scenarioId: "H3",
      name: "The Borrowed Match",
      vignette: "Whoever carries the last lamp at dusk sees a second shadow walking half a pace ahead.",
      headline: "WATCHMEN REPORT DOUBLE SHADOWS UNDER SINGLE LAMPS.",
      rule: "First to pass the day also restores +1 Sanity, while passing the day with 0 Hours left costs −1 Sanity.",
    },
  ],
  G1: [
    {
      id: "G1-chart",
      scenarioId: "G1",
      name: "The Drifting Meridian",
      vignette: "Greenwich clocks lost four seconds at midnight; the brass meridian line feels warm to the bare palm.",
      headline: "ROYAL OBSERVATORY DISPUTES NOON TIME-BALL DROP.",
      rule: "Gaining Chart evidence from tests also awards +1 XP, while Port and Overseas tests take +1 Peril.",
    },
    {
      id: "G1-glass",
      scenarioId: "G1",
      name: "The Smoked Lenses",
      vignette: "Opticians in the City are selling blackened glass by the dozen; those who looked without it still see the star with eyes shut.",
      headline: "CITY OPTICIANS SELL OUT OF SMOKED SPECTACLES BY NOON.",
      rule: "Arcane tests gain +1 Score while your Sanity is 4+, but any Complicated roll at Terror 6+ costs −1 Sanity.",
    },
    {
      id: "G1-beacon",
      scenarioId: "G1",
      name: "The False Lighthouses",
      vignette: "Ships in the Channel are answering a lantern that stands where no headland exists.",
      headline: "TRINITY HOUSE WARNS OF UNCHARTED BEACON OFF THE GOODWINS.",
      rule: "Delivering any Commission awards +1 bonus Deeds, while Night d20 rolls suffer −1 to the face (minimum 1).",
    },
  ],
  G2: [
    {
      id: "G2-log",
      scenarioId: "G2",
      name: "The Frozen Inkwell",
      vignette: "A second ship's log reached Admiralty House—dated three winters after the crew went silent.",
      headline: "ADMIRALTY SEALS SECOND PACKET FROM ARCTIC SEARCH.",
      rule: "Forensic and Chart tests gain +1 Score at Institution sites, while Wilderness and Port tests take +1 Peril.",
    },
    {
      id: "G2-ration",
      scenarioId: "G2",
      name: "The Tinned Provisions",
      vignette: "The lead-soldered tins in the dock warehouses are sweating frost in the middle of the afternoon.",
      headline: "NAVAL VICTUALLING YARD QUARANTINES SURPLUS TINNED STORES.",
      rule: "Rest actions restore +1 extra Health, while Market Reagents cost +1s.",
    },
    {
      id: "G2-orders",
      scenarioId: "G2",
      name: "The Countermanded Signal",
      vignette: "Someone in London sent the order to hold position—and signed it with a seal still in use.",
      headline: "FORGED ADMIRALTY SEAL FOUND ON THAMES PACKET DISPATCH.",
      rule: "Answering a Pressure awards +1 bonus Standing and +1 Deeds, while unwarded Omen sites worsen by an extra notch if already Tense.",
    },
  ],
  G3: [
    {
      id: "G3-cert",
      scenarioId: "G3",
      name: "The Twin Certificates",
      vignette: "Two clerks at the London Hospital are signing the same death-notice in opposite ink.",
      headline: "REGISTRAR GENERAL QUERIES DUPLICATE PARISH BURIAL RETURNS.",
      rule: "Forensic tests at Institution sites gain +1 Score and +1 extra Forensic on Full Success, while Charm tests in Whitechapel or City take +1 Peril.",
    },
    {
      id: "G3-ward",
      scenarioId: "G3",
      name: "The Lime-Washed Doors",
      vignette: "Parish beadles are painting white crosses before the physician has even climbed the stair.",
      headline: "BEADLES MARK TENEMENTS BEFORE CORONER'S INQUEST.",
      rule: "Placing a Ward also heals +1 Health (up to max), while failing a Stealth or Survival test costs −1 extra Health.",
    },
    {
      id: "G3-tonic",
      scenarioId: "G3",
      name: "The Apothecary's Batch",
      vignette: "A patent fever-draught sold on every corner is dulling the pulse—and sharpening the dreams.",
      headline: "CHEMISTS REPORT RUN ON BITTER CAMPHOR TONICS.",
      rule: "Rest actions restore +1 extra Sanity, and Night rolls of 1–5 that raise Terror also grant +1 XP to each living investigator.",
    },
  ],
  H4: [
    {
      id: "H4-dome",
      scenarioId: "H4",
      name: "The Iron Whisper",
      vignette: "Every conversation beneath an iron roof in Bloomsbury carries two seconds too late.",
      headline: "BUILDERS QUIT BRITISH MUSEUM DOME OVER 'ECHOES IN LATIN'.",
      rule: "Tests at Institution sites take +1 Peril, but Full Success at an Institution awards +1 bonus Arcane.",
    },
    {
      id: "H4-catalogue",
      scenarioId: "H4",
      name: "The Phantom Reader",
      vignette: "Seat G-14 is warm even at dawn, and the call-slips carry names of the living.",
      headline: "MUSEUM LEDGER LISTS LIVING CITIZENS UNDER 'DECEASED DONORS'.",
      rule: "Placing a Ward at the British Museum or St Paul's grants +1 Deeds and +1 Sanity; failing an INT or LOR test at Terror 6+ inflicts −1 Sanity.",
    },
    {
      id: "H4-ticket",
      scenarioId: "H4",
      name: "The Reader's Pass",
      vignette: "The Trustees have quietly begun issuing brass tickets to men who do not cast shadows.",
      headline: "TRUSTEES RESTRICT EVENING ADMISSION TO GREAT RUSSELL STREET.",
      rule: "Full Success at Society sites or in The City awards +2s, while Market purchases in The City cost +1s.",
    },
  ],
  G4: [
    {
      id: "G4-crate",
      scenarioId: "G4",
      name: "The Second Manifest",
      vignette: "The forty-second tablet was never meant for Bloomsbury; a private barge met the steamer off Gravesend.",
      headline: "CUSTOMS FINDS EMPTY ASSYRIAN CRATE ADRIFT OFF GREENWICH.",
      rule: "Tests at Port sites take +1 Peril, but Full Success at any Port awards +1 bonus Chart.",
    },
    {
      id: "G4-cuneiform",
      scenarioId: "G4",
      name: "Clay That Remembers",
      vignette: "The wedged script is appearing in the wet mortar of London's new sewers.",
      headline: "BRICKLAYERS REPORT STRANGE WEDGE-MARKS IN THAMES EMBANKMENT CLAY.",
      rule: "Full Success on Ancient Languages or Forensics awards +1 Testimony; Complicated Success at Terror 6+ inflicts −1 Sanity.",
    },
    {
      id: "G4-customs",
      scenarioId: "G4",
      name: "Quarantine Bribes",
      vignette: "Harbour officials are taking gold sovereigns to look away from Levant cargoes.",
      headline: "LEVANT STEAMERS CLEARED WITHOUT QUARANTINE AT WEST INDIA DOCKS.",
      rule: "Answering an Overseas Omen awards +2s and +1 bonus Deeds, while Travel to overseas ports costs +1s.",
    },
  ],
};

export const ALL_VEILED_TRUTHS: readonly VeiledTruthDef[] = [
  ...VEILED_TRUTHS.H1,
  ...VEILED_TRUTHS.H2,
  ...VEILED_TRUTHS.H3,
  ...VEILED_TRUTHS.H4,
  ...VEILED_TRUTHS.G1,
  ...VEILED_TRUTHS.G2,
  ...VEILED_TRUTHS.G3,
  ...VEILED_TRUTHS.G4,
];

export function rollVeiledTruth(scenarioId: string, seed: number): { id: string; seed: number } {
  const key = (scenarioId in VEILED_TRUTHS ? scenarioId : "H1") as keyof typeof VEILED_TRUTHS;
  const rolled = pick(seed || 1, VEILED_TRUTHS[key]);
  return { id: rolled.item.id, seed: rolled.seed };
}

export function veiledTruthById(id: string | undefined): VeiledTruthDef | null {
  if (!id) return null;
  return ALL_VEILED_TRUTHS.find((t) => t.id === id) ?? null;
}

export function activeVeiledTruth(g: Game): VeiledTruthDef | null {
  if (!g.veiledTruth?.revealed) return null;
  return veiledTruthById(g.veiledTruth.id);
}
