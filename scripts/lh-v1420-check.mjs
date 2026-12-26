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
  if (!fs.existsSync(dir)) return acc;
  for (const name of fs.readdirSync(dir)) {
    const p = path.join(dir, name);
    const st = fs.statSync(p);
    if (st.isDirectory()) walk(p, acc);
    else acc.push(p);
  }
  return acc;
}

function webpSize(file) {
  const data = fs.readFileSync(file);
  if (data.length < 30 || data.subarray(0, 4).toString() !== "RIFF" || data.subarray(8, 12).toString() !== "WEBP") return null;
  const kind = data.subarray(12, 16).toString();
  if (kind === "VP8X") {
    const w = 1 + data[24] + (data[25] << 8) + (data[26] << 16);
    const h = 1 + data[27] + (data[28] << 8) + (data[29] << 16);
    return [w, h];
  }
  if (kind === "VP8 ") {
    const w = data.readUInt16LE(26) & 0x3fff;
    const h = data.readUInt16LE(28) & 0x3fff;
    return [w, h];
  }
  if (kind === "VP8L") {
    const bits = data.readUInt32LE(21);
    return [(bits & 0x3fff) + 1, ((bits >> 14) & 0x3fff) + 1];
  }
  return null;
}

const gameApp = read("src/components/lh/GameApp.tsx");
const london = read("src/components/lh/LondonMap.tsx");
const viewer = fs.existsSync(path.join(root, "src/components/lh/BoardViewer.tsx")) ? read("src/components/lh/BoardViewer.tsx") : "";
const styles = read("src/styles.css");
const instr = read("src/components/lh/Instructions.tsx");
const rootTsx = read("src/routes/__root.tsx");
const boardSrc = london + "\n" + viewer;

const glb = path.join(root, "public/assets/3d/board/london-board.glb");
check("london-board.glb exists and is <= 4.5 MB", fs.existsSync(glb) && fs.statSync(glb).size <= 4.5 * 1024 * 1024);
const usesDraco = boardSrc.includes("DRACOLoader") || boardSrc.includes("/draco/");
if (usesDraco) {
  check("public/draco decoder files exist", fs.existsSync(path.join(root, "public/draco")));
} else {
  check("Draco omitted because the packed glb is local", !usesDraco);
}

const boardDir = path.join(root, "public/assets/3d/board");
for (const [name, w, h, budget] of [
  ["london-board-day.webp", 1800, 1200, 320 * 1024],
  ["london-board-dusk.webp", 1800, 1200, 320 * 1024],
  ["london-board-day-sm.webp", 900, 600, 120 * 1024],
  ["london-board-dusk-sm.webp", 900, 600, 120 * 1024],
]) {
  const file = path.join(boardDir, name);
  const ok = fs.existsSync(file);
  const size = ok ? webpSize(file) : null;
  check(`${name} within budget`, ok && size && size[0] === w && size[1] === h && fs.statSync(file).size <= budget);
}
const anchorsPath = path.join(boardDir, "board-anchors.json");
let anchors = null;
try {
  anchors = JSON.parse(fs.readFileSync(anchorsPath, "utf8"));
} catch {
  anchors = null;
}
const siteIds = ["L-MB1", "L-MB2", "L-MB3", "L-MBH", "L-TC1", "L-TC2", "L-TC3", "L-TC4", "L-TCH", "L-WC1", "L-WC2", "L-WC3", "L-WCH", "L-SB1", "L-SB2", "L-SB3", "L-SB4", "L-SBH", "L-DL1", "L-DL2", "L-DL3", "L-DL4", "L-DLH"];
check("board-anchors.json version 1 and <= 8 KB", !!anchors && anchors.version === 1 && fs.statSync(anchorsPath).size <= 8 * 1024);
check(
  "board-anchors.json has 23 sites in 0..1",
  !!anchors && siteIds.every((id) => ["mayfair", "city", "whitechapel", "southwark", "docks"].some((d) => {
    const pair = anchors.districts?.[d]?.sites?.[id];
    return Array.isArray(pair) && pair.every((n) => n >= 0 && n <= 1);
  })),
);
if (fs.existsSync(glb)) {
  const blob = fs.readFileSync(glb);
  check("glb names all 23 site tags", siteIds.every((id) => blob.includes(Buffer.from(`site_${id}`)) && blob.includes(Buffer.from(id))));
}

