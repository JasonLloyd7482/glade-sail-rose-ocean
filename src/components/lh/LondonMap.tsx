import { actions, confirmTravel, crowdNow, doAction, dreadBand, EMPTY_STREET, hasSetAsideEncounter, isDistrictLockedDown, isDistrictLockdownRisk, lampSites, livingScarsForSite, moonMark, plans, resumeEncounter, streetFrame, travelLabelFor } from "@/game/engine";
import { faceAtSite, faceBadgeStatus } from "@/game/faces";
import { TermPill } from "@/components/lh/GlossarySheet";
import { Asset3D } from "@/components/lh/Asset3D";
import { AREA_NAME, LONDON, STATE_LABEL, TYPE_LABEL } from "@/game/labels";
import { lampOf, moodName, stateEffect, SITE_STREET, STREET } from "@/game/map-lamps";
import { ANTAGONISTS, MANIFESTS, SITES } from "@/game/world";
import { PRESSURES } from "@/game/cards";
import type { Game } from "@/game/types";
import { CrowdedWord, CrowdStrip, CrowdStrips, EmptiesMoon, EMPTIES_NOTE, shillings } from "@/components/lh/EvidenceNote";

const NORTH = ["mayfair", "city", "whitechapel"] as const;
const SOUTH = ["southwark", "docks"] as const;

function sitesIn(game: Game, area: string) {
  return SITES.filter((s) => s.area === area && (!s.hidden || game.hidden[s.id]));
}

function firstSite(game: Game, area: string, hereId: string) {
  const sites = sitesIn(game, area);
  return (sites.find((s) => s.id === hereId) ?? sites[0])?.id ?? hereId;
}

export type MapFocus = { kind: "site" | "area"; id: string };

