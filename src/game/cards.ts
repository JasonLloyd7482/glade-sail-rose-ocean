import type { CardDef, CommissionDef, ImpDef, PressureDef, StageDef } from "./types";
import { ap, res } from "./world";
import { PLACE_CARDS } from "./place-cards";

function card(
  id: string,
  title: string,
  category: CardDef["category"],
  area: string,
  flavor: string,
  a: CardDef["approaches"][0],
  b: CardDef["approaches"][0],
): CardDef {
  return { id, title, category, area, flavor, approaches: [a, b] };
}

export const ENCOUNTERS: CardDef[] = [
  card("wc1", "The Child Who Will Not Blink", "hostile", "whitechapel", "She counts your buttons from a doorway. She has not blinked since you turned the corner. Meeting her stare costs 1 Sanity even on a Complicated result.", ap("A", "Meet her stare", "WIL", undefined, 0, [res({ xp: 1, T: 1 })], [res({ sanity: -1, T: 1 })], [res({ sanity: -2 })]), ap("B", "Ask the lane whose child she is", "CHA", "streetwise", 0, [res({ T: 2 }), { op: "standing", n: 1 }], [res({ T: 1 })], [res({ health: -1, s: -1 })])),
  card("wc2", "A Penny for the Drowned", "friendly", "whitechapel", "A mudlark offers you a button from a coat that has not been made yet.", ap("A", "Pay the penny and listen", "CHA", "streetwise", 0, [res({ T: 1, C: 1 })], [res({ T: 1 }), { op: "res", s: -1 }], [res({ sanity: -1 })]), ap("B", "Read the button's mark", "INT", "investigation", 0, [res({ F: 1 })], [res({ T: 1 })], [res({ sanity: -1 })])),
  card("wc4", "The Door That Stays Open", "unfavorable", "whitechapel", "A doss-house door in the Rookery stands open on a room you paid for yesterday. You did not.", ap("A", "Step in and count the beds", "PER", "investigation", 0, [res({ F: 1, T: 1 })], [res({ T: 1 })], [res({ sanity: -1 })]), ap("B", "Shut it and ask the landlord", "CHA", "intimidation", 0, [res({ T: 1 }), { op: "standing", n: 1 }], [res({ T: 1 })], [res({ health: -1 })])),
  card("wc5", "Sixpence for a Name", "friendly", "whitechapel", "A girl in the Rookery will sell you a name. She will not say whose.", ap("A", "Pay and take the name", "CHA", "streetwise", 0, [res({ T: 2 })], [res({ T: 1, s: -1 })], [res({ sanity: -1 })], { s: 1 }), ap("B", "Walk on", "WIL", undefined, 0, [res({ xp: 1 })], [res({ sanity: -1 })], [res({ T: 1, sanity: -1 })])),
  card("wc3", "The Star Cut Clean", "unfavorable", "whitechapel", "A body in a court has a black star where a heart should have been.", ap("A", "Do the work of a coroner", "INT", "forensics", 0, [res({ F: 2 })], [res({ F: 1, sanity: -1 })], [{ op: "site", steps: 1 }, res({ sanity: -1 })]), ap("B", "Cover it and pray", "WIL", undefined, 0, [res({ sanity: 1 })], [res({ sanity: -1 })], [{ op: "terror", n: 1 }])),

  card("mb1", "The Invitation Without a Host", "favorable", "mayfair", "The card is edged in black. The house it names has been empty since the war.", ap("A", "Attend anyway", "CHA", "etiquette", 0, [res({ T: 1, s: 2 }), { op: "commission" }], [res({ T: 1 })], [res({ sanity: -1 })]), ap("B", "Have the crest looked up", "INT", "investigation", 0, [res({ A: 1, T: 1 })], [res({ T: 1 })], [{ op: "infamy", n: 1 }])),
  card("mb2", "Whispers in the Fan", "unfavorable", "mayfair", "Every fan in the room turns toward you, though the wrists do not.", ap("A", "Smile as if you meant this", "CHA", "deception", 0, [res({ T: 1 }), { op: "standing", n: 1 }], [res({ sanity: -1 })], [{ op: "infamy", n: 1 }, res({ sanity: -1 })]), ap("B", "Leave before the quadrille", "PER", "stealth", 0, [res({ xp: 1 })], [res({ s: -1 })], [res({ sanity: -2 })])),
  card("mb3", "A Favour from Harley Street", "friendly", "mayfair", "A colleague offers a cure and a silence. He does not say which costs more.", ap("A", "Accept the cure", "INT", "medicine", 0, [res({ health: 2 })], [res({ health: 1, taint: 1 })], [res({ sanity: -1 })]), ap("B", "Ask what the silence is hiding", "CHA", "etiquette", 2, [res({ A: 1, T: 1 })], [res({ T: 1 })], [res({ s: -2 })])),

  card("dl1", "Manifest of a Ship That Did Not Dock", "unfavorable", "docks", "The harbour master has a manifest for a steamer still, he insists, at sea. The hold is listed as 'choir'.", ap("A", "Check the tide tables", "INT", "navigation", 0, [res({ C: 2 })], [res({ C: 1 })], [{ op: "site", steps: 1 }]), ap("B", "Bribe the clerk", "CHA", "streetwise", 0, [res({ C: 1, T: 1 })], [res({ C: 1, s: -2 })], [res({ s: -2 })], { s: 1 })),
  card("dl2", "The Pipe Knows Your Name", "hostile", "docks", "Smoke writes a word you have not said aloud since childhood.", ap("A", "Crush the bowl", "WIL", undefined, 0, [res({ xp: 1, A: 1 })], [res({ sanity: -1, A: 1 })], [res({ sanity: -2, health: -1 })]), ap("B", "Ask who paid for the opium", "CHA", "intimidation", 0, [res({ T: 2 })], [res({ T: 1, health: -1 })], [res({ health: -2 })])),
  card("dl3", "Something Smiling in the Mud", "hostile", "docks", "The foreshore gives you back a shoe. The shoe is yours. You are wearing both of yours.", ap("A", "Work the mud anyway", "PER", "survival", 0, [res({ C: 1, R: 1 })], [res({ R: 1, health: -1 })], [res({ health: -2 })]), ap("B", "Call it a trick of the fog and go", "WIL", undefined, 0, [res({ xp: 1 })], [res({ sanity: -1 })], [{ op: "site", steps: 1 }])),

  card("tc1", "The Clerk Who Adds a Column", "unfavorable", "city", "He adds a column to your accounts that you did not live.", ap("A", "Audit him", "INT", "investigation", 0, [res({ F: 1, s: 2 })], [res({ F: 1 })], [res({ s: -3 })]), ap("B", "Charm the ledger shut", "CHA", "deception", 0, [res({ s: 3 })], [res({ s: 1, taint: 1 })], [{ op: "infamy", n: 1 }])),
  card("tc2", "The Gallery Repeats You", "favorable", "city", "St Paul's whispers your question back in a voice one day older.", ap("A", "Ask the older voice", "WIL", "occult", 0, [res({ A: 2 })], [res({ A: 1, sanity: -1 })], [res({ sanity: -2 })]), ap("B", "Treat it as architecture", "INT", "investigation", 0, [res({ C: 1, A: 1 })], [res({ A: 1 })], [res({ sanity: -1 })])),
  card("tc3", "Interest on a Soul", "hostile", "city", "The Bank will accept collateral you have not offered. It has already begun the paperwork.", ap("A", "Refuse in writing", "WIL", undefined, 2, [res({ xp: 1 }), { op: "standing", n: 1 }], [res({ sanity: -1 })], [res({ s: -4 })]), ap("B", "Offer coin instead", "CHA", "etiquette", 0, [res({ T: 1 })], [res({ taint: 1, s: 4 })], [res({ taint: 1 })], { s: 2 })),

  card("sb1", "A Part You Did Not Rehearse", "favorable", "southwark", "The hall has a script with your name. The ink is wet. You have not written today.", ap("A", "Play it straight", "CHA", "deception", 0, [res({ s: 3, T: 1 })], [res({ T: 1 })], [res({ sanity: -2 })]), ap("B", "Pocket the pages", "PER", "stealth", 0, [res({ A: 1, T: 1 })], [res({ T: 1 })], [{ op: "infamy", n: 1 }])),
  card("sb2", "The Patient Who Knows Your Name", "unfavorable", "southwark", "He has written your initials on the wall of the ward, in a hand that shakes like yours.", ap("A", "Calm him", "WIL", "mesmerism", 0, [res({ T: 1, A: 1 })], [res({ T: 1, sanity: -1 })], [res({ sanity: -3 })]), ap("B", "Write down every word", "INT", "investigation", 2, [res({ A: 2, xp: 1 })], [res({ A: 1, sanity: -1 })], [res({ sanity: -2 })])),
  card("sb3", "The Outcast Dead Keep a List", "friendly", "southwark", "Cross Bones will trade one name of the living for one name of the dead.", ap("A", "Trade fairly", "WIL", "mesmerism", 0, [res({ T: 1, F: 1 })], [res({ T: 1, sanity: -1 })], [res({ sanity: -2 })]), ap("B", "Read the stones and give nothing", "INT", "forensics", 0, [res({ F: 2 })], [res({ F: 1 })], [{ op: "site", steps: 1 }])),

  card("eu1", "The Bone Wall Rearranges", "unfavorable", "europe", "Six million Parisians lie in tidy rows. One row has moved.", ap("A", "Read the pattern", "INT", "forensics", 0, [res({ F: 2 })], [res({ F: 1, hours: -1 })], [res({ sanity: -2 }), { op: "site", steps: 1 }]), ap("B", "Find another way out", "PER", "navigation", 0, [res({ C: 1, F: 1 })], [res({ C: 1 })], [res({ sanity: -2 })])),
  card("eu2", "The Diodati Manuscript", "favorable", "europe", "A summer of ghost stories never ended. One guest is still writing.", ap("A", "Read the unpublished chapter", "LOR", "ancient", 0, [res({ A: 2, xp: 1 }), { op: "commission" }], [res({ A: 1 })], [res({ sanity: -2 })]), ap("B", "Charm the housekeeper", "CHA", "etiquette", 0, [res({ A: 1, T: 1 })], [res({ T: 1 })], [res({ sanity: -1 })])),
  card("eu3", "The Ferryman's Second Coin", "unfavorable", "europe", "Passage is one coin. He does not say what the second coin is coined from.", ap("A", "Pay and hold your nerve", "WIL", undefined, 0, [res({ F: 1, R: 1 })], [res({ R: 1, health: -1 })], [res({ health: -2, sanity: -1 })], { s: 1 }), ap("B", "Row yourself", "STR", "navigation", 2, [res({ C: 1, R: 1 })], [res({ health: -1 })], [res({ health: -2 })])),

  card("as1", "Footprints Above the Snowline", "unfavorable", "asia", "Bare footprints walk beside your boots, a little ahead, and a little too long.", ap("A", "Follow them", "PER", "survival", 2, [{ op: "relic" }, res({ C: 1 })], [res({ C: 1, health: -2 })], [res({ health: -2, sanity: -2 })]), ap("B", "Turn back while you can", null, undefined, 0, [res({ sanity: -1, hours: -1 })], [], [])),
  card("as2", "The Surveyor's Error", "favorable", "asia", "Mr. Dutt's sums are not wrong. He has checked. The stars are.", ap("A", "Check the figures", "INT", "navigation", 0, [res({ C: 2 })], [res({ C: 1 })], [{ op: "standing", n: -1 }]), ap("B", "Trust him", "CHA", undefined, 0, [res({ C: 1, T: 1 }), { op: "standing", n: 1 }], [res({ C: 1 })], [res({ sanity: -1 })])),
  card("as3", "The Hong Ledger", "unfavorable", "asia", "Every chest that leaves this wharf arrives heavier in Limehouse.", ap("A", "Trace the shipments", "INT", "investigation", 0, [res({ T: 1, F: 1 })], [res({ F: 1 })], [res({ sanity: -1, s: -2 })]), ap("B", "Bribe the clerk", null, undefined, 0, [res({ F: 1 })], [], [res({ s: -3 })], { s: 3 })),

  card("af1", "The Shaft Aimed at Nothing", "unfavorable", "africa", "One shaft in the King's Chamber points at a star no chart admits.", ap("A", "Measure the angle", "INT", "navigation", 0, [res({ A: 1, C: 1 })], [res({ A: 1, health: -1 })], [res({ sanity: -2 }), { op: "clock", n: 1 }]), ap("B", "Read the older graffiti", "LOR", "ancient", 0, [res({ A: 2 })], [res({ A: 1 })], [res({ sanity: -1 })])),
  card("af2", "A Hole in the Southern Plate", "favorable", "africa", "It was on the plate last month. Now there is a hole the size of a prayer.", ap("A", "Compare the plates", "INT", "investigation", 0, [res({ C: 2 })], [res({ C: 1 })], [res({ sanity: -1 }), { op: "clock", n: 1 }]), ap("B", "Take the sighting yourself", "PER", "navigation", 0, [res({ C: 2, xp: 1 })], [res({ C: 1 })], [res({ sanity: -2 })])),

  card("na1", "The Old Brewery", "hostile", "north_america", "A thousand souls in a building meant for barrels. One of them does not blink.", ap("A", "Ask among the families", "CHA", "streetwise", 0, [res({ T: 2 }), { op: "standing", n: 1 }], [res({ T: 1, health: -1 })], [res({ s: -2, health: -1 })]), ap("B", "Search the cellars", "PER", "stealth", 2, [res({ F: 1, T: 1 })], [res({ T: 1 })], [res({ health: -2 })])),
  card("na2", "The Witch-Bottle", "favorable", "north_america", "Buried against a curse a century and a half ago. It is still working.", ap("A", "Take it with you", "WIL", "occult", 0, [res({ A: 1 }), { op: "relic" }], [res({ A: 1 })], [res({ health: -1, taint: 1 })]), ap("B", "Leave it and learn", "LOR", undefined, 0, [res({ A: 2 })], [res({ A: 1 })], [res({ sanity: -1 })])),
  card("na3", "Yellow Jack Wagons", "unfavorable", "north_america", "The carts still roll at night. They are not empty, and the fever is not finished.", ap("A", "Tend the sick", "INT", "medicine", 0, [res({ F: 2 })], [res({ F: 1, health: -1 })], [res({ health: -3 })]), ap("B", "Follow the carts", "PER", "stealth", 2, [res({ F: 1, R: 1 })], [res({ F: 1 })], [res({ health: -2 })])),

  card("sa1", "The Ship That Rounds Forever", "hostile", "south_america", "She has been rounding the Horn since your grandfather's time. Her captain hails you by name.", ap("A", "Answer the hail", "CHA", undefined, 2, [res({ C: 2 }), { op: "relic" }], [res({ C: 1, sanity: -2 })], [res({ health: -2, sanity: -2 })]), ap("B", "Outrun her", "INT", "navigation", 0, [res({ C: 2 })], [res({ C: 1, health: -1 })], [res({ health: -2 })])),
  card("sa2", "Black Water, Wrong Trees", "unfavorable", "south_america", "The current turned at noon. The reflections are of trees that are not on the bank.", ap("A", "Steer through", "STR", "navigation", 2, [res({ C: 1, R: 2 })], [res({ R: 1, health: -1 })], [res({ health: -2 })]), ap("B", "Wait it out", "WIL", "survival", 0, [res({ R: 2 })], [res({ R: 1 })], [res({ sanity: -2 })])),

  card("oc1", "The Silent System", "unfavorable", "oceania", "They are forbidden to speak, so they have learned to listen to something else.", ap("A", "Listen with them", "WIL", "mesmerism", 0, [res({ T: 2 }), { op: "contact" }], [res({ T: 1, sanity: -1 })], [res({ sanity: -2 })]), ap("B", "Read the punishment books", "INT", "investigation", 0, [res({ T: 1, F: 1 })], [res({ T: 1 })], [res({ sanity: -1 })])),
  card("oc2", "The Basalt Crowns", "hostile", "oceania", "No one remembers who stacked these stones. The stones remember who comes to look.", ap("A", "Read the alignment", "LOR", "ancient", 2, [res({ A: 2 })], [res({ A: 1, sanity: -2 })], [res({ sanity: -3 }), { op: "site", steps: 1 }]), ap("B", "Withdraw before the tide", "PER", "navigation", 0, [res({ C: 1 })], [res({ sanity: -1 })], [res({ sanity: -2 })])),

  card("po1", "The Note in the Cairn", "favorable", "polar", "All well, the form begins. The margin, in another hand, disagrees.", ap("A", "Read the margins", "INT", "investigation", 0, [res({ C: 2 }), { op: "relic" }], [res({ C: 1, health: -1 })], [res({ health: -2, sanity: -1 })]), ap("B", "Follow the sledge tracks", "PER", "survival", 2, [res({ C: 2, R: 1 })], [res({ C: 1, health: -1 })], [res({ health: -2 })])),
  card("po2", "The Wall That Breathes", "unfavorable", "polar", "Captain Ross named it a barrier. He did not say what it was keeping in.", ap("A", "Listen", "WIL", undefined, 3, [res({ C: 1, A: 2, vp: 1 })], [res({ C: 1, sanity: -2 })], [res({ sanity: -3 }), { op: "terror", n: 1 }]), ap("B", "Chart its length and leave", "INT", "navigation", 2, [res({ C: 2 })], [res({ C: 1, health: -1 })], [res({ health: -2, sanity: -1 })])),

  card("st1", "A Kindness with a Hook", "friendly", "street", "Someone holds a door. They will want remembering.", ap("A", "Thank them properly", "CHA", "etiquette", 0, [res({ T: 1 }), { op: "contact" }], [res({ T: 1, s: -1 })], [res({ sanity: -1 })]), ap("B", "Keep walking", "WIL", undefined, 0, [res({ xp: 1 })], [res({ sanity: -1 })], [res({ sanity: -1 })])),
  card("st2", "Hands Out of the Fog", "hostile", "street", "They want your purse, or your name. They have not decided.", ap("A", "Stand them off", "STR", "intimidation", 0, [res({ xp: 1 }), { op: "standing", n: 1 }], [res({ health: -1, T: 1 })], [res({ health: -2 }), { op: "infamy", n: 1 }]), ap("B", "Vanish", "PER", "stealth", 0, [res({ xp: 1 })], [res({ s: -1 })], [res({ health: -1, s: -2 })])),
  card("st3", "A Map Drawn on a Cuff", "favorable", "street", "The cuff is not yours. The street it shows is.", ap("A", "Copy it", "INT", "investigation", 0, [res({ C: 1, T: 1 })], [res({ C: 1 })], []), ap("B", "Ask who wore it", "LOR", undefined, 0, [res({ A: 1 })], [res({ T: 1 })], [res({ sanity: -1 })])),
  card("st4", "The Street Repeats", "unfavorable", "street", "You have passed this lamp twice. It is burning lower each time.", ap("A", "Break the loop by will", "WIL", undefined, 0, [res({ xp: 1 })], [res({ sanity: -1 }), { op: "site", steps: 1 }], [res({ sanity: -2 }), { op: "site", steps: 1 }]), ap("B", "Mark the walls", "INT", "investigation", 0, [res({ C: 1 })], [res({ sanity: -1 })], [res({ sanity: -2 }), { op: "clock", n: 1 }])),

  (() => {
    const a = ap("A", "A warning shot", "STR", "firearms", 0, [res({ C: 1 }), { op: "standing", n: 1 }, { op: "infamy", n: 1 }], [res({ C: 1, health: -1 }), { op: "infamy", n: 1 }], [res({ health: -2 }), { op: "infamy", n: 1 }]);
    a.detail = "The shot will be heard, and costs 1 Infamy here, whether it serves you or not.";
    const b = ap("B", "Buy them off", null, undefined, 0, [], [], [], { s: 2 });
    b.stakeText = { full: "You put two shillings in the nearest hand, and the hook is gone as if it had never been. Nothing gained, and no Infamy.", complicated: "You put two shillings in the nearest hand, and the hook is gone as if it had never been. Nothing gained, and no Infamy.", failure: "You put two shillings in the nearest hand, and the hook is gone as if it had never been. Nothing gained, and no Infamy." };
    return card("dl4", "A Hook on the North Quay", "hostile", "docks", "On the north quay a hook catches your coat, and three men have already decided you will do. They are not the dock watch, and they are not the river police. One of them has a boat at the stairs, and it is waiting.", a, b);
  })(),
  (() => {
    const b = ap("B", "Pay a porter", null, undefined, 0, [], [], [], { s: 1 });
    b.stakeText = { full: "You pay a porter a shilling, and the lighterman is carried off the stairs. Nothing gained.", complicated: "You pay a porter a shilling, and the lighterman is carried off the stairs. Nothing gained.", failure: "You pay a porter a shilling, and the lighterman is carried off the stairs. Nothing gained." };
    return card("dl5", "The Lighterman on the Stones", "friendly", "docks", "A lighterman has gone down on the river stairs, and the men who stepped around him will not give their names. His skin is dry. His breathing sounds as if he had come off the water with the tide still in him.", ap("A", "Treat him", "INT", "medicine", 0, [res({ F: 1, T: 1 })], [res({ T: 1, sanity: -1 })], [res({ sanity: -2 })]), b);
  })(),
  card("dl6", "The Name She Will Not Say", "favorable", "docks", "At low tide a woman stands on the jetty and will not give a name. The name is in a stain at her feet, left by the water, and it is already fading. The rooms behind her are dark, and she is not going back in.", ap("A", "Speak kindly, and wait", "CHA", "seduction", 0, [res({ T: 1, F: 1 })], [res({ F: 1, sanity: -1 })], [res({ sanity: -1 })]), ap("B", "Read what the tide left", "INT", "forensics", 0, [res({ T: 1, F: 1 })], [res({ F: 1, sanity: -1 })], [res({ sanity: -1 })])),
  (() => {
    const b = ap("B", "Walk on", null, undefined, 0, [], [], []);
    b.stakeText = { full: "You walk on, and the crate stays where it fell. Nothing gained.", complicated: "You walk on, and the crate stays where it fell. Nothing gained.", failure: "You walk on, and the crate stays where it fell. Nothing gained." };
    return card("dls1", "A Crate Across the Hatch", "hostile", "docks", "A crate has gone over on the nearer barge, and the hatch it blocked is open. The river is quiet. Nothing on the deck has moved to set the crate back.", ap("A", "Haul it clear", "STR", "survival", 0, [{ op: "standing", n: 1 }], [res({ C: 1, health: -1 })], [res({ health: -2 })]), b);
  })(),
  (() => {
    const b = ap("B", "Look away", null, undefined, 0, [], [], []);
    b.stakeText = { full: "You look away, and the water is only water. Nothing gained.", complicated: "You look away, and the water is only water. Nothing gained.", failure: "You look away, and the water is only water. Nothing gained." };
    return card("dls2", "A Lamp on the Water", "favorable", "docks", "A lamp is burning on the water, as if a boat had set it down and gone. There is no boat. The flame does not move in the wind off the river.", ap("A", "Watch the lamp", "PER", undefined, 0, [res({ C: 1 })], [], []), b);
  })(),
  (() => {
    const b = ap("B", "Walk on", null, undefined, 0, [], [], []);
    b.stakeText = { full: "You walk on, and both lists stay in the clerk's hand. Nothing gained.", complicated: "You walk on, and both lists stay in the clerk's hand. Nothing gained.", failure: "You walk on, and both lists stay in the clerk's hand. Nothing gained." };
    return card("dls3", "A Bill in Two Hands", "favorable", "docks", "A clerk at the quay holds two cargo lists for the same hold. The goods agree. The weights do not, and the heavier list is the one that names nothing at all.", ap("A", "Read the bill", "INT", "investigation", 0, [res({ C: 2 })], [res({ C: 1 })], []), b);
  })(),
  card("dls4", "A Song from the Fo'c'sle", "friendly", "docks", "From a fo'c'sle on the nearer ship a song comes over the water, and a man at the rail nods you in. The words are ordinary until they are not. You may join, or you may stand on the quay and only listen.", ap("A", "Join the song", "CHA", "seduction", 0, [res({ T: 1, s: 1 })], [res({ T: 1 })], [res({ T: 1, sanity: -1 })]), ap("B", "Stand and listen", "WIL", undefined, 0, [res({ T: 1, s: 1 })], [res({ T: 1 })], [res({ T: 1, sanity: -1 })])),
  (() => {
    const a = ap("A", "A shot in the air", "STR", "firearms", 0, [{ op: "standing", n: 1 }, { op: "infamy", n: 1 }], [res({ C: 1, health: -1 }), { op: "infamy", n: 1 }], [res({ health: -2 }), { op: "infamy", n: 1 }]);
    a.detail = "The shot will be heard, and costs 1 Infamy here, whether it serves you or not.";
    const b = ap("B", "Pay the fine", null, undefined, 0, [], [], [], { s: 2 });
    b.stakeText = { full: "You put two shillings into the open hand, and the cart and the men go on as if you had not been there. Nothing gained, and no Infamy.", complicated: "You put two shillings into the open hand, and the cart and the men go on as if you had not been there. Nothing gained, and no Infamy.", failure: "You put two shillings into the open hand, and the cart and the men go on as if you had not been there. Nothing gained, and no Infamy." };
    return card("dls5", "Customs Men on the Quay", "hostile", "docks", "Two customs men have stopped a cart on the quay and are looking, now, at you. One has already put his hand out for a fine. The other has not decided whether he is a customs man at all.", a, b);
  })(),
  (() => {
    const b = ap("B", "Walk on", null, undefined, 0, [], [], []);
    b.stakeText = { full: "You walk on, and you leave the tide its due. Nothing gained.", complicated: "You walk on, and you leave the tide its due. Nothing gained.", failure: "You walk on, and you leave the tide its due. Nothing gained." };
    return card("dls6", "Under the Pier", "unfavorable", "docks", "Under the pier, out of the sun, a man is lying as if the tide had set him there and changed its mind. His face is turned to the river. The river is not looking back.", ap("A", "Turn him over", "INT", "forensics", 0, [res({ F: 1 })], [res({ F: 1, sanity: -1 }), { op: "site", steps: 1 }], [res({ sanity: -2 }), { op: "site", steps: 1 }]), b);
  })(),

  card("xn1", "The Iron-Bound Trunk", "favorable", "docks", "A sea-chest lies wedged beneath a coal-barge, salt-swollen and humming faintly against its iron hoops.", ap("A", "Force the lid", "STR", "survival", 0, [res({ C: 1, s: 1 })], [res({ C: 1 })], [res({ health: -1 })]), ap("B", "Inspect the wax seal and salt-crust", "INT", "forensics", 0, [res({ F: 1, C: 1 })], [res({ F: 1 })], [res({ sanity: -1 })])),
  card("xn2", "The Watchman's Pistol", "hostile", "whitechapel", "Something with too many elbows tests a chandler's shutters while the watchman's hands shake too hard to cock his piece.", ap("A", "Take the pistol and fire", "STR", "firearms", 0, [{ op: "standing", n: 1 }, { op: "infamy", n: 1 }], [res({ health: -1 }), { op: "infamy", n: 1 }], [res({ health: -2 }), { op: "infamy", n: 1 }]), ap("B", "Bar the shutters with your shoulder", "STR", "intimidation", 0, [res({ T: 1 }), { op: "standing", n: 1 }], [res({ T: 1 })], [res({ health: -1 })])),
  card("xn3", "The Fever-Cart at Dawn", "friendly", "whitechapel", "A parish fever-cart sits abandoned in the lane; one passenger still breathes, though her skin is cold as river-slate.", ap("A", "Tend the fever and bind her", "INT", "medicine", 0, [res({ T: 1, F: 1 })], [res({ T: 1, sanity: -1 })], [res({ sanity: -2 })]), ap("B", "Read the marks beneath her nails", "INT", "forensics", 0, [res({ F: 1, xp: 1 })], [res({ F: 1 })], [res({ sanity: -1 })])),
  card("xn4", "The Velvet Box at the Music Hall", "unfavorable", "southwark", "A gentleman in evening dress watches the stage with a vial of pale laudanum cupped in his glove.", ap("A", "Draw him into a private word", "CHA", "seduction", 0, [res({ T: 1 }), { op: "standing", n: 1 }], [res({ T: 1, sanity: -1 })], [res({ sanity: -1 })]), ap("B", "Identify the tincture by scent", "INT", "medicine", 0, [res({ F: 1, A: 1 })], [res({ F: 1 })], [res({ sanity: -1 })])),
  card("xn5", "The Red Chalk on the Doorpost", "unfavorable", "whitechapel", "Three doors along the alley bear fresh red chalk in a hand that is not human, and footsteps still echo round the bend.", ap("A", "Trace the powder and the print", "INT", "forensics", 0, [res({ F: 1, T: 1 })], [res({ F: 1 })], [res({ sanity: -1 })]), ap("B", "Draw and hold the corner", "STR", "firearms", 0, [res({ F: 1 }), { op: "standing", n: 1 }, { op: "infamy", n: 1 }], [res({ health: -1 }), { op: "infamy", n: 1 }], [res({ health: -2 }), { op: "infamy", n: 1 }])),
  card("xn6", "The Countess's Late Carriage", "friendly", "mayfair", "A black brougham idles in the fog with its blinds drawn; a gloved hand taps the glass and beckons.", ap("A", "Flatter the passenger inside", "CHA", "seduction", 0, [res({ T: 1, s: 2 })], [res({ T: 1 })], [res({ sanity: -1 })]), ap("B", "Wrench the door open before it bolts", "STR", "intimidation", 0, [res({ C: 1, s: 1 })], [res({ s: 1 })], [res({ health: -1 }), { op: "infamy", n: 1 }])),
  ...PLACE_CARDS,
];

