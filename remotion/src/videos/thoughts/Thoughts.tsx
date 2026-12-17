// "What If You Could Hear Everyone's Thoughts?" (Crazy Theory #15): voiced, full 3D, anime cel look. Same pipeline as ../school/School.tsx.
// Post chain as in the bridge template: ink -> lens blur (pre + main) -> bloom -> NEUTRAL tone map -> grade.
// Captions are drawn last on a 2D canvas over the picture.
import React, { useLayoutEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { AbsoluteFill, getInputProps, useCurrentFrame } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import { EffectComposer, N8AO } from "@react-three/postprocessing";
import { BlendFunction, BloomEffect, ToneMappingEffect, ToneMappingMode } from "postprocessing";
import { InkPass, NOINK, noInkFallback } from "../no-pain/ink";
import { LensBlur } from "../no-pain/lensblur";
import { GradeEffect, GRADES } from "../no-pain/grade";
import { CAPTIONS, FADE_AT, FPS, SHOTS, Shot, sceneTime, shotAt } from "./story";
import { captionAt, drawCaption } from "../no-pain/captions";
import { DAY_SEA, LOOK } from "../pirate-test/scene";
import { Cam2 } from "../pirate/sets";
import { ANIME_DAY, ANIME_NIGHT, CARD_LIGHT, animeCards, updateCardShading, animeShade, animeShadows } from "../reaper/anime";

type PostToggles = { ink: boolean; lens: boolean; bloom: boolean; grade: boolean; captions: boolean; msaa: number; vivid: number; anime: number; ao: number; soft: number };
const toggles = (): PostToggles => ({ ink: true, lens: true, bloom: true, grade: true, captions: true, msaa: 4, vivid: 1, anime: 1, ao: 1, soft: 1, ...((getInputProps() as { post?: Partial<PostToggles> }).post ?? {}) });

const makeBloom = () => {
  const b = new BloomEffect({ blendFunction: BlendFunction.ADD, intensity: 0.6, luminanceThreshold: 1.0, luminanceSmoothing: 0.2, mipmapBlur: true, levels: 6, radius: 0.6 });
  const mip = b.mipmapBlurPass;
  const setSize = mip.setSize.bind(mip);
  mip.setSize = (w: number, h: number) => setSize(Math.round((1920 * w) / Math.max(h, 1)), 1920);
  return b;
};

const flashRef = { v: 0 }, pinkRef = { v: 0 };
// red vignette (anger, the mom scene, the world hating you)
const fwd = new THREE.Vector3(), fpt = new THREE.Vector3(), up = new THREE.Vector3();

const Inner: React.FC<{ shot: Shot }> = ({ shot }) => {
  const f = useCurrentFrame();
  const { camera, scene, gl } = useThree();
  const on = useMemo(toggles, []);
  // anime "vivid" look: saturated sea before the sets are built
  LOOK.vivid = on.vivid;
  if (on.vivid > 0) Object.assign(DAY_SEA, { deep: "#0656c8", mid: "#0a9ee8", crest: "#48d8ff", foam: 0.8 });
  const set = useMemo(() => {
    const s = shot.build();
    const night = new THREE.Color(s.bg).getHSL({ h: 0, s: 0, l: 0 }).l < 0.12;
    if (on.anime > 0) {
      animeShade(s.root, night ? ANIME_NIGHT : ANIME_DAY);
      animeShadows(s.root);
      animeCards(s.root, night ? ANIME_NIGHT : ANIME_DAY);
      // aerial perspective: distant buildings fade toward the horizon colour
      if (s.fog === undefined) s.fog = night ? new THREE.Fog("#2a2058", 45, 190) : new THREE.Fog("#a6dcff", 38, 175);
    }
    return s;
  }, [shot, on]);
  const fx = useMemo(() => ({
    ink: new InkPass(scene, camera as THREE.PerspectiveCamera),
    lens: new LensBlur({ maxCoC: 24, nearScale: 1.2 }),
    bloom: makeBloom(),
    tone: new ToneMappingEffect({ mode: ToneMappingMode.NEUTRAL }),
    grade: new GradeEffect(GRADES.day, 1),
  }), [camera, scene]);
  const post = useMemo(() => (
    <EffectComposer multisampling={on.msaa}>
      {on.ao ? <N8AO aoRadius={0.6} distanceFalloff={0.6} intensity={2.2} aoSamples={24} denoiseSamples={8} denoiseRadius={10} color="#3a2a5a" screenSpaceRadius={false} halfRes={false} /> : <></>}
      {on.ink ? <primitive object={fx.ink} dispose={null} /> : <></>}
      {on.lens ? <primitive object={fx.lens.pre} dispose={null} /> : <></>}
      {on.lens ? <primitive object={fx.lens.main} dispose={null} /> : <></>}
      {on.bloom ? <primitive object={fx.bloom} dispose={null} /> : <></>}
      <primitive object={fx.tone} dispose={null} />
      {on.grade ? <primitive object={fx.grade} dispose={null} /> : <></>}
    </EffectComposer>
  ), [fx, on]);
  const T = sceneTime(f / FPS);
  const c = set.update(T - shot.start, T);
  const tc = (getInputProps() as { cam?: [[number, number, number], [number, number, number], number] }).cam;
  if (tc) { c.pos = tc[0]; c.look = tc[1]; c.fov = tc[2]; c.cInf = 0; }
  const cam = camera as THREE.PerspectiveCamera;
  cam.layers.enable(NOINK);
  cam.fov = c.fov ?? 40; cam.near = 0.05; cam.far = 400; cam.updateProjectionMatrix();
  cam.position.set(...c.pos);
  up.set(Math.sin(((c.roll ?? 0) * Math.PI) / 180), Math.cos(((c.roll ?? 0) * Math.PI) / 180), 0);
  cam.up.copy(up);
  cam.lookAt(...c.look);
  cam.updateMatrixWorld();
  updateCardShading();
  // key light direction for the character card shading, in view space
  set.root.traverse((o) => {
    const d = o as THREE.DirectionalLight;
    if (d.isDirectionalLight) { const v = d.position.clone().normalize().transformDirection(cam.matrixWorldInverse); if (Math.hypot(v.x, v.y) > 0.05) CARD_LIGHT.value.set(v.x, v.y); }
  });
  noInkFallback(set.root);
  (set as { pre?: (gl: THREE.WebGLRenderer) => void }).pre?.(gl);
  cam.getWorldDirection(fwd);
  fpt.set(...c.look);
  fx.lens.focus = Math.max(0.2, c.focus ?? fpt.sub(cam.position).dot(fwd));
  fx.lens.cInf = (c.cInf ?? 0) * (on.anime > 0 ? 1.1 : 1 - 0.75 * on.vivid);
  const g = GRADES[set.light], v = on.vivid;
  fx.grade.set(v > 0 ? {
    ...g,
    ky: g.ky.map((y, i) => (i === 0 || i === g.ky.length - 1 ? y : Math.min(1, Math.max(0, 0.5 + (y - 0.5) * (1 + 0.22 * v))))),
    sat: [g.sat[0] * (1 + 0.35 * v), g.sat[1] * (1 + 0.5 * v), g.sat[2] * (1 + 0.3 * v)],
    vig: [g.vig[0] * (1 - 0.6 * v), g.vig[1]],
  } : g);
  fx.grade.amount = 1;
  flashRef.v = (c as Cam2).flash ?? 0;
  pinkRef.v = (c as Cam2 & { red?: number }).red ?? 0;
  scene.background = new THREE.Color(set.bg);
  scene.fog = set.fog ?? null;
  if (on.anime > 0 && !gl.shadowMap.enabled) { gl.shadowMap.enabled = true; gl.shadowMap.type = on.soft ? THREE.PCFSoftShadowMap : THREE.PCFShadowMap; }
  return (
    <>
      <primitive object={set.root} dispose={null} />
      {post}
    </>
  );
};

const CaptionLayer: React.FC = () => {
  const f = useCurrentFrame();
  const ref = useRef<HTMLCanvasElement>(null);
  useLayoutEffect(() => {
    const cv = ref.current!, g = cv.getContext("2d")!;
    g.clearRect(0, 0, cv.width, cv.height);
    const T = f / FPS, c = captionAt(CAPTIONS, T);
    if (c) drawCaption(g, c, T, cv.width, cv.height, "#ff8ab8");
  }, [f]);
  return <canvas ref={ref} width={1080} height={1920} style={{ position: "absolute", inset: 0, width: "100%", height: "100%" }} />;
};

/** white camera flash (selfie), read from the shot's camera after the 3D frame is posed */
const FlashLayer: React.FC = () => {
  const f = useCurrentFrame();
  const ref = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => { if (ref.current) ref.current.style.opacity = String(flashRef.v); }, [f]);
  return <div ref={ref} style={{ position: "absolute", inset: 0, background: "#fff", opacity: 0 }} />;
};