export function LondonMap({
  game,
  dusk,
  focus,
  onFocus,
  go,
  mapPulse,
  travelOpen,
}: {
  game: Game;
  dusk: boolean;
  focus: MapFocus | null;
  onFocus: (next: MapFocus) => void;
  go: (fn: (g: Game) => Game) => void;
  mapPulse?: { siteId: string; kind: "ward" | "breach" } | null;
  travelOpen?: boolean;
}) {
  const player = game.players[game.active];
  const hours = player?.hours ?? 7;
  const hereId = player && !player.atSea ? player.site : "";
  const wanted = focus?.kind === "site" ? focus.id : focus?.kind === "area" ? firstSite(game, focus.id, hereId) : hereId;
  const siteFocus = SITES.find((s) => s.id === wanted && (!s.hidden || game.hidden[s.id])) ?? SITES.find((s) => s.id === hereId) ?? SITES.find((s) => s.id === "L-WC1")!;
  const area = LONDON.includes(siteFocus.area as (typeof LONDON)[number]) ? siteFocus.area : "whitechapel";
  const rt = game.sites[siteFocus.id];
  const state = rt?.state ?? "normal";
  const crowded = crowdNow(siteFocus, state, hours);
  const moon = moonMark(siteFocus, state);
  const crowdNote = siteFocus.emptiesAfterDark ? EMPTIES_NOTE : undefined;
  const mood = moodName(state);
  const effect = stateEffect(state);
  const street = moon && !crowded ? EMPTY_STREET : streetFrame(SITE_STREET[siteFocus.id] ?? STREET[area] ?? "", game.terror);
  const dread = dreadBand(game.terror);
  const dayPlans = player ? plans(game, false).filter((pl) => !pl.overnight) : [];
  const plan = dayPlans.find((pl) => pl.site === siteFocus.id);
  const siteAction = hereId === siteFocus.id ? actions(game).find((a) => a.id === "site") : undefined;
  const canRoutes = !!player && game.phase === "day" && !game.modal && player.hours >= 1 && !player.passed;
  const lamps = new Set(lampSites(game));
  const faceHere = faceAtSite(siteFocus.id);
  const omenHere = game.omenSite === siteFocus.id || game.omenSite === hereId;

  return (
    <CrowdStrips>
    <div className={`lh-table ${dusk ? "is-dusk" : ""}`} data-london-map="" data-oak="" data-dusk={dusk ? "1" : "0"} data-dread={dread}>
      <div className="lh-sheet relative">
        <div className="lh-thames-mist" aria-hidden="true" />
        <div className={`lh-weather is-${game.weather.id}`} data-weather-layer={game.weather.id} aria-hidden="true" />
        <p className="lh-compass" aria-hidden="true">
          N
        </p>
        <div className="grid items-start gap-3 sm:grid-cols-3">
          {NORTH.map((id) => (
            <District key={id} area={id} game={game} hours={hours} focusId={siteFocus.id} hereId={hereId} onFocus={onFocus} lamps={lamps} travelOpen={!!travelOpen} mapPulse={mapPulse ?? null} />
          ))}
        </div>
        <svg className="lh-thames" data-thames="" viewBox="0 0 600 72" preserveAspectRatio="none" aria-hidden="true">
          <path d="M0 40 C 70 8, 130 64, 210 34 S 340 6, 430 38 S 520 66, 600 28 L 600 52 C 520 78, 430 48, 340 62 S 140 28, 0 58 Z" />
          <text x="300" y="46">
            The Thames
          </text>
        </svg>
        <div className="grid items-start gap-3 sm:grid-cols-5">
          {SOUTH.map((id) => (
            <div key={id} className={id === "southwark" ? "sm:col-span-3" : "sm:col-span-2"}>
              <District area={id} game={game} hours={hours} focusId={siteFocus.id} hereId={hereId} onFocus={onFocus} lamps={lamps} travelOpen={!!travelOpen} mapPulse={mapPulse ?? null} />
            </div>
          ))}
        </div>
      </div>

      <div className="lh-map-card mt-3 p-3" data-map-card="">
        <p className="font-display text-xs tracking-[0.18em] text-copper">{AREA_NAME[area]?.toUpperCase()}</p>
        <h2 className="font-display text-xl leading-tight">{siteFocus.name}</h2>
        {crowded || moon ? (
          <p className="mt-1">
            {crowded ? <CrowdedWord stripId={`card:${siteFocus.id}:crowded`} note={crowdNote} /> : null}
            {crowded && moon ? " " : null}
            {moon ? <EmptiesMoon stripId={`card:${siteFocus.id}:moon`} note={crowdNote} /> : null}
          </p>
        ) : null}
        <CrowdStrip place="card" siteId={siteFocus.id} />
        <p className="mt-2 font-display text-sm" data-mood="">
          {mood}
        </p>
        <p data-effect="">{effect}</p>
        <p className="italic" data-street="">
          {street}
        </p>
        {siteFocus && rt?.ward ? <p>Warded. The salt is still on the step.</p> : null}
        {livingScarsForSite(game, siteFocus.id).includes("banished") ? <p>Scorched cobbles mark where a horror was driven back.</p> : null}
        {livingScarsForSite(game, siteFocus.id).includes("riot") ? <p>Crossed out in hasty ink after street unrest.</p> : null}
        {game.players.filter((pl) => !pl.alive && pl.site === siteFocus.id).map((pl) => (
          <p key={pl.id}>Here fell {pl.name}.</p>
        ))}
        {faceHere ? <p><TermPill id="familiar_face">Familiar Face</TermPill>: {faceHere.name}</p> : null}
        {omenHere ? (
          <p className="mt-2 border border-copper p-2 text-sm">
            <TermPill id="omen">Omen</TermPill> watches this site — tonight's Omen is drawn here. Place a <TermPill id="ward">Ward</TermPill> before nightfall to turn it aside.
          </p>
        ) : null}
        <div className="mt-3 flex flex-wrap gap-2">
          {hasSetAsideEncounter(game) ? (
            <>
              <button type="button" disabled data-travel-blocked="" className="min-h-11 border border-line px-3 py-2 text-left font-display text-sm text-parchment disabled:opacity-70">
                Finish the encounter first.
              </button>
              <button
                type="button"
                data-return-encounter=""
                className="min-h-11 border border-copper bg-panel-2 px-3 py-2 text-left font-display text-sm text-copper"
                onClick={() => go(resumeEncounter)}
              >
                Return to encounter
                <span className="mt-0.5 block text-sm leading-snug">The card is still waiting.</span>
              </button>
            </>
          ) : (
            <>
          {game.phase === "day" && !game.modal && plan ? (
            <button
              type="button"
              data-travel={siteFocus.id}
              className="min-h-11 bg-copper px-3 py-2 text-left font-display text-sm text-ink"
              onClick={() => go((g) => confirmTravel(g, siteFocus.id, false, false, false))}
            >
              {travelLabelFor(game, plan.hours, plan.legs, false)}
              {plan.fare ? ` · ${shillings(plan.fare)}` : ""}
            </button>
          ) : null}
          {game.phase === "day" && !game.modal && !plan && canRoutes ? (
            <button
              type="button"
              data-travel="routes"
              className="min-h-11 bg-copper px-3 py-2 text-left font-display text-sm text-ink"
              onClick={() => go((g) => doAction(g, "travel"))}
            >
              Travel
            </button>
          ) : null}
            </>
          )}
          {siteAction ? (
            <button
              type="button"
              data-site-action=""
              disabled={!siteAction.enabled || hasSetAsideEncounter(game)}
              title={hasSetAsideEncounter(game) ? "Finish the encounter first." : undefined}
              className="min-h-11 border border-parchment px-3 py-2 text-left font-display text-sm text-parchment disabled:opacity-40"
              onClick={() => go((g) => doAction(g, "site"))}
            >
              {siteAction.label}
            </button>
          ) : null}
        </div>
      </div>
    </div>
    </CrowdStrips>
  );
}