function stage(
  title: string,
  prose: string,
  sites: string[],
  hours: 1 | 2 | 3,
  vp: number,
  a: StageDef["approaches"][0],
  b: StageDef["approaches"][0],
  spend?: StageDef["spend"],
  parts?: StageDef["parts"],
): StageDef {
  return { title, prose, sites, hours, vp, approaches: [a, b], spend, parts };
}

export const IMPERATIVES: ImpDef[] = [
  {
    id: "H1",
    kind: "heart",
    name: "The Drowned King",
    epithet: "Something beneath the Thames has learned to smile.",
    antagonist: "prophet",
    calamity: "The river stands up in its bed. Terror rises, and a foreshore site worsens.",
    stages: [
      stage("The Spark", "Mudlarks are pulling up coins stamped with a crown no mint admits. Start on the foreshore.", ["L-DL3"], 2, 2, ap("A", "Read the tide-line", "PER", "survival", 0, [res({ C: 1 })], [res({ R: 1 })], [res({ health: -1 })]), ap("B", "Ask the river politely", "WIL", "occult", 0, [res({ A: 1 })], [res({ sanity: -1 })], [res({ sanity: -2 })])),
      {
        title: "The Deepening",
        prose: "Two works, in either order: the Docks' manifests, and a rite at Christ Church.",
        sites: [],
        hours: 2,
        vp: 3,
        approaches: [],
        parts: [
          { id: "docks", label: "The manifests", prose: "A column in the dock ledger is written in tide-marks.", sites: ["L-DL1"], hours: 2, approaches: [ap("A", "Copy the false column", "INT", "navigation", 0, [res({ C: 1 })], [res({ s: -1 })], [res({ sanity: -1 })]), ap("B", "Pay a clerk to forget you", null, undefined, 0, [res({ C: 1 })], [], [], { s: 2 })] },
          { id: "church", label: "The bells", prose: "Christ Church will hold a note it was not built to hold.", sites: ["L-WC3"], hours: 2, spend: { R: 1 }, approaches: [ap("A", "Ring against the water", "WIL", "occult", 0, [res({ A: 1 })], [res({ sanity: -1 })], [res({ sanity: -2 })]), ap("B", "Ask the parish", "CHA", "etiquette", 0, [res({ T: 1 })], [res({ s: -1 })], [res({ sanity: -1 })])] },
        ],
      },
      stage("The Turning", "Bind the King, or give the river back its name. The foreshore will do. The Drowned Stair is truer.", ["L-DL3", "L-DLH"], 2, 4, ap("A", "Give the name back", "WIL", "occult", 2, [res({ sanity: 2 })], [res({ sanity: -1 })], [res({ sanity: -2 })]), ap("B", "Bind it, and keep a piece", "LOR", "ancient", 2, [{ op: "relic" }, res({ taint: 1 })], [res({ taint: 1, A: 1 })], [res({ sanity: -2, taint: 1 })])),
      stage("The Reckoning", "At St Paul's the whisper can be turned upward. It will cost reagents and a piece of the forbidden.", ["L-TC2"], 3, 6, ap("A", "Turn the whisper", "WIL", "occult", 3, [res({ xp: 2 })], [res({ sanity: -2 })], [res({ sanity: -3 })]), ap("B", "Force the rite with charts", "INT", "navigation", 3, [res({ C: 1, xp: 1 })], [res({ sanity: -2 })], [res({ sanity: -3 })]), { R: 2, A: 1 }),
    ],
  },
  {
    id: "H2",
    kind: "heart",
    name: "The Grey Gentleman",
    epithet: "He is on every list. No one remembers inviting him.",
    antagonist: "gentleman",
    calamity: "A Mayfair room forgets its living. Terror rises.",
    stages: [
      stage("The Spark", "The Salon has set a fourteenth place. Count the chairs.", ["L-MB1"], 2, 2, ap("A", "Take the place", "CHA", "etiquette", 0, [res({ T: 1 })], [res({ sanity: -1 })], [res({ sanity: -1 })]), ap("B", "Watch the door", "PER", "investigation", 0, [res({ F: 1 })], [res({ T: 1 })], [{ op: "infamy", n: 1 }])),
      {
        title: "The Deepening",
        prose: "The Club's books, and a case in the Museum that should be empty.",
        sites: [],
        hours: 2,
        vp: 3,
        approaches: [],
        parts: [
          { id: "club", label: "The members' book", prose: "His name is in the book in an ink still wet from 1794.", sites: ["L-MB2"], hours: 2, approaches: [ap("A", "Cross it out properly", "CHA", "etiquette", 0, [res({ T: 1 })], [res({ s: -1 })], [{ op: "infamy", n: 1 }]), ap("B", "Copy the hand", "INT", "investigation", 0, [res({ F: 1 })], [res({ T: 1 })], [res({ sanity: -1 })])] },
          { id: "museum", label: "The empty case", prose: "The label remains. The gentleman does not need the artifact anymore.", sites: ["L-TC4"], hours: 2, approaches: [ap("A", "Read the label aloud", "LOR", "ancient", 0, [res({ A: 1 })], [res({ sanity: -1 })], [res({ sanity: -2 })]), ap("B", "Ask the porter who moved it", "CHA", "streetwise", 0, [res({ T: 1 })], [], [res({ s: -1 })])] },
        ],
      },
      stage("The Turning", "Unmask him in society, or buy his absence. The Sealed Library knows the older name.", ["L-MB1", "L-MBH"], 2, 4, ap("A", "Unmask him in front of the room", "CHA", "etiquette", 2, [{ op: "standing", n: 1 }, res({ T: 1 })], [res({ sanity: -1 })], [{ op: "infamy", n: 1 }]), ap("B", "Pay him to leave this Act", null, undefined, 0, [res({ taint: 1 })], [], [], { s: 4 })),
      stage("The Reckoning", "He must be dismissed from the Salon with a will stronger than fashion.", ["L-MB1"], 3, 6, ap("A", "Dismiss him", "WIL", "mesmerism", 3, [res({ xp: 2 })], [res({ sanity: -2 })], [res({ sanity: -3 })]), ap("B", "Bind the invitation", "LOR", "occult", 3, [res({ A: 1, xp: 1 })], [res({ sanity: -2, taint: 1 })], [res({ sanity: -3 })]), { A: 1 }),
    ],
  },
  {
    id: "H3",
    kind: "heart",
    name: "The Lamplighter Who Descends",
    epithet: "The lamps are going out from the bottom of the street upward.",
    antagonist: "lamplighter",
    calamity: "A whole street forgets it had light. Terror rises.",
    stages: [
      stage("The Spark", "London Stone hums in a key used for snuffing wicks.", ["L-TC3"], 2, 2, ap("A", "Listen to the ley", "LOR", "occult", 0, [res({ A: 1, C: 1 })], [res({ A: 1, sanity: -1 })], [res({ sanity: -2 })]), ap("B", "Follow a lamp that is wrong", "PER", "stealth", 0, [res({ T: 1 })], [res({ sanity: -1 })], [res({ health: -1 })])),
      {
        title: "The Deepening",
        prose: "A pew at Paul's, and a look at what the Bank keeps under the floor.",
        sites: [],
        hours: 2,
        vp: 3,
        approaches: [],
        parts: [
          { id: "paul", label: "The gallery", prose: "The whisper in the dome is a street-name being erased.", sites: ["L-TC2"], hours: 2, approaches: [ap("A", "Walk until you hear it", "WIL", undefined, 0, [res({ A: 1 })], [res({ sanity: -1 })], [res({ sanity: -2 })]), ap("B", "Ask a verger", "CHA", "etiquette", 0, [res({ T: 1 })], [], [res({ s: -1 })])] },
          { id: "bank", label: "Threadneedle", prose: "The vault's lamps are lit from underneath.", sites: ["L-TC1"], hours: 2, approaches: [ap("A", "Audit the dark", "INT", "investigation", 0, [res({ F: 1, s: 2 })], [res({ F: 1 })], [res({ sanity: -1 })]), ap("B", "Bribe a watchman", null, undefined, 0, [res({ C: 1 })], [], [], { s: 2 })] },
        ],
      },
      stage("The Turning", "Descend with him, or nail the last lamp open. The Vault is the truer stair.", ["L-TC3", "L-TCH"], 2, 4, ap("A", "Keep one lamp", "WIL", "occult", 2, [res({ sanity: 1 }), { op: "standing", n: 1 }], [res({ sanity: -1 })], [res({ sanity: -2 })]), ap("B", "Go down and take his book", "PER", "stealth", 2, [res({ A: 2, taint: 1 })], [res({ A: 1, taint: 1 })], [res({ health: -2 })])),
      stage("The Reckoning", "At the Stone, put the light back in the street. It does not want to go.", ["L-TC3"], 3, 6, ap("A", "Speak the street-names back", "WIL", "occult", 3, [res({ xp: 2 })], [res({ sanity: -2 })], [res({ sanity: -3 })]), ap("B", "Chart the dark and burn it", "INT", "navigation", 3, [res({ C: 1, xp: 1 })], [res({ sanity: -2 })], [res({ sanity: -2, health: -1 })]), { R: 1, A: 1 }),
    ],
  },
  {
    id: "G1",
    kind: "global",
    name: "The Black Star",
    epithet: "A star not on any chart. Ships are already steering by it.",
    antagonist: "hierophant",
    calamity: "A night too bright. Clocks and nerves both slip. Terror rises.",
    stages: [
      stage("The Spark", "Greenwich has a plate with a puncture in it.", ["L-DL4"], 2, 2, ap("A", "Take the sighting", "INT", "navigation", 0, [res({ C: 2 })], [res({ C: 1 })], [res({ sanity: -1 })]), ap("B", "Ask what the assistants will not", "CHA", undefined, 0, [res({ T: 1, C: 1 })], [res({ T: 1 })], [res({ sanity: -1 })])),
      {
        title: "The Deepening",
        prose: "The shaft at Giza and the southern plate at the Cape must both be wrong in the same direction.",
        sites: [],
        hours: 2,
        vp: 3,
        approaches: [],
        parts: [
          { id: "giza", label: "Giza", prose: "One shaft was cut for a star. The star has moved closer.", sites: ["F1"], hours: 2, approaches: [ap("A", "Measure it", "INT", "navigation", 0, [res({ C: 1, A: 1 })], [res({ A: 1 })], [res({ sanity: -1 })]), ap("B", "Read the graffiti", "LOR", "ancient", 0, [res({ A: 2 })], [res({ A: 1 })], [res({ health: -1 })])] },
          { id: "cape", label: "The Cape", prose: "The hole in the plate is larger than it was last month.", sites: ["F5"], hours: 2, approaches: [ap("A", "Re-shoot the star", "PER", "navigation", 0, [res({ C: 2 })], [res({ C: 1 })], [res({ sanity: -1 })]), ap("B", "Interview the assistant", "CHA", "etiquette", 0, [res({ T: 1, C: 1 })], [res({ C: 1 })], [res({ sanity: -1 })])] },
        ],
      },
      stage("The Turning", "Publish, or hide the star. Canton knows. So does the Museum.", ["A6", "L-TC4"], 2, 4, ap("A", "Publish and warn the charts", "INT", "investigation", 2, [{ op: "standing", n: 1 }, res({ C: 1 })], [res({ sanity: -1 })], [res({ sanity: -2 })]), ap("B", "Hide it, and be paid in kind", "CHA", "deception", 2, [res({ s: 4, taint: 1, A: 1 })], [res({ taint: 1 })], [res({ taint: 1, sanity: -1 })])),
      stage("The Reckoning", "Correct the sky from Greenwich, or from the basalt city that already knew.", ["L-DL4", "O3"], 3, 6, ap("A", "Force the correction", "INT", "navigation", 3, [res({ xp: 2, C: 1 })], [res({ sanity: -2 })], [res({ sanity: -3 })]), ap("B", "Unwrite the star", "WIL", "occult", 3, [res({ A: 1, xp: 1 })], [res({ sanity: -2, taint: 1 })], [res({ sanity: -3 })]), { C: 2, A: 1 }),
    ],
  },
  {
    id: "G2",
    kind: "global",
    name: "Franklin's Silence",
    epithet: "The ice has a crew. They are still waiting for the order to fall back.",
    antagonist: "erebus",
    calamity: "A cold that does not respect latitude. Terror rises.",
    stages: [
      stage("The Spark", "The Admiralty's board at the Docks still moves a pin for Erebus.", ["L-DL1"], 2, 2, ap("A", "Read the board", "INT", "navigation", 0, [res({ C: 2 })], [res({ C: 1 })], [res({ sanity: -1 })]), ap("B", "Ask an old hand", "CHA", "etiquette", 0, [res({ T: 1, C: 1 })], [res({ T: 1 })], [res({ s: -1 })])),
      {
        title: "The Deepening",
        prose: "Greyfriars still has their names. Whitby still has their ships.",
        sites: [],
        hours: 2,
        vp: 3,
        approaches: [],
        parts: [
          { id: "edin", label: "Greyfriars", prose: "Some of the expedition came home only as far as a mortsafe.", sites: ["E1"], hours: 2, approaches: [ap("A", "Open the record", "INT", "forensics", 0, [res({ F: 1, R: 1 })], [res({ F: 1 })], [res({ health: -1 })]), ap("B", "Speak the burial", "WIL", "occult", 0, [res({ A: 1 })], [res({ sanity: -1 })], [res({ sanity: -2 })])] },
          { id: "whitby", label: "Whitby", prose: "The abbey stair remembers every whaler who did not come down.", sites: ["E2"], hours: 2, approaches: [ap("A", "Climb", "LOR", "ancient", 0, [res({ A: 1 }), { op: "relic" }], [res({ A: 1 })], [res({ health: -2 })]), ap("B", "Ask the widows", "CHA", "etiquette", 0, [res({ T: 2 })], [res({ T: 1 })], [res({ sanity: -1 })])] },
        ],
      },
      stage("The Turning", "On King William Island the cairn tells two stories. Bring the log home, or bury them properly.", ["P1"], 2, 4, ap("A", "Bring the log home", "INT", "investigation", 2, [{ op: "relic" }, res({ C: 1 })], [res({ C: 1, health: -1 })], [res({ health: -2 })]), ap("B", "Bury them and leave the tin", "WIL", "survival", 2, [res({ sanity: 2 })], [res({ health: -1 })], [res({ health: -2, sanity: -1 })])),
      stage("The Reckoning", "The ice barrier, or the island if the barrier will not have you. Give the order they are waiting for.", ["P2", "P1"], 3, 6, ap("A", "Give the order", "WIL", "survival", 3, [res({ xp: 2 })], [res({ sanity: -2, health: -1 })], [res({ health: -2, sanity: -2 })]), ap("B", "Chart a way out for the living", "INT", "navigation", 3, [res({ C: 2, xp: 1 })], [res({ sanity: -2 })], [res({ sanity: -3 })]), { C: 1 }),
    ],
  },
  {
    id: "G3",
    kind: "global",
    name: "The Wasting Sickness",
    epithet: "It is not cholera. The certificates are lying in a familiar hand.",
    antagonist: "doctor",
    calamity: "A ward goes quiet for the wrong reason. Terror rises.",
    stages: [
      stage("The Spark", "The London Hospital has a ward that recovers and then does not.", ["L-WC2"], 2, 2, ap("A", "Examine the ward", "INT", "medicine", 0, [res({ F: 2 })], [res({ F: 1 })], [res({ health: -1 })]), ap("B", "Ask the nurses what they will not chart", "CHA", "etiquette", 0, [res({ T: 2 })], [res({ T: 1 })], [res({ sanity: -1 })])),
      {
        title: "The Deepening",
        prose: "A sample from New Orleans, and the trance-notes at the Salpêtrière.",
        sites: [],
        hours: 2,
        vp: 3,
        approaches: [],
        parts: [
          { id: "orleans", label: "New Orleans", prose: "The carts know the route better than the drivers.", sites: ["N3"], hours: 2, spend: { R: 1 }, approaches: [ap("A", "Take a sample", "INT", "medicine", 0, [res({ F: 2 })], [res({ F: 1, health: -1 })], [res({ health: -2 })]), ap("B", "Follow a cart", "PER", "stealth", 2, [res({ F: 1, T: 1 })], [res({ T: 1 })], [res({ health: -2 })])] },
          { id: "paris", label: "La Salpêtrière", prose: "The subject speaks your diagnosis in your voice.", sites: ["E4"], hours: 2, approaches: [ap("A", "Ask the subject", "WIL", "mesmerism", 0, [res({ A: 1, T: 1 })], [res({ T: 1, sanity: -1 })], [res({ sanity: -2 })]), ap("B", "Read the physicians' notes", "INT", "investigation", 0, [res({ F: 1, A: 1 })], [res({ F: 1 })], [res({ sanity: -1 })])] },
        ],
      },
      stage("The Turning", "Publish the cure, or sell it to the man who signs the certificates.", ["L-WC2"], 2, 4, ap("A", "Publish", "INT", "medicine", 2, [{ op: "standing", n: 1 }, res({ F: 1 })], [res({ sanity: -1 })], [res({ health: -1 })]), ap("B", "Sell it", null, undefined, 0, [res({ s: 6, taint: 1 })], [], [])),
      stage("The Reckoning", "End it in the ward, at Bethlem or the London Hospital, before the cure becomes the disease.", ["L-SB4", "L-WC2"], 3, 6, ap("A", "Burn the right charts", "INT", "medicine", 3, [res({ xp: 2 })], [res({ sanity: -2 })], [res({ sanity: -3, health: -1 })]), ap("B", "Speak the patients out of it", "WIL", "mesmerism", 3, [res({ xp: 1, T: 1 })], [res({ sanity: -2 })], [res({ sanity: -3 })]), { F: 2 }),
    ],
  },
  {
    id: "H4",
    kind: "heart",
    name: "The Round Room",
    epithet: "Panizzi's great iron dome is not yet finished, yet someone is already signing out books that have never been printed.",
    antagonist: "gentleman",
    calamity: "Every catalogue slip in Bloomsbury turns to wet ash. Terror rises, and an Institution worsens.",
    stages: [
      stage(
        "The Spark",
        "The Reading Room clerk swears seat G-14 has been occupied every dusk for a week. The iron dome is still under scaffolding, and the slip is signed in your handwriting.",
        ["L-TC4"],
        2,
        2,
        ap("A", "Check the readers' ledger", "INT", "investigation", 0, [res({ T: 1, A: 1 })], [res({ T: 1 })], [res({ sanity: -1 })]),
        ap("B", "Climb the scaffolding under the dome", "PER", "stealth", 0, [res({ F: 1, A: 1 })], [res({ F: 1, health: -1 })], [res({ health: -1, sanity: -1 })]),
      ),
      {
        title: "The Deepening",
        prose: "Two shelves answer the dome: the sealed folio cabinet in Mayfair, and the whispering gallery beneath St Paul's.",
        sites: [],
        hours: 2,
        vp: 3,
        approaches: [],
        parts: [
          {
            id: "folio",
            label: "The Sealed Folio",
            prose: "A private collector lent three unbound leaves to the Museum and forgot how to speak English the next morning.",
            sites: ["L-MBH", "L-MB2"],
            hours: 2,
            approaches: [
              ap("A", "Collate the unbound leaves", "LOR", "ancient", 0, [res({ A: 2 })], [res({ A: 1, sanity: -1 })], [res({ sanity: -2 })]),
              ap("B", "Question the club's librarian", "CHA", "etiquette", 0, [res({ T: 1, A: 1 })], [res({ s: -1, T: 1 })], [res({ sanity: -1 })]),
            ],
          },
          {
            id: "gallery",
            label: "The Whispering Gallery",
            prose: "Stand on the north stone of St Paul's and you can hear pages turning two miles away in Bloomsbury.",
            sites: ["L-TC2"],
            hours: 2,
            spend: { R: 1 },
            approaches: [
              ap("A", "Listen against the stone", "WIL", "occult", 0, [res({ A: 1, C: 1 })], [res({ C: 1, sanity: -1 })], [res({ sanity: -2 })]),
              ap("B", "Trace the acoustic echo", "INT", "investigation", 0, [res({ C: 2 })], [res({ C: 1 })], [res({ sanity: -1 })]),
            ],
          },
        ],
      },
      stage(
        "The Turning",
        "Burn the master index before the dome closes over it, or copy the one chapter that names your own future.",
        ["L-TC4", "L-TCH"],
        2,
        4,
        ap("A", "Burn the false catalogue", "WIL", "occult", 2, [res({ sanity: 2, A: 1 })], [res({ sanity: -1 })], [res({ sanity: -2 })]),
        ap("B", "Copy the forbidden leaf", "LOR", "ancient", 2, [{ op: "relic" }, res({ taint: 1 })], [res({ A: 1, taint: 1 })], [res({ sanity: -2, taint: 1 })]),
      ),
      stage(
        "The Reckoning",
        "At midnight the iron ribs of the Round Room ring like a bell. Close the book before the city becomes its index.",
        ["L-TC4"],
        3,
        6,
        ap("A", "Seal the catalogue in chalk and iron", "WIL", "occult", 3, [res({ xp: 2 })], [res({ sanity: -2, xp: 1 })], [res({ sanity: -3 })]),
        ap("B", "Refute the ledger line by line", "INT", "investigation", 3, [res({ xp: 2, T: 1 })], [res({ sanity: -2 })], [res({ sanity: -3 })]),
        { A: 2, T: 1 },
      ),
    ],
  },
  {
    id: "G4",
    kind: "global",
    name: "The Acquisition",
    epithet: "Forty-one clay tablets from Nineveh reached Bloomsbury. The forty-second was never entered in the manifest, yet it has arrived.",
    antagonist: "hierophant",
    calamity: "Every customs warehouse on the Thames smells of baked river-mud. Terror rises, and a Port worsens.",
    stages: [
      stage(
        "The Spark",
        "A cedar crate marked 'Assyrian Reliefs — Fragile' was unloaded at West India Docks without a bill of lading. Two stevedores have not slept since lifting it.",
        ["L-DL1", "L-TC4"],
        2,
        2,
        ap("A", "Inspect the crate and packing straw", "PER", "forensics", 0, [res({ F: 1, C: 1 })], [res({ F: 1 })], [res({ health: -1 })]),
        ap("B", "Interview the sleepless stevedores", "CHA", "streetwise", 0, [res({ T: 2 })], [res({ T: 1, s: -1 })], [res({ sanity: -1 })]),
      ),
      {
        title: "The Deepening",
        prose: "The crate's route runs backward through two ports of silence: the dig trenches at Nineveh and the Pera customs quay in Constantinople.",
        sites: [],
        hours: 2,
        vp: 3,
        approaches: [],
        parts: [
          {
            id: "nineveh",
            label: "Nineveh",
            prose: "The trench where the forty-second tablet lay is still warm after sunset, though the Tigris wind is cold.",
            sites: ["A1"],
            hours: 2,
            approaches: [
              ap("A", "Take a rubbing of the empty niche", "LOR", "ancient", 0, [res({ A: 2 })], [res({ A: 1, sanity: -1 })], [res({ sanity: -2 })]),
              ap("B", "Pay the foreman for the omitted log", "CHA", "etiquette", 0, [res({ T: 1, C: 1 })], [res({ C: 1, s: -2 })], [res({ health: -1 })]),
            ],
          },
          {
            id: "pera",
            label: "Constantinople",
            prose: "At Pera Docks a quarantine clerk stamped the manifest twice—once in red ink, and once in wax that will not harden.",
            sites: ["E10"],
            hours: 2,
            approaches: [
              ap("A", "Trace the tramp steamer's berth", "INT", "navigation", 0, [res({ C: 2 })], [res({ C: 1 })], [res({ sanity: -1 })]),
              ap("B", "Bribe the harbour watch", "CHA", "deception", 0, [res({ T: 1, F: 1 })], [res({ T: 1, s: -1 })], [res({ sanity: -1 })]),
            ],
          },
        ],
      },
      stage(
        "The Turning",
        "Return the forty-second tablet to the dark beneath Giza, or lock it in the Museum's basement where the Crown can read it.",
        ["F1", "L-TC4"],
        2,
        4,
        ap("A", "Surrender it to the desert vaults", "WIL", "occult", 2, [{ op: "standing", n: 1 }, res({ sanity: 2 })], [res({ sanity: -1 })], [res({ sanity: -2 })]),
        ap("B", "Keep the translation for London", "LOR", "ancient", 2, [{ op: "relic" }, res({ taint: 1, A: 1 })], [res({ taint: 1 })], [res({ sanity: -2, taint: 1 })]),
      ),
      stage(
        "The Reckoning",
        "The clay is beginning to speak in two languages at once. Break its cadence before every shipping lane remembers Nineveh.",
        ["L-TC4", "A1"],
        3,
        6,
        ap("A", "Shatter the counter-seal", "WIL", "occult", 3, [res({ xp: 2, A: 1 })], [res({ sanity: -2, xp: 1 })], [res({ sanity: -3 })]),
        ap("B", "Drown the inscription in counter-charts", "INT", "navigation", 3, [res({ xp: 2, C: 1 })], [res({ sanity: -2 })], [res({ sanity: -3 })]),
        { A: 2, C: 1 },
      ),
    ],
  },
];