/** red glow at the edges of the frame */
const PinkLayer: React.FC = () => {
  const f = useCurrentFrame();
  const ref = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => { if (ref.current) ref.current.style.opacity = String(Math.min(1, pinkRef.v)); }, [f]);
  return <div ref={ref} style={{ position: "absolute", inset: 0, background: "radial-gradient(ellipse at center, rgba(200,20,30,0) 40%, rgba(200,20,30,0.85) 100%)", opacity: 0 }} />;
};

export const Thoughts: React.FC = () => {
  const f = useCurrentFrame();
  const shot = shotAt(sceneTime(f / FPS));
  const on = toggles();
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      {shot && (
        <ThreeCanvas key={shot.id} width={1080} height={1920} gl={{ antialias: false, stencil: false, preserveDrawingBuffer: true, toneMappingExposure: 1.0 }} camera={{ fov: 40, near: 0.05, far: 400 }}>
          <Inner shot={shot} />
        </ThreeCanvas>
      )}
      {/* the ending: fade to black after the question (captions stay on top) */}
      <AbsoluteFill style={{ background: "#000", opacity: Math.min(1, Math.max(0, (f / FPS - FADE_AT) / 1.0)) }} />
      <FlashLayer />
      <PinkLayer />
      {on.captions && <CaptionLayer />}
    </AbsoluteFill>
  );
};
export { SHOTS };
