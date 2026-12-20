export type Outcome = "full" | "complicated" | "failure";

const LINES: Record<string, Record<Outcome, string>> = {
  wc1: {
    full: "She blinks at last, and tells you a name that is not a child's.",
    complicated: "The stare breaks. She leaves you a truth and a little of your nerve.",
    failure: "She does not blink. The lane takes two steps of your mind with it.",
  },
  wc2: {
    full: "The button is a map, if you are willing to owe a mudlark.",
    complicated: "You hear the story. The penny is only the first thing it costs.",
    failure: "The coat that has not been made yet still knows your size.",
  },
  wc4: {
    full: "You count the beds. One of them has your name, and the landlord pretends it does not.",
    complicated: "The room is empty. The story you leave with is only half the beds.",
    failure: "The door shuts on you. The Rookery keeps the room, and a little of your nerve.",
  },
  wc5: {
    full: "The name is worth the sixpence. You will wish, later, that you had not known it.",
    complicated: "She tells you half a name and pockets the coin as if it were the whole.",
    failure: "She will not sell. The lane hears you ask, and that is its own price.",
  },
  wc3: {
    full: "The work is done. The star is evidence, not a sermon.",
    complicated: "You learn the shape of it, and lose a little sleep.",
    failure: "You turn away. The court keeps the body, and the street worsens.",
  },
  mb1: {
    full: "The empty house seats you anyway. A commission finds your pocket.",
    complicated: "You are received, barely. A name is all they spare.",
    failure: "The crest looks back. You are not on the list. You never were.",
  },
  mb2: {
    full: "You smile, and the room decides you meant to. Standing follows.",
    complicated: "The quadrille ends. Your nerve does not.",
    failure: "The fans turn. Mayfair will remember the flinch.",
  },
  mb3: {
    full: "The cure takes. You understand the price well enough to use it.",
    complicated: "Health returns with a stain on the ledger of your blood.",
    failure: "He keeps the silence. You keep the bill, and the shaking.",
  },
  dl1: {
    full: "The tide tables confess. The choir was never cargo.",
    complicated: "You leave with one chart and the sense of being listed.",
    failure: "The manifest wins. The dock grows a little less honest.",
  },
  dl2: {
    full: "The bowl breaks. The word stays only as evidence.",
    complicated: "You learn who paid. It costs a breath and a bruise.",
    failure: "The smoke finishes your name. You are poorer in body and mind.",
  },
  dl3: {
    full: "You work the mud. It pays in a chart and a reagent. The shoe can wait.",
    complicated: "You work the mud. The tide allows a reagent, and takes a little blood.",
    failure: "You work the mud. The foreshore takes two measures of blood and gives nothing back.",
  },
  tc1: {
    full: "The false column tears out clean. The Bank pays you to forget it.",
    complicated: "You see the life you did not live. That is evidence enough.",
    failure: "The ledger closes on your purse. Three shillings do not come back.",
  },
  tc2: {
    full: "The older voice answers in a language the gallery was not built to hold.",
    complicated: "You hear enough. The dome keeps a tithe of sanity.",
    failure: "Your question returns wearing your face. You look away too late.",
  },
  tc3: {
    full: "You refuse in writing. The paperwork stops. The City stands you a little higher for the nerve.",
    complicated: "The written refusal is filed. It costs a measure of sanity to see your name on it.",
    failure: "The written refusal is rejected. Four shillings leave with the clerk.",
  },
  sb1: {
    full: "You play the part. The hall pays, and a confession comes with the coin.",
    complicated: "The ink is still wet. You leave with a name and not the fee.",
    failure: "The script finishes you. The audience is kind, which is worse.",
  },
  sb2: {
    full: "He grows quiet. The initials on the wall are evidence now, not a threat.",
    complicated: "You write it down. Both of you shake.",
    failure: "He says your name in your own cadence. The ward keeps the echo.",
  },
  sb3: {
    full: "The trade is fair. The dead are satisfied, which is never comfortable.",
    complicated: "You read more than you meant to. One of you is lighter.",
    failure: "You give nothing. The graveyard charges the street instead.",
  },
  eu1: {
    full: "The moved row is a sentence. You can read it without staying.",
    complicated: "The pattern costs an hour and a steady hand.",
    failure: "The bones rearrange around the door you meant to use.",
  },
  eu2: {
    full: "The unpublished chapter is still warm. A commission hides in the margin.",
    complicated: "The housekeeper talks. The summer does not end.",
    failure: "You are written in. The ink does not ask permission.",
  },
  eu3: {
    full: "One coin. You arrive with what you came for, and your nerve.",
    complicated: "The second coin is paid in blood. The far bank is real.",
    failure: "He takes the passage fee from whatever you can least spare.",
  },
  as1: {
    full: "The prints lead to a thing worth carrying, and a chart of the way back.",
    complicated: "You follow far enough. The mountain keeps two measures of health.",
    failure: "Above the snowline, something follows closer than the footprints.",
  },
  as2: {
    full: "You check the figures. The sums are perfect. The sky is the error, and you have it on paper.",
    complicated: "You check the figures. He is right, and that is a chart, not a comfort.",
    failure: "You check the figures and contradict a man who has already checked. Your standing here suffers.",
  },
  as3: {
    full: "The heavier chests have a route. Limehouse is at the end of it.",
    complicated: "A clerk remembers just enough to be useful.",
    failure: "The bribe is taken and the ledger is not. Your purse notices.",
  },
  af1: {
    full: "The angle is exact. The star it aims at is not on your chart, and now it is.",
    complicated: "The shaft is measured. The climb is not free.",
    failure: "The graffiti answers. A clock somewhere is less patient.",
  },
  af2: {
    full: "The hole has grown. You have the plates to prove the month.",
    complicated: "One sighting. Enough to be frightened with precision.",
    failure: "You look up. The absence looks back, and a clock stirs.",
  },
  na1: {
    full: "A family tells you which soul does not blink. They trust you for it.",
    complicated: "The cellar answers. You leave with a limp and a testimony.",
    failure: "The brewery does not like questions. It charges coin and blood.",
  },
  na2: {
    full: "The bottle is still working. You take the work with you.",
    complicated: "You learn the curse and leave the glass in the ground.",
    failure: "It was buried for a reason. Your blood understands first.",
  },
  na3: {
    full: "The fever has a route. Your notes are worth more than the Board of Health admits.",
    complicated: "You tend them. The sickness notices the physician.",
    failure: "The wagons are not empty. Three measures of health go with them.",
  },
  sa1: {
    full: "The captain hails you by a name you will earn later. The log is in your hands.",
    complicated: "You answer. The Horn keeps two nights of sleep as a toll.",
    failure: "You cannot outrun a ship that has been rounding forever.",
  },
  sa2: {
    full: "The wrong reflections part. You take reagents and a bearing.",
    complicated: "You wait the current out. It still tastes of river-water and iron.",
    failure: "The trees that are not there scratch the hull, and you.",
  },
  oc1: {
    full: "Silence has a grammar. One of them will speak to you again.",
    complicated: "You listen. The punishment books are kinder than the quiet.",
    failure: "They were forbidden to speak. You were not forbidden to hear.",
  },
  oc2: {
    full: "The stones have a date. You leave before they decide you are part of it.",
    complicated: "The alignment is true. Your mind pays the surveyor's fee.",
    failure: "The tide comes early. The crowns keep a piece of the hour.",
  },
  po1: {
    full: "The margin disagrees in a hand you can name. The cairn gives up a relic.",
    complicated: "You read enough before the cold takes a finger's worth of health.",
    failure: "The form says All well. Your body does not co-sign.",
  },
  po2: {
    full: "It breathes, and you chart the breath. That is a kind of victory.",
    complicated: "You listen too long. The barrier knows your pulse now.",
    failure: "Ross was right to leave. The wall is not a wall.",
  },
  st1: {
    full: "You thank them properly. They will remember, and so will a friend of theirs.",
    complicated: "You thank them. The door is held. The remembering has a price in coin.",
    failure: "You thank them. The kindness hooks into your nerve anyway.",
  },
  st2: {
    full: "They choose your name and then think better of it.",
    complicated: "The purse stays. A knuckle does not.",
    failure: "They decide on both. You leave lighter, and marked.",
  },
  st3: {
    full: "The cuff is a street you know, drawn by a hand you do not.",
    complicated: "You copy the useful half.",
    failure: "The street the cuff shows is this one, a minute from now.",
  },
  st4: {
    full: "The lamp stays behind you. The loop is a closed door.",
    complicated: "You break it. The street is worse where you tore it.",
    failure: "The third time the lamp is almost out. A clock approves.",
  },
  dl4: {
    full: "The shot goes into the air, and the hook lets go; a folded chart falls as they take the stairs, and heads have turned along the quay, and the river police will have heard, but the dock has seen that you stood.",
    complicated: "They give ground, and a torn chart is left in the wet, but one of them is quick, and the hook takes a piece of you as they go; the shot has been heard.",
    failure: "The shot is late, or too close. The hook does its work, and you are left on the stones with every face on the quay turned your way.",
  },
  dl5: {
    full: "You sit with him until the breathing eases, and he gives you a name, and you see on his wrist what the river left, which is not a fever the Board of Health would know.",
    complicated: "He lives, and he talks enough, but the sound in his chest stays with you after you leave the stairs.",
    failure: "You cannot clear what is in him. He looks past you at the river, as if it had called his name first.",
  },
  dl6: {
    full: "She almost smiles. When she has said enough she points once at the stain, and her own name is not in it.",
    complicated: "She will not give the name, but enough of the stain stays with you to start, and a quiet you did not have when you came.",
    failure: "She looks at you as if you had asked her to open a door she had already shut for good reason. The stain is gone when you look down.",
  },
  dls1: {
    full: "You set the crate back, and the men on the next quay have seen you do it.",
    complicated: "You get it clear, and there is a chart chalked on the inner face, but the corner of the crate takes you on the way up.",
    failure: "The crate wins. You are left with a bruised shoulder and the hatch still open.",
  },
  dls2: {
    full: "You watch until the light shows what it was set there to show: a slip of paper on the black water, naming a berth the harbour office does not have.",
    complicated: "You watch, and the lamp goes out as a lamp does. The water is only water. Nothing gained.",
    failure: "You look too late, or too long, and there is no lamp, and never was. Nothing gained.",
  },
  dls3: {
    full: "You put the two papers together at the lamp, and the difference is a course, written as a weight, to a reach that is not on the ordinary charts.",
    complicated: "You catch the mismatch, or what would be a fraud if anyone had gained by it. The clerk is already gone, and you have only one of the lists.",
    failure: "The figures crawl while you add them, and you lose the thread. Nothing gained.",
  },
  dls4: {
    full: "You catch the verse they did not mean a stranger to have, and someone flips you a shilling as if you had always been in the crew.",
    complicated: "The song gives you what you need, but no one offers you a shilling for it.",
    failure: "You leave with a line of it anyway, and it will not sit quietly in the mind.",
  },
  dls5: {
    full: "The shot goes up, not at them, and they take to their heels. Heads turn along the quay, and the river police will have the sound of it, but the dock has seen whose side you were not on.",
    complicated: "They run, and a chart spills from the cart, but a stone comes back at you as they go; the shot has been heard.",
    failure: "The shot is too close, or too late, and one of them is faster than a customs man ought to be. You are left on the stones, and every face on the quay has turned.",
  },
  dls6: {
    full: "You turn him over and take what the water left on his clothes. It is evidence. The pier is no worse than it was.",
    complicated: "You get the print, and the smell of the water stays with you, and the boards under the pier feel less sure than when you came.",
    failure: "You kneel, and the wet reaches your cuff as if it had been waiting. When you stand, the pier is not as you left it. Nothing else is gained.",
  },
};