function graft(impId: string, stageIndex: number, id: string, label: string, stat: "STR" | "PER" | "CHA" | "INT" | "WIL" | "LOR", skill: "survival" | "ancient" | "investigation", partId?: string) {
  const stage = IMPERATIVES.find((i) => i.id === impId)?.stages[stageIndex];
  const list = partId ? stage?.parts?.find((p) => p.id === partId)?.approaches : stage?.approaches;
  const base = list?.[0];
  if (!stage || !list || !base || list.some((a) => a.label === label || (a.test?.stat === stat && a.test?.skill === skill))) return;
  list.push(ap(id, label, stat, skill, base.test?.diff ?? 0, [...base.full], [...base.complicated], [...base.failure], base.cost));
}

graft("H1", 0, "C", "Wade out at low tide", "STR", "survival");
graft("H2", 3, "C", "Read the old tongue", "LOR", "ancient");
graft("H3", 1, "C", "Force the old door", "STR", "survival", "paul");
graft("H3", 1, "C", "Force the old door", "STR", "survival", "bank");
graft("G1", 1, "C", "Old star tables", "LOR", "ancient", "giza");
graft("G1", 1, "C", "Old star tables", "LOR", "ancient", "cape");
graft("G2", 1, "C", "Dig out of the ice", "STR", "survival", "edin");
graft("G2", 1, "C", "Dig out of the ice", "STR", "survival", "whitby");
graft("G3", 0, "C", "Read the bones", "PER", "investigation");
graft("H4", 0, "C", "Translate the marginalia", "LOR", "ancient");
graft("G4", 0, "C", "Read the shipping marks", "INT", "investigation");

