import type { CardDef, Category, SkillId, Stat } from "./types";
import { addOutcome } from "./outcomes";
import { PLACE_PROSE } from "./place-prose";
import { ap, res, SITE_BY_ID } from "./world";

type Row = {
  site: string;
  title: string;
  cat: Category;
  flavor: string;
  a: string;
  b: string;
  statA: Stat;
  skillA?: SkillId;
  statB: Stat;
  skillB?: SkillId;
};

/** One or two cards so every named site has its own deck from the first visit. */
const ROWS: Row[] = [
  row("L-WC2", "The Dead-House Lamp", "unfavorable", "A lamp in the dead-house is burning for a patient who was discharged yesterday.", "Read the tag", "Close the drawer", "INT", "forensics", "WIL"),
  row("L-WC3", "A Service No One Scheduled", "favorable", "Christ Church is ringing for a service that is not on the board.", "Sit until the bells agree", "Ask who paid the verger", "WIL", "occult", "CHA", "etiquette"),
  row("L-WC3", "The Bass Line", "unfavorable", "A hymn sheet has your name in the bass line, in a hand that is not the choirmaster's.", "Sing it under your breath", "Burn the sheet", "LOR", undefined, "WIL"),
  row("L-WCH", "The Sentence in the Bones", "unfavorable", "The ossuary is stacked in a pattern that is almost a sentence.", "Read the sentence", "Refuse to finish it", "LOR", "occult", "WIL"),
  row("L-WCH", "A Newer Shoe", "hostile", "A child's shoe among the ossuary bones is newer than the rest of the dead.", "Take the shoe", "Leave it where the dead left it", "PER", "investigation", "WIL"),
  row("L-MB1", "The Empty Chair", "favorable", "The Belgravia salon has set one more place. The name card is blank, then it is not.", "Sit", "Turn the card face down", "CHA", "etiquette", "PER", "deception"),
  row("L-MB2", "The Member Who Never Joined", "unfavorable", "The Carlton has a chair with your initials. You have never been proposed.", "Take the chair", "Ask the porter to strike it", "CHA", "etiquette", "INT", "investigation"),
  row("L-MB3", "The Unsent Bill", "friendly", "Harley Street has a bill in your name for an operation you did not undergo.", "Pay it and read the notes", "Refuse the surgery you never had", "INT", "medicine", "WIL"),
  row("L-MBH", "The Warm Shelf", "unfavorable", "In the sealed library a shelf is warm. The book that should stand there has not been written.", "Read the gap", "Close the case", "LOR", "ancient", "WIL", "occult"),
  row("L-MBH", "A Card in Your Hand", "hostile", "The catalogue card is written in your hand. You have not been in this room.", "Copy it", "Burn it unread", "INT", "investigation", "WIL"),
  row("L-DL1", "Choir, Still Listed", "unfavorable", "A second manifest at the West India Docks lists the same hold as choir, and the ship as docked.", "Compare the two manifests", "Pay the clerk to lose one", "INT", "navigation", "CHA", "streetwise"),
  row("L-DL2", "The Pipe Writes Back", "hostile", "The opium smoke has started a second word. It is the name of someone you have not met.", "Crush the second word", "Ask the bowl who it means", "WIL", undefined, "CHA", "intimidation"),
  row("L-DL3", "Both Shoes, and a Third", "hostile", "The foreshore offers a third shoe. You are still wearing two.", "Leave all three", "Pick it up with a stick", "WIL", undefined, "PER", "survival"),
  row("L-DL4", "The Star That Is Early", "favorable", "The transit circle at Greenwich insists a star is early by a minute no clock admits.", "Take the sighting", "Reject the instrument", "INT", "navigation", "WIL"),
  row("L-DL4", "A Time That Is Not This One", "unfavorable", "Greenwich sends you a time signal for an hour you have not lived.", "Log it as error", "Set your watch by it", "INT", "investigation", "WIL", "occult"),
  row("L-DLH", "Something Is Climbing", "hostile", "The drowned stair continues under the river. Something is climbing.", "Descend to meet it", "Bar the step", "WIL", "occult", "STR"),
  row("L-DLH", "The Chain Ends in a Hand", "unfavorable", "An anchor chain on the drowned stair ends in a hand, and the hand is warm.", "Take the hand's ring", "Cut the chain", "PER", "investigation", "STR"),
  row("L-TC3", "The Ley Hum", "unfavorable", "London Stone hums in a key your teeth understand.", "Set your ear to the stone", "Step off the line", "LOR", "occult", "WIL"),
  row("L-TC3", "The Compass Tugs", "hostile", "A ley through London Stone tugs your compass toward a place that is not on the map.", "Follow the tug one street", "Pocket the compass and walk away", "PER", "navigation", "WIL"),
  row("L-TC4", "A Colour Not in the Catalogue", "favorable", "In the British Museum reading room a lamp burns a colour the catalogue does not list.", "Ask the lamp what it is lighting", "Close the book and snuff it", "LOR", "ancient", "WIL"),
  row("L-TC4", "The Case Breathes", "hostile", "A mummy case in the British Museum is breathing on the count of your own pulse.", "Count with it", "Call a warder and stand back", "WIL", "occult", "CHA", "etiquette"),
  row("L-TCH", "Gold That Was Never Minted", "unfavorable", "Below Threadneedle the gold was never minted. It is still warm.", "Take a coin for evidence", "Leave the warmth alone", "INT", "forensics", "WIL"),
  row("L-TCH", "A Debt in a Hand You Do Not Own", "hostile", "A ledger in the vault has your debt in a hand you do not own.", "Audit the false debt", "Sign nothing and climb", "INT", "investigation", "WIL"),
  row("L-TC2", "A Question One Day Older", "favorable", "Under the dome, the whisper offers a second question, older than the one you asked.", "Answer the older question", "Treat the echo as masonry", "WIL", "occult", "INT", "investigation"),
  row("L-SB1", "A Year You Have Not Lived", "unfavorable", "The boat-train is listed. The destination is a year you have not lived.", "Buy no ticket and copy the board", "Ask the porter whose journey it is", "INT", "investigation", "CHA", "etiquette"),
  row("L-SB1", "A Ticket You Did Not Buy", "friendly", "A porter at London Bridge has your ticket. You did not buy one.", "Take it and read the destination", "Give it back unopened", "PER", "investigation", "WIL"),
  row("L-SB2", "The Cue You Never Learned", "favorable", "The music hall has a second script. Your cue is a song you have never heard.", "Hum the first bar", "Leave it on the stage", "CHA", "seduction", "PER", "stealth"),
  row("L-SB3", "A Name You Did Not Offer", "friendly", "Cross Bones has added a name you did not trade. It is still breathing.", "Strike the name out", "Ask who sold it", "WIL", "mesmerism", "CHA", "intimidation"),
  row("L-SB4", "The Wall Writes Back", "unfavorable", "In Bethlem the initials on the wall have gained a surname. It is yours.", "Calm the hand that wrote it", "Copy the surname and leave", "WIL", "mesmerism", "INT", "investigation"),
  row("L-SBH", "The Play That Closed", "unfavorable", "Beneath the Globe the rehearsal is for a play that closed two hundred years ago.", "Take a part", "Refuse the cue", "CHA", "deception", "WIL"),
  row("L-SBH", "A Cue in the Margin of a Skull", "hostile", "Your cue is written in the margin of a skull used as a prompt book.", "Read the cue aloud", "Close the prompt book", "LOR", "ancient", "WIL"),
  row("E1", "Unlocked from the Inside", "hostile", "At Greyfriars a mortsafe has been unlocked from the inside.", "Open it as a coroner", "Wedge it shut", "INT", "forensics", "STR"),
  row("E1", "The Dog Will Not Cross", "unfavorable", "The watchman's dog at Greyfriars will not cross one particular grave.", "Ask the watchman whose grave", "Cross it yourself", "CHA", "streetwise", "WIL"),
  row("E2", "Two Hundred Steps", "unfavorable", "The abbey stair at Whitby is said to have one hundred and ninety-nine steps. You have counted two hundred.", "Count them again", "Turn back on the extra step", "PER", "investigation", "WIL"),
  row("E2", "A Hymn from an Empty Harbour", "favorable", "A whaler's hymn is coming up the Whitby stair, and the harbour is empty.", "Sing the answering line", "Chart the direction of the voice", "CHA", undefined, "INT", "navigation"),
  row("E3", "The Row That Moved Back", "unfavorable", "In the catacombs the row you noted has moved again, closer to the door you mean to use.", "Re-read the pattern", "Find a third way out", "INT", "forensics", "PER", "navigation"),
  row("E4", "Discharged in 1821", "unfavorable", "At La Salpêtrière the trance was scheduled for a patient discharged in 1821.", "Sit the trance anyway", "Read the discharge book", "WIL", "mesmerism", "INT", "investigation"),
  row("E4", "Your Pulse, Already Written", "hostile", "Mesmer's heirs have your pulse written down before you sit.", "Spoil the writing", "Ask who took it", "WIL", "occult", "CHA", "intimidation"),
  row("E5", "The Guest Still Writing", "favorable", "At the Villa Diodati the unpublished chapter has gained a paragraph since you left the room.", "Read the new paragraph", "Ask the housekeeper who entered", "LOR", "ancient", "CHA", "etiquette"),
  row("E10", "The Second Coin, Named", "unfavorable", "At Pera a ferryman names the second coin. It is not metal.", "Pay with nerve and keep walking", "Hire a different boat", "WIL", undefined, "CHA", "streetwise"),
  row("A1", "The Bull's Other Flank", "unfavorable", "At Nineveh the bull's other flank has a line Layard did not copy.", "Read the uncopied line", "Photograph nothing and withdraw", "LOR", "ancient", "PER", "stealth"),
  row("A4", "A Star the Survey Won't Own", "favorable", "In Calcutta Mr. Dutt has a second error. He has checked this one too.", "Check it with him", "Trust the second error", "INT", "navigation", "CHA"),
  row("A5", "A Ship Not Yet Built", "favorable", "In the Elephanta cave a carving shows a ship that has not yet been built.", "Copy the carving", "Leave it to the priests", "LOR", "ancient", "WIL"),
  row("A5", "The Rowboat Is Gone", "hostile", "The rowboat back to Apollo Bunder is gone. The tide is not.", "Wait the tide", "Swim the marked channel", "WIL", "survival", "STR", "navigation"),
  row("A6", "Heavier on the Page", "unfavorable", "A Canton ledger shows a chest arriving in Limehouse heavier than it left this wharf today.", "Trace today's chest", "Bribe a different clerk", "INT", "investigation", "CHA", "streetwise"),
  row("F1", "The Star the Shaft Admits", "unfavorable", "At Giza the shaft's star is on no chart you carried. A guide has drawn it in the margin anyway.", "Measure the angle again", "Read the guide's margin", "INT", "navigation", "LOR", "ancient"),
  row("F5", "The Hole, Larger", "favorable", "At the Cape the hole in the southern plate is larger than last month's tracing.", "Compare the plates again", "Take tonight's sighting", "INT", "investigation", "PER", "navigation"),
  row("N1", "The One Who Does Not Blink", "hostile", "In the Old Brewery a second soul does not blink. The first one introduces you.", "Ask the families which is newer", "Search a different cellar", "CHA", "streetwise", "PER", "stealth"),
  row("N2", "Still Working", "favorable", "The witch-bottle at Gallows Hill is still working. Something on the other side is annoyed.", "Leave it and name the curse", "Dig it up", "LOR", undefined, "WIL", "occult"),
  row("N3", "The Fever Is Not Finished", "unfavorable", "In St. Louis No. 1 the yellow jack wagons have a passenger who knows your hotel.", "Tend that one", "Follow the wagon without tending", "INT", "medicine", "PER", "stealth"),
  row("S1", "The Pilot's Other Note", "favorable", "Rio's pilot offers a second note. The bearing is for a channel that silted up in 1840.", "Buy the note", "Sail the living channel", "CHA", "navigation", "INT", "navigation"),
  row("S4", "She Hails You Again", "hostile", "Off the Horn the ship that rounds forever hails you by the name you did not give.", "Refuse the hail", "Outrun her on the other tack", "CHA", undefined, "INT", "navigation"),
  row("O1", "They Have Learned to Listen", "unfavorable", "At the Rocks a man who is forbidden to speak has written your name on a slate.", "Read the slate with him", "Read the punishment book instead", "WIL", "mesmerism", "INT", "investigation"),
  row("O3", "The Stones Remember This Visit", "hostile", "At Nan Madol the basalt crowns shift to face you. They did not face the last boat.", "Read the new alignment", "Withdraw before the tide turns", "LOR", "ancient", "PER", "navigation"),
  row("P1", "The Margin Disagrees Again", "favorable", "Franklin's cairn has a second margin, in a third hand, and it names the day after tomorrow.", "Read the new margin", "Follow the fresher sledge track", "INT", "investigation", "PER", "survival"),
  row("P2", "Ross Did Not Name the Second Wall", "unfavorable", "The Ross Ice Barrier has a second face. It breathes out of time with the first.", "Listen to the second face", "Chart both and leave", "WIL", undefined, "INT", "navigation"),
  row("L-TC3", "A Nail from the Old Wall", "unfavorable", "Someone has left a nail at London Stone. The iron is warm, and it is not from this century.", "Bag the nail", "Leave it and mark the mortar", "PER", "investigation", "WIL"),
  row("L-TC3", "The Mile That Shortens", "hostile", "Walking the line off London Stone, one mile comes up short by a street you know.", "Pace it again", "Step off before the mile closes", "PER", "navigation", "WIL"),
  row("L-TC3", "A Name Cut Shallow", "friendly", "London Stone has a fresh cut, shallow as a fingernail, and the letters are yours.", "Rub a copy", "Fill the cut with wax", "INT", "investigation", "WIL", "occult"),
  row("L-TC3", "The Watchman Who Will Not Look", "favorable", "The watchman at London Stone will not look at the stone. He will look at you.", "Ask what he will not see", "Stand his watch with him", "CHA", "streetwise", "WIL"),
  row("L-TC1", "A Ledger in Pencil", "unfavorable", "The Bank has a pencil ledger with your name. Ink ledgers do not admit it.", "Copy the pencil", "Ask who sharpened it", "INT", "investigation", "CHA", "etiquette"),
  row("L-TC1", "Interest, Compounded in Breath", "hostile", "A clerk counts your breaths and calls them interest.", "Refuse the count", "Pay a real shilling and leave", "WIL", undefined, "CHA", "etiquette"),
  row("L-TC1", "The Vault Key That Fits Nothing", "favorable", "You are handed a key that fits no door in Threadneedle Street.", "Try the street door", "Keep the key as evidence", "PER", "investigation", "INT"),
  row("L-TC1", "Collateral You Still Wear", "unfavorable", "The form lists your coat as already pledged. You are wearing it.", "Sign nothing", "Leave the coat and walk", "WIL", undefined, "CHA", "deception"),
  row("L-TC2", "A Prayer One Line Too Long", "favorable", "Under the dome a prayer in the margin is one line longer than the book.", "Read the extra line", "Close the book on it", "LOR", "occult", "WIL"),
  row("L-TC2", "The Whisper in the Gallery", "unfavorable", "The gallery at St Paul's whispers a second question, not the one you brought.", "Answer it", "Treat it as a draught", "WIL", "occult", "INT", "investigation"),
  row("L-TC2", "A Pew with Your Hat", "friendly", "A pew holds a hat like yours. Yours is still on your head.", "Sit and see who returns", "Leave both hats", "CHA", "etiquette", "WIL"),
  row("L-TC2", "The Clock That Skips", "hostile", "St Paul's clock skips a second while you watch. No one else looks up.", "Time the skip", "Look away and walk", "INT", "investigation", "WIL"),
  row("L-TC4", "A Label in Your Hand", "unfavorable", "A case in the British Museum has a label written in your hand. You have not been the clerk.", "Compare the hand", "Call a keeper", "INT", "investigation", "CHA", "etiquette"),
  row("L-TC4", "The Catalogue Eats a Card", "hostile", "You watch a catalogue card go thin, then gone, while the object stays.", "Write it back", "Note the absence", "LOR", "ancient", "INT", "investigation"),
  row("L-TC4", "Dust That Remembers a Touch", "favorable", "The dust on a case remembers a hand, and the hand is recent.", "Lift a print", "Ask who dusted", "PER", "forensics", "CHA", "etiquette"),
  row("L-TC4", "A God with Too Many Names", "unfavorable", "A small god in the basement has one name on the plinth and another on your tongue.", "Read only the plinth", "Say the other name once", "WIL", "occult", "LOR", "ancient"),
  row("L-TCH", "A Bar That Was Counted Twice", "unfavorable", "Below Threadneedle a bar of gold has been counted twice, and both counts agree.", "Count it yourself", "Leave the tally sealed", "INT", "investigation", "WIL"),
  row("L-TCH", "The Stair That Adds a Step", "hostile", "The vault stair has a step it did not have on the way down.", "Climb the new step", "Go back the old way", "WIL", "occult", "PER", "navigation"),
  row("L-TCH", "Warmth in the Dark", "favorable", "One chest in the vault is warm. The gold in it has not been minted.", "Open it for evidence", "Mark it and climb", "INT", "forensics", "WIL"),
  row("L-TCH", "A Signature You Practise", "hostile", "A draft in the vault already has your signature, in a hand you are still learning.", "Spoil the draft", "Copy the hand and leave", "WIL", undefined, "INT", "investigation"),
  row("L-SB3", "A Ribbon on the Wrong Grave", "friendly", "Cross Bones has a ribbon on a grave that was never given a stone.", "Ask who tied it", "Untie it and keep the thread", "CHA", "streetwise", "WIL"),
  row("L-SB3", "The List Breathes", "unfavorable", "The list of the outcast dead gains a breath-mark beside a living name.", "Cross the mark out", "Read the name aloud", "WIL", "mesmerism", "CHA", "intimidation"),
  row("L-SB3", "Coins for the Unburied", "favorable", "Someone has left coins for people who were never buried. The coins are warm.", "Count them as evidence", "Add one of your own", "INT", "investigation", "WIL"),
  row("L-SB3", "A Gate That Opens Inward", "hostile", "The gate at Cross Bones opens inward, toward the dead, and it knows your hand.", "Shut it", "Step through and back", "STR", undefined, "WIL", "occult"),
  row("L-SB4", "A Key on the Wrong Ring", "unfavorable", "Bethlem's warder has a key that does not belong to any door you can see.", "Ask which door", "Try no door, and draw the key", "CHA", "etiquette", "INT", "investigation"),
  row("L-SB4", "The Patient Who Finishes Your Sentence", "hostile", "A patient finishes a sentence you had not started.", "Let him finish", "Leave the ward at once", "WIL", "mesmerism", "PER", "stealth"),
  row("L-SB4", "Initials, Then a Date", "unfavorable", "Under your initials on the wall, a date appears. It is not today.", "Copy the date", "Wash the wall", "INT", "investigation", "WIL"),
  row("L-SB4", "A Dose with Your Name", "favorable", "The tray has a dose labelled for you. You are not a patient.", "Read the label only", "Refuse it in writing", "INT", "medicine", "WIL"),
  row("L-MB3", "The Second Opinion", "unfavorable", "Harley Street has asked a second doctor to look at you. He has not arrived. His notes have.", "Read his notes", "Send the notes back unopened", "INT", "medicine", "WIL"),
  row("L-MB3", "A Scar With No Wound", "hostile", "The mirror in the consulting room shows a scar you cannot find with your fingers.", "Measure the scar", "Turn the mirror to the wall", "INT", "forensics", "WIL"),
  row("L-MB3", "The Waiting Room Clock", "unfavorable", "The waiting room clock at Harley Street runs backward while your name is called.", "Wait until it catches you", "Leave before your name", "WIL", undefined, "PER", "stealth"),
  row("L-MB3", "Chloroform and a Name", "hostile", "A cloth on the tray smells of chloroform. It is labelled with your name.", "Refuse the cloth", "Ask who prepared it", "WIL", undefined, "CHA", "intimidation"),
  row("L-MB3", "The Instrument Tray", "favorable", "The instruments are laid out for an operation that was cancelled yesterday. They are still warm.", "Ask what was cancelled", "Leave them untouched", "INT", "medicine", "WIL"),
  row("L-MB3", "A Referral in Red Ink", "unfavorable", "A referral in red ink sends you to a ward that Harley Street does not have.", "Follow the address", "File it as a mistake", "PER", "investigation", "INT"),
  row("L-MB3", "The Night Bell", "hostile", "The night bell rings in a house that keeps day hours. The porter says it did not.", "Answer the bell", "Walk out past the porter", "WIL", "occult", "PER", "stealth"),
  row("L-TC4", "A Gallery That Faces You", "unfavorable", "In the British Museum a row of heads has turned, very slightly, toward the door you used.", "Note the angle", "Leave that gallery", "PER", "investigation", "WIL"),
  row("L-TC4", "The Basement Drawer", "favorable", "A basement drawer in the Museum is labelled with a year that has not happened.", "Open it for the catalogue", "Leave the label and the year", "LOR", "ancient", "WIL"),
  row("L-TC4", "A Ticket for Yesterday", "hostile", "The reading room issues you a ticket for yesterday. The seat is still warm.", "Sit and read", "Return the ticket", "INT", "investigation", "WIL"),
];