const B: Record<string, Record<Outcome, string>> = {
  wc1: {
    full: "You ask the lane whose child she is. Two testimonies, and the street stands you for the courtesy.",
    complicated: "You ask the lane. One testimony. The child still does not blink.",
    failure: "You ask the lane. It answers with a blow and a lost shilling.",
  },
  wc2: {
    full: "You read the button's mark. It is forensic, not a story.",
    complicated: "You read the mark. What you get is testimony, not the map.",
    failure: "You read the mark. The coat that has not been made yet still knows your size.",
  },
  wc4: {
    full: "You shut the door and ask the landlord. He gives you a name, and the street stands you for the nerve.",
    complicated: "You shut the door. The landlord gives you a story and keeps the rest.",
    failure: "You shut the door. The landlord's answer is a shove.",
  },
  wc5: {
    full: "You walk on. The name does not follow, and that is its own kind of luck.",
    complicated: "You walk on. The lane takes a little sanity for the refusal.",
    failure: "You walk on. She calls the name after you anyway, and it sticks.",
  },
  wc3: {
    full: "You cover it and pray. The prayer steadies you. The body is no longer yours to see.",
    complicated: "You cover it and pray. The prayer does not hold. A little sleep goes with it.",
    failure: "You cover it and pray. The prayer is heard by the wrong listener. Terror rises.",
  },
  mb1: {
    full: "You have the crest looked up. Arcane and testimony, and you never enter the empty house.",
    complicated: "You have the crest looked up. A name is all the record spares.",
    failure: "You have the crest looked up. The enquiry itself is infamous.",
  },
  mb2: {
    full: "You leave before the quadrille. The room does not get a flinch. Experience is the whole of the prize.",
    complicated: "You leave before the quadrille. A shilling is the toll on the stair.",
    failure: "You leave before the quadrille. The fans still turn. Two measures of sanity go with the music.",
  },
  mb3: {
    full: "You ask what the silence is hiding. He tells you. Arcane evidence, and a testimony he will deny.",
    complicated: "You ask what the silence is hiding. One testimony. The rest stays in the consulting room.",
    failure: "You ask what the silence is hiding. The bill is two shillings, and the silence stays shut.",
  },
  dl1: {
    full: "You bribe the clerk. A chart and a testimony, and the choir stays off the manifest.",
    complicated: "You bribe the clerk. The chart costs two shillings more than the bribe you planned.",
    failure: "You bribe the clerk. He takes two shillings and the manifest wins.",
  },
  dl2: {
    full: "You ask who paid for the opium. Two testimonies. The bowl can smoke without you.",
    complicated: "You ask who paid. One testimony, and a bruise for the question.",
    failure: "You ask who paid. The den answers with two measures of blood.",
  },
  dl3: {
    full: "You call it a trick of the fog and go. The fog, insulted, lets the trick stand.",
    complicated: "You call it a trick and go. The fog takes a little nerve for the insult.",
    failure: "You call it a trick and turn your back. The foreshore worsens behind you, and it is still smiling.",
  },
  tc1: {
    full: "You charm the ledger shut. Three shillings find you for the courtesy.",
    complicated: "You charm the ledger shut. One shilling, and a stain on the charm.",
    failure: "You try to charm the ledger shut. It will not be charmed. The City marks you for the attempt.",
  },
  tc2: {
    full: "You treat the whisper as architecture. The gallery gives you a chart of the sound, and one arcane measure.",
    complicated: "Measured as stone, the gallery still keeps a little arcane dust. Nothing older answers.",
    failure: "You treat it as architecture. The dome refuses the measurement and takes a tithe of sanity.",
  },
  tc3: {
    full: "You offer coin instead of a signature. What you buy is a testimony, not your soul.",
    complicated: "You offer coin. It is accepted, and something else is initialled. You are richer by four shillings, and stained.",
    failure: "You offer coin. It is beneath them. The stain remains. The purse does not grow.",
  },
  sb1: {
    full: "You pocket the pages. Arcane and testimony, and the hall never sees you act.",
    complicated: "You pocket the pages. One testimony. The fee stays on the stage.",
    failure: "You pocket the pages. The hall sees the theft. Infamy, not applause.",
  },
  sb2: {
    full: "You write down every word. Two arcane measures, and experience the ward did not mean to give.",
    complicated: "You write it down. One arcane measure. Both of you shake.",
    failure: "You write it down. The hand that shakes like yours takes two measures of sanity for the copy.",
  },
  sb3: {
    full: "You read the stones and give nothing. Two forensic measures. The dead are not paid.",
    complicated: "You read the stones and give nothing. One forensic measure. The list notices the refusal.",
    failure: "You read the stones and give nothing. The graveyard charges the street instead.",
  },
  eu1: {
    full: "You find another way out. A chart and a forensic note, and you do not stay to read the pattern.",
    complicated: "You find another way out. The chart is enough. The pattern can keep its sentence.",
    failure: "You look for another way out. The bones have already closed it. Two measures of sanity.",
  },
  eu2: {
    full: "You charm the housekeeper. Arcane and testimony, and the unpublished chapter stays on the desk.",
    complicated: "You charm the housekeeper. One testimony. The summer does not end.",
    failure: "You charm the housekeeper. She is not charmed. The house takes a measure of sanity.",
  },
  eu3: {
    full: "You row yourself. A chart and a reagent, and the second coin is never asked.",
    complicated: "You row yourself. The far bank is real. It still costs a measure of blood.",
    failure: "You row yourself. The current takes two measures of blood for the insult.",
  },
  as1: {
    full: "You turn back while you can. The mountain lets you. It still takes a little sanity and an hour.",
    complicated: "You turn back. Nothing follows. Nothing is gained. That is the mercy.",
    failure: "You turn back. Nothing is gained, and nothing is taken. The prints stop at your heels.",
  },
  as2: {
    full: "You trust him. A chart, a testimony, and standing for the courtesy.",
    complicated: "You trust him. One chart. The stars are still wrong.",
    failure: "You trust him. The trust costs a measure of sanity when the sums hold.",
  },
  as3: {
    full: "You bribe the clerk. One forensic fact. The heavier chests have a route.",
    complicated: "You bribe the clerk. He takes the money and remembers nothing useful.",
    failure: "You bribe the clerk. Three shillings leave. The ledger does not.",
  },
  af1: {
    full: "You read the older graffiti. Two arcane measures. The shaft can point where it likes.",
    complicated: "You read the older graffiti. One arcane measure. The star stays off the chart.",
    failure: "You read the older graffiti. It reads you back. One measure of sanity.",
  },
  af2: {
    full: "You take the sighting yourself. Two charts, and the experience of looking at the hole.",
    complicated: "You take the sighting yourself. One chart. Enough to be frightened with precision.",
    failure: "You take the sighting yourself. The absence looks back. Two measures of sanity.",
  },
  na1: {
    full: "You search the cellars. Forensic and testimony. The unblinking soul is not on the stair.",
    complicated: "You search the cellars. One testimony. The limp can wait.",
    failure: "You search the cellars. The brewery charges two measures of blood.",
  },
  na2: {
    full: "You leave it and learn. Two arcane measures. The glass stays in the ground.",
    complicated: "You leave it and learn. One arcane measure. The curse is named, not carried.",
    failure: "You leave it. It was buried for a reason. One measure of sanity follows you up the lane.",
  },
  na3: {
    full: "You follow the carts. Forensic evidence and a reagent. You do not tend the sick.",
    complicated: "You follow the carts. One forensic note. The fever does not notice a shadow.",
    failure: "You follow the carts. They are not empty. Two measures of health go with them.",
  },
  sa1: {
    full: "You outrun her. Two charts. The hail goes unanswered.",
    complicated: "You outrun her. One chart, and a measure of blood the Horn keeps anyway.",
    failure: "You try to outrun a ship that has been rounding forever. Two measures of blood.",
  },
  sa2: {
    full: "You wait it out. Two reagents. The wrong trees stay on the wrong side of the water.",
    complicated: "You wait it out. One reagent. The current still tastes of iron.",
    failure: "You wait it out. The trees that are not there scratch anyway. Two measures of sanity.",
  },
  oc1: {
    full: "You read the punishment books. Testimony and forensic evidence. You do not join the silence.",
    complicated: "You read the punishment books. One testimony. The quiet stays theirs.",
    failure: "You read the punishment books. They were forbidden to speak. You were not forbidden to hear. One measure of sanity.",
  },
  oc2: {
    full: "You withdraw before the tide. One chart. The stones do not get to decide you are part of them.",
    complicated: "You withdraw before the tide. It still costs a little sanity to turn your back on the alignment.",
    failure: "You withdraw too late. Two measures of sanity. The crowns keep the hour.",
  },
  po1: {
    full: "You follow the sledge tracks. Two charts and a reagent. The margin can wait in the cairn.",
    complicated: "You follow the sledge tracks. One chart. The cold takes a finger's worth of health.",
    failure: "You follow the sledge tracks. The ice takes two measures of health.",
  },
  po2: {
    full: "You chart its length and leave. Two charts. You do not listen.",
    complicated: "You chart its length and leave. One chart. The cold still takes a measure of health.",
    failure: "You try to chart it and leave. The wall is not a wall. Health and sanity both pay.",
  },
  st1: {
    full: "You keep walking. The door closes itself. What you gain is experience, not a friend.",
    complicated: "You keep walking. The hook still finds a little sanity.",
    failure: "You keep walking. The kindness follows, and it costs the same nerve.",
  },
  st2: {
    full: "You vanish. Experience, and an empty street where they were standing.",
    complicated: "You vanish. A shilling is the price of not being seen.",
    failure: "You fail to vanish. Blood, and two shillings.",
  },
  st3: {
    full: "You ask who wore the cuff. The answer is arcane, not a copy of the street.",
    complicated: "You ask who wore it. One testimony. The street stays folded.",
    failure: "You ask who wore it. The answer costs a measure of sanity.",
  },
  st4: {
    full: "You mark the walls. One chart. The lamp does not get a third pass.",
    complicated: "You mark the walls. The loop frays, and a little sanity goes with the chalk.",
    failure: "You mark the walls. The third pass still happens. A clock approves, and two measures of sanity leave.",
  },
  dl4: {
    full: "You put two shillings in the nearest hand, and the hook is gone as if it had never been. Nothing gained, and no Infamy.",
    complicated: "You put two shillings in the nearest hand, and the hook is gone as if it had never been. Nothing gained, and no Infamy.",
    failure: "You put two shillings in the nearest hand, and the hook is gone as if it had never been. Nothing gained, and no Infamy.",
  },
  dl5: {
    full: "You pay a porter a shilling, and the lighterman is carried off the stairs. Nothing gained.",
    complicated: "You pay a porter a shilling, and the lighterman is carried off the stairs. Nothing gained.",
    failure: "You pay a porter a shilling, and the lighterman is carried off the stairs. Nothing gained.",
  },
  dl6: {
    full: "You take the stain before the tide can lift it. The print is not quite a hand, and it names someone who is still walking.",
    complicated: "You catch enough of the print to start, and not enough to sleep on.",
    failure: "Your sleeve takes the last of the stain. What remains looks back, for a moment, as if it had eyes. Nothing else is gained.",
  },
  dls1: {
    full: "You walk on, and the crate stays where it fell. Nothing gained.",
    complicated: "You walk on, and the crate stays where it fell. Nothing gained.",
    failure: "You walk on, and the crate stays where it fell. Nothing gained.",
  },
  dls2: {
    full: "You look away, and the water is only water. Nothing gained.",
    complicated: "You look away, and the water is only water. Nothing gained.",
    failure: "You look away, and the water is only water. Nothing gained.",
  },
  dls3: {
    full: "You walk on, and both lists stay in the clerk's hand. Nothing gained.",
    complicated: "You walk on, and both lists stay in the clerk's hand. Nothing gained.",
    failure: "You walk on, and both lists stay in the clerk's hand. Nothing gained.",
  },
  dls4: {
    full: "You hold still and take the verse in. When it is done, a shilling lands at your feet, and you have the words besides.",
    complicated: "You have the words, and no cap comes down to the quay.",
    failure: "The line stays with you whether you wanted it or not, and it will not sit quietly in the mind.",
  },
  dls5: {
    full: "You put two shillings into the open hand, and the cart and the men go on as if you had not been there. Nothing gained, and no Infamy.",
    complicated: "You put two shillings into the open hand, and the cart and the men go on as if you had not been there. Nothing gained, and no Infamy.",
    failure: "You put two shillings into the open hand, and the cart and the men go on as if you had not been there. Nothing gained, and no Infamy.",
  },
  dls6: {
    full: "You walk on, and you leave the tide its due. Nothing gained.",
    complicated: "You walk on, and you leave the tide its due. Nothing gained.",
    failure: "You walk on, and you leave the tide its due. Nothing gained.",
  },
};

const EXTRA: Record<string, Record<string, Record<Outcome, string>>> = {};

export function addOutcome(id: string, lines: Record<string, Record<Outcome, string>>) {
  EXTRA[id] = lines;
}

function duskLine(body: string): string {
  const clean = body.replace(/\s+$/, "").replace(/\.+$/, "");
  return `After dark. ${clean}. The lamps make it no kinder.`;
}

export function encounterLine(id: string, approachId: string, outcome: Outcome, late = false): string {
  const extra = EXTRA[id]?.[approachId]?.[outcome];
  const alt = approachId === "B" ? B[id]?.[outcome] : undefined;
  const base = extra || alt || LINES[id]?.[outcome];
  if (!base) {
    const bare = "The writing for this meeting is missing, and the place keeps its own silence.";
    return late ? duskLine(bare) : bare;
  }
  return late ? duskLine(base) : base;
}

export function genericLine(title: string, outcome: Outcome): string {
  if (outcome === "full") return `${title}. It breaks your way, and the city does not applaud.`;
  if (outcome === "complicated") return `${title}. You get part of it. The rest stays where you found it.`;
  return `${title}. You are refused, and the loss is written down.`;
}