export const PRESSURES: PressureDef[] = [
  { id: "P1", name: "Riot at the Brink", text: "The district is one hour from tearing. Spend that hour there and the Terror steps back.", deadline: 3, reward: "3 Deeds. The mood lifts. Terror steps back.", ignored: "The mood collapses. +1 Terror." },
  { id: "P3", name: "A Rare Opportunity", text: "A relic can be bought off a gangplank before the tide. Pay 4s.", deadline: 2, reward: "A relic and 2 Deeds.", ignored: "It sails. No other penalty." },
  { id: "P6", name: "The Ground Gives Way", text: "Ward or cleanse this site before the street forgets it.", deadline: 3, reward: "3 Deeds.", ignored: "The site worsens twice." },
  { id: "P8", name: "A Strange Phenomenon", text: "Investigate here. A full success and 1 Arcane evidence will do.", deadline: 3, reward: "3 Deeds and a Seal on a doom you choose in the log.", ignored: "Two sites in the area worsen." },
  { id: "P12", name: "The Fog Hunts Tonight", text: "A Fog-Wraith has been set on this site. Banish it.", deadline: 2, reward: "4 Deeds and a pouch of Chalk & Salt.", ignored: "+1 Terror, and the wraith remains." },
  { id: "P2", name: "Someone You Care About", text: "Your companion is somewhere they should not be. Strength or stealth, challenging.", deadline: 2, reward: "3 Deeds. Bond rises if they are yours.", ignored: "The companion is lost. Bond 2+ feeds the Terror." },
  { id: "P13", name: "The Run on Threadneedle", text: "Rumours of empty vaults rattle the City; answer before panic feeds the Terror.", deadline: 3, reward: "3 Deeds.", ignored: "+1 Terror." },
  { id: "P14", name: "The Black-Water Fever", text: "Dockers are coughing river-silt in Limehouse; contain it before the ward falls ill.", deadline: 3, reward: "3 Deeds.", ignored: "The site worsens one step." },
  { id: "P15", name: "The Missing Curate", text: "St Paul's vestry is locked from within; find him before the congregation scatters.", deadline: 2, reward: "3 Deeds.", ignored: "The site worsens one step." },
  { id: "P16", name: "The Gas-Main Leak", text: "Whitechapel's street-lamps burn green after dusk; shut the line before the dark takes the lane.", deadline: 2, reward: "Terror −1 (never below 0).", ignored: "The site worsens one step." },
  { id: "P17", name: "The Silent Barges", text: "Three coal-barges drifted in without crews; search them before the river-police seal the quay.", deadline: 2, reward: "2 Deeds.", ignored: "+1 Terror." },
];