function row(
  site: string,
  title: string,
  cat: Category,
  flavor: string,
  a: string,
  b: string,
  statA: Stat,
  skillA: SkillId | undefined,
  statB: Stat,
  skillB?: SkillId,
): Row {
  return { site, title, cat, flavor, a, b, statA, skillA, statB, skillB };
}

function effects(cat: Category, side: "A" | "B") {
  if (cat === "hostile") {
    return side === "A"
      ? { full: [res({ xp: 1, F: 1 })], mid: [res({ F: 1, health: -1 })], fail: [res({ health: -2 })] }
      : { full: [res({ xp: 1 })], mid: [res({ sanity: -1 })], fail: [res({ health: -1, sanity: -1 })] };
  }
  if (cat === "friendly" || cat === "favorable") {
    return side === "A"
      ? { full: [res({ T: 1, xp: 1 })], mid: [res({ T: 1 })], fail: [res({ sanity: -1 })] }
      : { full: [res({ C: 1 })], mid: [res({ T: 1, s: -1 })], fail: [res({ sanity: -1 })] };
  }
  return side === "A"
    ? { full: [res({ F: 1, C: 1 })], mid: [res({ F: 1 })], fail: [res({ sanity: -1 })] }
    : { full: [res({ A: 1 })], mid: [res({ sanity: -1 })], fail: [{ op: "site" as const, steps: 1 }, res({ sanity: -1 })] };
}