function District({
  area,
  game,
  hours,
  focusId,
  hereId,
  onFocus,
  lamps,
  travelOpen,
  mapPulse,
}: {
  area: string;
  game: Game;
  hours: number;
  focusId: string;
  hereId: string;
  onFocus: (next: MapFocus) => void;
  lamps: Set<string>;
  travelOpen: boolean;
  mapPulse: { siteId: string; kind: "ward" | "breach" } | null;
}) {
  const sites = sitesIn(game, area);
  const picked = sites.some((s) => s.id === focusId);
  const locked = isDistrictLockedDown(game, area);
  const risk = isDistrictLockdownRisk(game, area);
  return (
    <div className={`lh-district ${picked ? "is-on" : ""} ${locked ? "is-lockdown" : ""}`} data-district={area} data-shape={area} data-lockdown={locked ? "1" : undefined} data-lockdown-risk={risk ? "1" : undefined}>
      <div>
        <button
          type="button"
          className="lh-district-name"
          data-area={area}
          aria-pressed={picked}
          onClick={() => {
            const id = firstSite(game, area, hereId);
            if (id) onFocus({ kind: "site", id });
          }}
        >
          {AREA_NAME[area]}
          {locked ? <span className="lh-lockdown-badge">LOCKDOWN</span> : null}
          {risk ? <span className="lh-lockdown-badge" data-lockdown-risk="1">2/3 Worsened — Lockdown Risk</span> : null}
        </button>
      </div>
      <div className="mt-2 grid gap-2">
        {sites.map((s) => {
          const rt = game.sites[s.id];
          const lamp = lampOf(rt?.state ?? "normal");
          const on = focusId === s.id;
          const here = hereId === s.id;
          const present = game.players.filter((pl) => pl.alive && pl.site === s.id && !pl.atSea);
          const man = rt?.manifestation ? MANIFESTS.find((m) => m.id === rt.manifestation?.id) : undefined;
          const foe = game.antagonists.find((a) => a.gone === 0 && a.site === s.id);
          const crisis = game.pressures.find((pr) => pr.site === s.id || (pr.id === "P1" && pr.area === s.area));
          const crisisName = crisis ? PRESSURES.find((x) => x.id === crisis.id)?.name : "";
          const crisisReward = crisis ? (PRESSURES.find((x) => x.id === crisis.id)?.reward ?? "").replace(/\.$/, "") : "";
          const note = [man?.name, foe ? ANTAGONISTS.find((a) => a.id === foe.id)?.name : "", crisisName, crisisReward ? `Reward: ${crisisReward}` : ""]
            .filter(Boolean)
            .join(" · ");
          const crowdedHere = crowdNow(s, rt?.state, hours);
          const moonHere = moonMark(s, rt?.state);
          const crowdNote = s.emptiesAfterDark ? EMPTIES_NOTE : undefined;
          const scars = game.siteScars?.[s.id] ?? [];
          const livingScars = livingScarsForSite(game, s.id);
          const face = faceAtSite(s.id);
          const faceStance = face ? faceBadgeStatus(game.faces?.byId[face.id]) : null;
          const lamped = lamps.has(s.id);
          const pulsed = mapPulse?.siteId === s.id ? mapPulse.kind : "";
          const threat = !!rt?.manifestation || game.omenSite === s.id;
          const travelSpot = lamps.has(s.id);
          const worsened = rt?.state === "blighted" || rt?.state === "infested" || rt?.state === "corrupted" || rt?.state === "abandoned";
          return (
            <button
              key={s.id}
              type="button"
              data-site={s.id}
              data-lamp={lamp}
              data-state={rt?.state ?? "normal"}
              data-map-lamp={lamped ? "1" : undefined}
              data-omen-site={game.omenSite === s.id ? s.id : undefined}
              data-site-scars={scars.length ? scars.join(",") : undefined}
              data-living-scars={livingScars.length ? livingScars.join(",") : undefined}
              data-face-site={face?.id}
              data-gaslamp-spotlight={threat ? "threat" : travelSpot ? "travel" : undefined}
              aria-pressed={on}
              className={`lh-site ${on ? "is-on" : ""} ${here ? "is-here" : ""} ${lamped ? "lh-map-lamp" : ""} ${travelOpen && lamped ? "is-travel" : ""} ${pulsed === "ward" ? "lh-pulse-ward" : ""} ${pulsed === "breach" ? "lh-pulse-breach" : ""} ${travelSpot || threat ? "lh-gaslamp-spot" : ""}`}
              onClick={() => onFocus({ kind: "site", id: s.id })}
            >
              {here ? <Asset3D src="/assets/3d/investigator-pawn.webp" alt="" asset="investigator-pawn" className="lh-pawn-halo pointer-events-none absolute -top-2 right-1 h-8 w-auto sm:h-10" /> : null}
              {rt?.ward ? <i data-ink-scar="ward" aria-hidden="true" className="lh-ink-scar lh-ink-ward" /> : null}
              {worsened ? <i data-ink-scar="worsened" aria-hidden="true" className="lh-ink-scar lh-ink-worsened" /> : null}
              {locked ? <i data-ink-scar="lockdown" aria-hidden="true" className="lh-ink-scar lh-ink-lockdown" /> : null}
              <i className="lh-lamp" data-lamp={lamp} aria-hidden="true" />
              {game.omenSite === s.id ? <i className="lh-omen-seal" aria-label="Omen watches this site" /> : null}
              {face ? <i className="lh-face-dot" aria-hidden="true" /> : null}
              {face && faceStance ? <span className="lh-face-stance-pill" data-face-stance={faceStance.label.toLowerCase().replace(/\s+/g, "-")}>{faceStance.label}</span> : null}
              {livingScars.includes("fallen-cross") ? <i className="lh-scar-fallen" aria-label="Fallen investigator mourning mark">†</i> : null}
              {livingScars.includes("riot") ? <i className="lh-scar-riot" aria-label="Street unrest cross-out" /> : null}
              {scars.includes("warded") ? <i className="lh-scar-ward" aria-hidden="true" /> : null}
              {scars.includes("breached") ? <i className="lh-scar-breach" aria-hidden="true" /> : null}
              {scars.includes("scarred") ? <i className="lh-scar-loss" aria-hidden="true" /> : null}
              <span className="min-w-0 flex-1 text-left">
                <span className="block font-display text-sm leading-tight text-parchment">{s.name}</span>
                <span className="lh-subline block text-xs text-parchment-dim">
                  {TYPE_LABEL[s.type]} · {STATE_LABEL[rt?.state ?? "normal"]}
                  {crowdedHere ? (
                    <>
                      {" · "}
                      <CrowdedWord stripId={`tile:${s.id}:crowded`} note={crowdNote} />
                    </>
                  ) : null}
                  {moonHere ? (
                    <>
                      {crowdedHere ? " " : " · "}
                      <EmptiesMoon stripId={`tile:${s.id}:moon`} note={crowdNote} />
                    </>
                  ) : null}
                  {rt?.ward ? " · warded" : ""}
                  {here ? " · " : ""}
                  {here ? <span data-you="">You</span> : null}
                  {!here && present.length ? ` · ${present.map((pl) => pl.name).join(", ")}` : ""}
                </span>
                {game.season === "cordon" && area === "docks" ? (
                  <span data-map-tag="cordon" className="lh-pressure block text-xs leading-tight break-words">Cordon: +1 Hr on foot</span>
                ) : null}
                {game.season === "banks" && s.id === "L-TC1" ? (
                  <span data-map-tag="banks" className="lh-pressure block text-xs leading-tight break-words">Run on the Banks: The City is Fearful</span>
                ) : null}
                <CrowdStrip place="tile" siteId={s.id} />
                {note ? <span className="lh-pressure block text-xs">{note}</span> : null}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