export const COMMISSIONS: CommissionDef[] = [
  { id: "C1", name: "Observations of the Southern Sky", patron: "The Royal Society", text: "Land at Cape Town. Spend 2 Chart and 1 Arcane.", deliver: ["L-DL4"], vp: 7, perk: "Fellow of the Society: +1 income." },
  { id: "C3", name: "Find Them", patron: "Lady Franklin", text: "Land on King William Island. Spend 1 Chart.", deliver: ["L-DL1"], vp: 9, perk: "Polar expeditions cost 1 fewer Hour." },
  { id: "C4", name: "Unofficial Assistance", patron: "Scotland Yard", text: "Banish 2 horrors in London.", deliver: ["L-TC2", "L-TC1"], vp: 6, perk: "+1 on tests against human horrors." },
  { id: "C6", name: "Reconsecration", patron: "The Ecclesiastical Commission", text: "Great-Cleanse a Sacred site. Spend 1 Arcane.", deliver: ["L-TC2"], vp: 7, perk: "Sacred rites ask 1 fewer Reagent." },
  { id: "C7", name: "Survey of Risks", patron: "Lloyd's of London", text: "Land at steam ports in 4 different regions.", deliver: ["L-DL1"], vp: 8, perk: "Steamship fares −1s." },
  { id: "C8", name: "Voices of the Dead", patron: "The Lantern Society", text: "Gain Testimony at two different Necropolis sites.", deliver: ["L-SB2"], vp: 6, perk: "Necropolis visits yield +1 Testimony when you investigate." },
  { id: "C9", name: "Charts of the Unknown", patron: "The Admiralty", text: "Spend 3 Chart gathered from at least two regions.", deliver: ["L-MB2"], vp: 7, perk: "+1 Navigation." },
  { id: "C12", name: "Whispers of Two Cities", patron: "A salon that does not give its name", text: "Gain Testimony at Society sites in two different cities.", deliver: ["L-MB1"], vp: 6, perk: "+1 Standing in Mayfair, and +1 on Society tests." },
  { id: "C13", name: "The Greenwich Meridian Slip", patron: "Royal Observatory, Greenwich", text: "Bring Chart Evidence from two seas to prove the Observatory clocks have not lied.", deliver: ["L-DL4"], vp: 4, perk: "" },
  { id: "C14", name: "The Surgeon's Ledger", patron: "The London Hospital", text: "Deliver Forensic Evidence from a Blighted or worse site before the hospital closes the ward.", deliver: ["L-WC2"], vp: 4, perk: "" },
  { id: "C15", name: "The Private Auction", patron: "The Belgravia Salon", text: "Bring an Arcane find to Belgravia before a rival collector claims the lot.", deliver: ["L-MB1"], vp: 4, perk: "" },
  { id: "C16", name: "Clear the Mudflats", patron: "West India Docks", text: "Banish a horror along the Docks & Limehouse waterfront and report back to the quay.", deliver: ["L-DL1"], vp: 4, perk: "" },
  { id: "C17", name: "The Borough Playbill", patron: "Borough Music Hall", text: "Gather Testimony at two Society sites before the morning edition goes to press.", deliver: ["L-SB2"], vp: 4, perk: "" },
  { id: "C18", name: "The Lamplighter's Missing Round", patron: "The Parish Vestry of Whitechapel", text: "Three lamps on Commercial Street went dark on the same night, and the lamplighter has not come home. Ward Christ Church, Spitalfields and bring word to the vestry.", deliver: ["L-WC3"], vp: 4, perk: "" },
  { id: "C19", name: "The Anatomy School's Quiet Purchase", patron: "A surgeon who signs no name", text: "A private anatomy school will pay for 2 Forensic Evidence, and asks no questions about where it was found. Deliver it to The London Hospital.", deliver: ["L-WC2"], vp: 4, perk: "" },
  { id: "C20", name: "The Admiralty's Sealed Packet", patron: "The Admiralty", text: "A sealed packet must reach West India Docks before the packet boat sails. Take up this Commission at a Telegraph office, and carry it there yourself.", deliver: ["L-DL1"], vp: 4, perk: "" },
  { id: "C21", name: "The Salon Wager", patron: "The Belgravia Salon", text: "A wager is laid in Belgravia: that you can stand before a horror and see it banished. Banish a horror in Mayfair & Belgravia, then collect at the Salon.", deliver: ["L-MB1"], vp: 4, perk: "" },
  { id: "C22", name: "The Crossing-Sweeper's Shilling Fund", patron: "The crossing-sweepers of the City", text: "The children who sweep the City crossings are owed 3s by a gentleman who will not pay. Bring 2 Testimony and 3s to St Paul's Cathedral.", deliver: ["L-TC2"], vp: 4, perk: "" },
];