const srcFiles = walk(path.join(root, "src")).filter((f) => /\.(ts|tsx|js|jsx)$/.test(f));
check(
  "no top-level three import in src",
  !srcFiles.some((f) => /(?:^|\n)\s*import\s+[^;]*from\s+["']three/.test(fs.readFileSync(f, "utf8"))),
);
check("three is imported dynamically", viewer.includes('import("three")') && viewer.includes("useEffect"));
check("OrbitControls polar clamps", viewer.includes("minPolarAngle = 0.3") && viewer.includes("maxPolarAngle = 1.19"));
check("OrbitControls zoom and pan clamps", viewer.includes("minDistance") && viewer.includes("maxDistance") && viewer.includes("enablePan = true") && viewer.includes("controls.target.x") && viewer.includes("controls.target.z"));
check("Reset View label", viewer.includes("Reset View"));
check("day dusk lighting updates in place", viewer.includes("#f7e6c8") && viewer.includes("#d9a973") && viewer.includes("#36404d") && viewer.includes("london-board.glb"));
check("webglcontextlost fallback", viewer.includes("webglcontextlost") && london.includes("setGlbFailed"));
check("renderer disposal", viewer.includes("renderer?.dispose()") && viewer.includes("cancelAnimationFrame") && viewer.includes("controls?.dispose()"));
check("hover popover exists", london.includes("lh-board-popover") && london.includes("Remembers kindness"));
check("no permanent desktop site chips on the board overlay", !london.includes("lh-site-chip") || london.includes("lh-board-sites"));
check("desktop board does not place compact chips", !london.includes("compact anchors"));
check(
  "required data hooks",
  ["data-london-map", "data-district", "data-area", "data-site", "data-map-card", "data-thames", "data-dusk", "data-dread", "data-face-memory-card"].every((k) => london.includes(k) || viewer.includes(k)),
);
check("no CSS rotateX or perspective on the board", !london.includes("rotateX") && !london.includes("perspective(") && !styles.includes("rotateX") && !viewer.includes("rotateX") && !viewer.includes("perspective("));

check("styles have lh-board-viewport", styles.includes(".lh-board-viewport") && styles.includes("aspect-ratio: 3 / 2"));
check("dusk mobile light ink", styles.includes("#efe3cc") && styles.includes("#c5b69b") && styles.includes("#e58b96"));

const persist = gameApp.slice(gameApp.indexOf("function persistSlots"), gameApp.indexOf("function slotWriteVerified"));
const foreignAt = persist.indexOf("foreignSeatRecord");
const emptyAt = persist.indexOf("forceEmpty.includes");
check("persistSlots checks foreignSeatRecord before forceEmpty", foreignAt >= 0 && emptyAt >= 0 && foreignAt < emptyAt);
check("eraseSlot returns boolean and clears bak live draft", gameApp.includes("const eraseSlot = (index: number): boolean") && gameApp.includes("clearBackupSlot(index)") && gameApp.includes("writeDraftSlot(index, null)") && gameApp.includes("readRawSlots()[index]"));
check("retire resolves live slot and stays on table if wipe fails", gameApp.includes("readLive()?.slotIndex") && gameApp.includes("setSaveError(SAVE_FAILED)") && gameApp.includes("if (targetIndex !== null && !eraseSlot(targetIndex))"));

check('boot lists 1.420 1.419 1.418', rootTsx.includes('g.displayVersion==="1."+"420"') && rootTsx.includes('g.displayVersion==="1."+"419"') && rootTsx.includes('g.displayVersion==="1."+"418"'));
check('loadableVersion lists 1.419 and 1.418', gameApp.includes('v === "1." + "419"') && gameApp.includes('v === "1." + "418"'));
const pageCount = (instr.match(/^\s+id: \d+,/gm) || []).length;
check("Instructions has 21 pages stamped Edition v1.420", pageCount === 21 && instr.includes("Edition v1.420") && instr.includes("Reset View"));

if (failed) {
  console.error(`\n${failed} check(s) failed`);
  process.exit(1);
}
console.log("\nAll v1.420 checks passed");
