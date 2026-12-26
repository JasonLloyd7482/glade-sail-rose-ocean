import { useEffect, useRef } from "react";

export type BoardPin = {
  id: string;
  name: string;
  here: boolean;
  omen: boolean;
  unread: boolean;
  reachable: boolean;
};

type PinScreen = { id: string; x: number; y: number; visible: boolean };

type Props = {
  dusk: boolean;
  paused: boolean;
  pins: BoardPin[];
  onFail: () => void;
  onReady: () => void;
  onHover: (id: string | null, clientX: number, clientY: number) => void;
  onPick: (id: string) => void;
};

function siteIdOf(obj: { name?: string; userData?: { siteId?: string }; parent?: unknown } | null): string | null {
  let cur: { name?: string; userData?: { siteId?: string }; parent?: unknown } | null = obj;
  while (cur) {
    const tagged = cur.userData?.siteId;
    if (typeof tagged === "string" && tagged) return tagged;
    if (typeof cur.name === "string" && cur.name.startsWith("site_")) return cur.name.slice(5);
    cur = (cur.parent as typeof cur) ?? null;
  }
  return null;
}

export function BoardViewer({ dusk, paused, pins, onFail, onReady, onHover, onPick }: Props) {
  const hostRef = useRef<HTMLDivElement | null>(null);
  const duskRef = useRef(dusk);
  const pausedRef = useRef(paused);
  const pinsRef = useRef(pins);
  const hoverRef = useRef(onHover);
  const pickRef = useRef(onPick);
  const failRef = useRef(onFail);
  const readyRef = useRef(onReady);
  duskRef.current = dusk;
  pausedRef.current = paused;
  pinsRef.current = pins;
  hoverRef.current = onHover;
  pickRef.current = onPick;
  failRef.current = onFail;
  readyRef.current = onReady;

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;
    let dead = false;
    let raf = 0;
    let renderer: import("three").WebGLRenderer | null = null;
    let controls: { dispose: () => void; update: () => void; target: import("three").Vector3; enableDamping: boolean; minPolarAngle: number; maxPolarAngle: number; minDistance: number; maxDistance: number; enablePan: boolean; enableRotate: boolean; enableZoom: boolean } | null = null;
    let resizeObs: ResizeObserver | null = null;
    let scene: import("three").Scene | null = null;
    const pinNodes = new Map<string, HTMLButtonElement>();
    const siteWorld = new Map<string, import("three").Vector3>();
    let pointerDown: { x: number; y: number } | null = null;
    let dragging = false;
    let resetTween: { t: number; fromPos: import("three").Vector3; fromTarget: import("three").Vector3; toPos: import("three").Vector3; toTarget: import("three").Vector3 } | null = null;
    let defaultPos: import("three").Vector3 | null = null;
    let defaultTarget: import("three").Vector3 | null = null;
    let keyLight: import("three").DirectionalLight | null = null;
    let fillLight: import("three").DirectionalLight | null = null;
    let rimLight: import("three").DirectionalLight | null = null;
    let hemi: import("three").HemisphereLight | null = null;
    let camera: import("three").PerspectiveCamera | null = null;
    const dracoRef = { current: { dispose: () => {} } as { dispose: () => void } };
    let root: import("three").Object3D | null = null;
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const applyLights = (THREE: typeof import("three")) => {
      if (!keyLight || !fillLight || !rimLight || !hemi || !scene) return;
      if (duskRef.current) {
        keyLight.color.set("#d9a973");
        keyLight.intensity = 1.35;
        fillLight.color.set("#36404d");
        fillLight.intensity = 0.55;
        rimLight.color.set("#d8a468");
        rimLight.intensity = 0.85;
        hemi.color.set("#36404d");
        hemi.groundColor.set("#1a1410");
        hemi.intensity = 0.42;
        scene.fog = new THREE.Fog("#1a1816", 28, 70);
      } else {
        keyLight.color.set("#f7e6c8");
        keyLight.intensity = 1.7;
        fillLight.color.set("#8c929c");
        fillLight.intensity = 0.7;
        rimLight.color.set("#d8a468");
        rimLight.intensity = 0.28;
        hemi.color.set("#f7e6c8");
        hemi.groundColor.set("#3a2c20");
        hemi.intensity = 0.55;
        scene.fog = null;
      }
    };

    const syncPins = () => {
      const allowed = new Set(pinsRef.current.map((p) => p.id));
      for (const [id, node] of pinNodes) {
        if (!allowed.has(id)) {
          node.remove();
          pinNodes.delete(id);
        }
      }
      for (const pin of pinsRef.current) {
        let node = pinNodes.get(pin.id);
        if (!node) {
          node = document.createElement("button");
          node.type = "button";
          node.className = "lh-board-pin";
          node.dataset.site = pin.id;
          node.setAttribute("aria-label", pin.name);
          node.addEventListener("pointerenter", (ev) => hoverRef.current(pin.id, ev.clientX, ev.clientY));
          node.addEventListener("pointerleave", () => hoverRef.current(null, 0, 0));
          node.addEventListener("click", (ev) => {
            ev.stopPropagation();
            pickRef.current(pin.id);
          });
          host.appendChild(node);
          pinNodes.set(pin.id, node);
        }
        node.classList.toggle("is-here", pin.here);
        node.classList.toggle("is-omen", pin.omen);
        node.classList.toggle("is-unread", pin.unread);
        node.classList.toggle("is-reachable", pin.reachable);
        node.setAttribute("aria-label", pin.name);
      }
    };

    const placePins = (THREE: typeof import("three")) => {
      if (!camera || !renderer) return;
      const rect = host.getBoundingClientRect();
      const projected: PinScreen[] = [];
      for (const pin of pinsRef.current) {
        const world = siteWorld.get(pin.id);
        const node = pinNodes.get(pin.id);
        if (!world || !node) continue;
        const v = world.clone().project(camera);
        const x = (v.x * 0.5 + 0.5) * rect.width;
        const y = (-v.y * 0.5 + 0.5) * rect.height;
        const visible = v.z > -1 && v.z < 1;
        node.style.left = `${x}px`;
        node.style.top = `${y}px`;
        node.style.visibility = visible ? "visible" : "hidden";
        projected.push({ id: pin.id, x, y, visible });
      }
      void projected;
      void THREE;
    };

    const boot = async () => {
      try {
        const THREE = await import("three");
        const { OrbitControls } = await import("three/examples/jsm/controls/OrbitControls.js");
        const { GLTFLoader } = await import("three/examples/jsm/loaders/GLTFLoader.js");
        const { DRACOLoader } = await import("three/examples/jsm/loaders/DRACOLoader.js");
        if (dead) return;

        const canvas = document.createElement("canvas");
        canvas.className = "lh-board-canvas";
        canvas.setAttribute("aria-hidden", "true");
        host.prepend(canvas);

        renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
        renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
        renderer.setClearColor(0x000000, 0);
        renderer.outputColorSpace = THREE.SRGBColorSpace;

        scene = new THREE.Scene();
        camera = new THREE.PerspectiveCamera(38, 1.5, 0.1, 200);
        keyLight = new THREE.DirectionalLight("#f7e6c8", 1.7);
        keyLight.position.set(-8, 14, 10);
        fillLight = new THREE.DirectionalLight("#8c929c", 0.7);
        fillLight.position.set(10, 8, -6);
        rimLight = new THREE.DirectionalLight("#d8a468", 0.28);
        rimLight.position.set(0, 4, 12);
        hemi = new THREE.HemisphereLight("#f7e6c8", "#3a2c20", 0.55);
        scene.add(keyLight, fillLight, rimLight, hemi);
        applyLights(THREE);

        const draco = new DRACOLoader();
        draco.setDecoderPath("/draco/");
        dracoRef.current = draco;
        const loader = new GLTFLoader();
        loader.setDRACOLoader(draco);
        const gltf = await new Promise<import("three/examples/jsm/loaders/GLTFLoader.js").GLTF>((resolve, reject) => {
          const timer = window.setTimeout(() => reject(new Error("board load timeout")), 20000);
          loader.load(
            "/assets/3d/board/london-board.glb",
            (loaded) => {
              window.clearTimeout(timer);
              resolve(loaded);
            },
            undefined,
            (err) => {
              window.clearTimeout(timer);
              reject(err);
            },
          );
        });
        if (dead) return;
        root = gltf.scene;
        scene.add(root);

        root.traverse((obj) => {
          const id = siteIdOf(obj);
          if (!id) return;
          obj.userData.siteId = id;
          if (obj.name.startsWith("SiteHit_") || obj.name.startsWith("site_")) {
            const box = new THREE.Box3().setFromObject(obj);
            const center = box.getCenter(new THREE.Vector3());
            siteWorld.set(id, center);
          }
          const mesh = obj as import("three").Mesh;
          if (mesh.isMesh && (obj.name.startsWith("SiteHit_") || obj.name.startsWith("site_"))) {
            const mat = mesh.material as import("three").MeshStandardMaterial;
            if (mat) {
              mat.transparent = true;
              mat.opacity = 0;
              mat.depthWrite = false;
            }
          }
        });

        const box = new THREE.Box3().setFromObject(root);
        const size = box.getSize(new THREE.Vector3());
        const center = box.getCenter(new THREE.Vector3());
        const span = Math.max(size.x, size.z, 1);
        defaultTarget = center.clone();
        defaultPos = new THREE.Vector3(center.x + span * 0.18, center.y + span * 0.92, center.z + span * 0.78);
        camera.position.copy(defaultPos);
        camera.lookAt(center);

        const orbit = new OrbitControls(camera, canvas);
        orbit.enablePan = true;
        orbit.enableRotate = true;
        orbit.enableZoom = true;
        orbit.enableDamping = !reduceMotion;
        orbit.dampingFactor = 0.08;
        orbit.minPolarAngle = 0.3;
        orbit.maxPolarAngle = 1.19;
        orbit.minDistance = span * 0.28;
        orbit.maxDistance = span * 1.85;
        orbit.target.copy(center);
        orbit.update();
        controls = orbit;

        const clampTarget = () => {
          if (!controls) return;
          const pad = span * 0.42;
          controls.target.x = Math.min(center.x + pad, Math.max(center.x - pad, controls.target.x));
          controls.target.z = Math.min(center.z + pad, Math.max(center.z - pad, controls.target.z));
        };

        const resize = () => {
          if (!renderer || !camera) return;
          const w = Math.max(1, host.clientWidth);
          const h = Math.max(1, host.clientHeight);
          renderer.setSize(w, h, false);
          camera.aspect = w / h;
          camera.updateProjectionMatrix();
        };
        resize();
        resizeObs = new ResizeObserver(resize);
        resizeObs.observe(host);

        const raycaster = new THREE.Raycaster();
        const pointer = new THREE.Vector2();
        const hitSite = (ev: PointerEvent) => {
          if (!camera || !root) return null;
          const rect = canvas.getBoundingClientRect();
          pointer.x = ((ev.clientX - rect.left) / rect.width) * 2 - 1;
          pointer.y = -((ev.clientY - rect.top) / rect.height) * 2 + 1;
          raycaster.setFromCamera(pointer, camera);
          const hits = raycaster.intersectObject(root, true);
          const allowed = new Set(pinsRef.current.map((p) => p.id));
          for (const hit of hits) {
            const id = siteIdOf(hit.object);
            if (id && allowed.has(id)) return id;
          }
          return null;
        };

        const onLost = (ev: Event) => {
          ev.preventDefault();
          failRef.current();
        };
        canvas.addEventListener("webglcontextlost", onLost);

        canvas.addEventListener("pointerdown", (ev) => {
          pointerDown = { x: ev.clientX, y: ev.clientY };
          dragging = false;
          hoverRef.current(null, 0, 0);
        });
        canvas.addEventListener("pointermove", (ev) => {
          if (pointerDown && Math.hypot(ev.clientX - pointerDown.x, ev.clientY - pointerDown.y) > 5) {
            dragging = true;
            hoverRef.current(null, 0, 0);
            return;
          }
          if (dragging || ev.buttons) return;
          const id = hitSite(ev);
          hoverRef.current(id, ev.clientX, ev.clientY);
        });
        canvas.addEventListener("pointerleave", () => hoverRef.current(null, 0, 0));
        canvas.addEventListener("pointerup", (ev) => {
          const start = pointerDown;
          pointerDown = null;
          if (!start || dragging) {
            dragging = false;
            return;
          }
          if (Math.hypot(ev.clientX - start.x, ev.clientY - start.y) > 5) return;
          const id = hitSite(ev);
          if (id) pickRef.current(id);
        });

        const resetBtn = host.querySelector<HTMLButtonElement>("[data-reset-view]");
        const onReset = () => {
          if (!camera || !controls || !defaultPos || !defaultTarget) return;
          if (reduceMotion) {
            camera.position.copy(defaultPos);
            controls.target.copy(defaultTarget);
            controls.update();
            return;
          }
          resetTween = {
            t: 0,
            fromPos: camera.position.clone(),
            fromTarget: controls.target.clone(),
            toPos: defaultPos.clone(),
            toTarget: defaultTarget.clone(),
          };
        };
        resetBtn?.addEventListener("click", onReset);

        const tick = () => {
          if (dead) return;
          raf = window.requestAnimationFrame(tick);
          if (document.hidden || pausedRef.current || !renderer || !camera || !scene || !controls) return;
          applyLights(THREE);
          syncPins();
          if (resetTween && camera && controls) {
            resetTween.t = Math.min(1, resetTween.t + 0.08);
            const k = 1 - Math.pow(1 - resetTween.t, 3);
            camera.position.lerpVectors(resetTween.fromPos, resetTween.toPos, k);
            controls.target.lerpVectors(resetTween.fromTarget, resetTween.toTarget, k);
            if (resetTween.t >= 1) resetTween = null;
          }
          controls.update();
          clampTarget();
          renderer.render(scene, camera);
          placePins(THREE);
        };
        tick();
        readyRef.current();

        (host as HTMLDivElement & { __lhDispose?: () => void }).__lhDispose = () => {
          canvas.removeEventListener("webglcontextlost", onLost);
          resetBtn?.removeEventListener("click", onReset);
        };
      } catch {
        if (!dead) failRef.current();
      }
    };

    void boot();

    return () => {
      dead = true;
      window.cancelAnimationFrame(raf);
      resizeObs?.disconnect();
      const extra = (host as HTMLDivElement & { __lhDispose?: () => void }).__lhDispose;
      extra?.();
      controls?.dispose();
      if (scene) {
        scene.traverse((obj) => {
          const mesh = obj as import("three").Mesh;
          if (!mesh.isMesh) return;
          mesh.geometry?.dispose();
          const mats = Array.isArray(mesh.material) ? mesh.material : mesh.material ? [mesh.material] : [];
          for (const mat of mats) {
            const std = mat as import("three").MeshStandardMaterial;
            std.map?.dispose();
            std.roughnessMap?.dispose();
            std.normalMap?.dispose();
            mat.dispose();
          }
        });
      }
      renderer?.dispose();
      dracoRef.current?.dispose();
      for (const node of pinNodes.values()) node.remove();
      host.querySelectorAll("canvas").forEach((c) => c.remove());
    };
  }, []);

  return (
    <div ref={hostRef} className="lh-board-viewport" data-board-viewport="">
      <button type="button" className="lh-reset-view" data-reset-view="">
        Reset View
      </button>
      <p className="lh-compass" aria-hidden="true">
        N
      </p>
    </div>
  );
}