export const PLACE_CARDS: CardDef[] = ROWS.map((r, i) => {
  const s = SITE_BY_ID[r.site];
  const id = `pl${i}`;
  const ea = effects(r.cat, "A");
  const eb = effects(r.cat, "B");
  const name = s?.name ?? r.site;
  const prose = PLACE_PROSE[i];
  if (!prose) throw new Error(`No result lines for ${r.title}`);
  addOutcome(id, {
    A: { full: prose.A[0], complicated: prose.A[1], failure: prose.A[2] },
    B: { full: prose.B[0], complicated: prose.B[1], failure: prose.B[2] },
  });
  return {
    id,
    title: r.title,
    category: r.cat,
    area: s?.area ?? "street",
    site: r.site,
    flavor: r.flavor,
    elsewhere: `Word comes from ${name}, where you are not standing. ${r.flavor}`,
    approaches: [
      ap("A", r.a, r.statA, r.skillA, 0, ea.full, ea.mid, ea.fail),
      ap("B", r.b, r.statB, r.skillB, 0, eb.full, eb.mid, eb.fail),
    ],
  };
});

const bill = PLACE_CARDS.find((c) => c.title === "The Unsent Bill");
if (bill) {
  const pay = bill.approaches.find((a) => a.id === "A");
  if (pay) pay.cost = { s: 2 };
}

/** The one card landing draws at the Thames Foreshore. Printed Peril stays 0 (Standard). */
const foreshore = PLACE_CARDS.filter((c) => c.site === "L-DL3");
if (foreshore.length === 1) {
  const card = foreshore[0]!;
  card.title = "Hold your mind";
  card.flavor = "The tide says your name in your own voice.";
  card.approaches = [
    ap(
      "A",
      "Hold your mind. The tide says your name in your own voice.",
      "WIL",
      undefined,
      0,
      [res({ xp: 1, R: 1 })],
      [res({ sanity: -1 })],
      [],
    ),
    {
      ...ap("B", "Look away and wade on. It costs you a little, and nothing more.", null, undefined, 0, [], [], []),
      stakeText: {
        full: "−1 Sanity. No reward.",
        complicated: "−1 Sanity. No reward.",
        failure: "−1 Sanity. No reward.",
      },
    },
  ];
}