export const IMP_BY_ID = Object.fromEntries(IMPERATIVES.map((i) => [i.id, i]));
export const CARD_BY_ID = Object.fromEntries(ENCOUNTERS.map((c) => [c.id, c]));

const PLACED: Record<string, { site: string; elsewhere: string }> = {
  wc1: { site: "L-WC1", elsewhere: "A child who will not blink is spoken of in the Rookery. You are not in that doorway." },
  wc2: { site: "L-WC1", elsewhere: "A mudlark's button is being offered in the Rookery. You are not the one being offered it." },
  wc4: { site: "L-WC1", elsewhere: "A doss-house door in the Rookery is standing open. You are not in that doorway." },
  wc5: { site: "L-WC1", elsewhere: "A girl in the Rookery is selling a name. You are not the one she is speaking to." },
  wc3: { site: "L-WC2", elsewhere: "The London Hospital has a body with a black star. You are not in the dead-house." },
  mb1: { site: "L-MB2", elsewhere: "The Carlton has an invitation with no host. You are not in the club." },
  mb2: { site: "L-MB1", elsewhere: "You are not in the salon. Word still reaches you: every fan in that room turned, though the wrists did not." },
  mb3: { site: "L-MB3", elsewhere: "A Harley Street man sends word of a cure and a silence. You are not in his consulting room." },
  dl1: { site: "L-DL1", elsewhere: "The harbour master's manifest is quoted at you second-hand. The hold is still listed as choir. You are not on his dock." },
  dl2: { site: "L-DL2", elsewhere: "Smoke from the Limehouse den finds you in the street. It writes a childhood word. You are not inside the pipe-room." },
  dl3: { site: "L-DL3", elsewhere: "The river sends word of a shoe that is yours. You are not on the foreshore, and both of yours are still on your feet." },
  tc1: { site: "L-TC1", elsewhere: "A clerk at the Bank adds a column to your accounts. The desk is in Threadneedle Street, not here." },
  tc2: { site: "L-TC2", elsewhere: "St Paul's repeats your question in a voice one day older. You hear it from the street, not under the dome." },
  tc3: { site: "L-TC1", elsewhere: "The Bank has begun paperwork on collateral you did not offer. You are not at the counter." },
  sb1: { site: "L-SB2", elsewhere: "The music hall has a wet script with your name. The pages are brought to you. You are not on that stage." },
  sb2: { site: "L-SB4", elsewhere: "A patient in Bethlem has written your initials. The note is copied out to you. You are not in the ward." },
  sb3: { site: "L-SB3", elsewhere: "Cross Bones offers a trade of names. The offer is carried to you. You are not among the outcast dead." },
  eu1: { site: "E3", elsewhere: "The Paris catacombs have moved a row. You are not under that city." },
  eu2: { site: "E5", elsewhere: "The Villa Diodati is still writing. You are not on that lake." },
  eu3: { site: "E10", elsewhere: "A ferryman at Pera is asking a second coin. You are not at his boat." },
  as1: { site: "A1", elsewhere: "Footprints above Nineveh are spoken of. You are not on that trench." },
  as2: { site: "A4", elsewhere: "Calcutta's survey has an error it will not own. You are not in the office." },
  as3: { site: "A6", elsewhere: "A Canton ledger is heavier than the chests. You are not on that wharf." },
  af1: { site: "F1", elsewhere: "A shaft at Giza is aimed at nothing you chart. You are not on the plateau." },
  af2: { site: "F5", elsewhere: "The Cape plate has a hole in it. You are not at that observatory." },
  na1: { site: "N1", elsewhere: "The Old Brewery has a soul who does not blink. You are not on that stair." },
  na2: { site: "N2", elsewhere: "A witch-bottle at Gallows Hill is still working. You are not on that hill." },
  na3: { site: "N3", elsewhere: "Yellow jack wagons are moving in New Orleans. You are not among the tombs." },
  sa1: { site: "S4", elsewhere: "A ship off the Horn hails someone by name. You are not on that water." },
  sa2: { site: "S1", elsewhere: "Rio's water is showing the wrong trees. You are not in that channel." },
  oc1: { site: "O1", elsewhere: "At the Rocks someone forbidden to speak has learned to listen. You are not in that lane." },
  oc2: { site: "O3", elsewhere: "The basalt crowns at Nan Madol have shifted. You are not among them." },
  po1: { site: "P1", elsewhere: "A cairn on King William Island has a margin that disagrees. You are not there." },
  po2: { site: "P2", elsewhere: "The Ross Ice Barrier breathed. You are not on the ice." },
  dl4: { site: "L-DL1", elsewhere: "A hook on the north quay is spoken of. You are not on those stairs." },
  dl5: { site: "L-DL3", elsewhere: "A lighterman has gone down on the river stairs. You are not there." },
  dl6: { site: "L-DL3", elsewhere: "A woman on the jetty will not give a name. You are not on the foreshore." },
  dls1: { site: "L-DL1", elsewhere: "A crate has gone over on a barge at West India Docks. You are not on that deck." },
  dls2: { site: "L-DL4", elsewhere: "A lamp is burning on the water off Greenwich. You are not at the Observatory." },
  dls3: { site: "L-DL1", elsewhere: "A clerk at West India Docks holds two cargo lists. You are not at that quay." },
  dls4: { site: "L-DL2", elsewhere: "A song comes over the water from a fo'c'sle in Limehouse. You are not on that quay." },
  dls5: { site: "L-DL1", elsewhere: "Customs men have stopped a cart on the quay. You are not the one they are looking at." },
  dls6: { site: "L-DL3", elsewhere: "Under the pier a man is lying as if the tide had set him there. You are not on the foreshore." },
  xn1: { site: "L-DL1", elsewhere: "A sea-chest lies wedged beneath a coal-barge. You are not at West India Docks." },
  xn2: { site: "L-WC1", elsewhere: "Something with too many elbows tests a chandler's shutters in the Rookery. You are not there." },
  xn3: { site: "L-WC2", elsewhere: "A parish fever-cart sits abandoned by the London Hospital. You are not in that lane." },
  xn4: { site: "L-SB2", elsewhere: "A gentleman at the Borough Music Hall cups a vial in his glove. You are not in that hall." },
  xn5: { site: "L-WC1", elsewhere: "Three doors in the Rookery bear fresh red chalk. You are not in that alley." },
  xn6: { site: "L-MB1", elsewhere: "A black brougham idles outside the Belgravia Salon. You are not at that carriage." },
};

for (const card of ENCOUNTERS) {
  const place = PLACED[card.id];
  if (!place) continue;
  card.site = place.site;
  card.elsewhere = place.elsewhere;
}
export const PRESSURE_BY_ID = Object.fromEntries(PRESSURES.map((p) => [p.id, p]));
export const COMMISSION_BY_ID = Object.fromEntries(COMMISSIONS.map((c) => [c.id, c]));
