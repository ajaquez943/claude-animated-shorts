// "What If You Couldn't Feel Pain?" (Crazy Theory #1): captions-only, flat cards in a 3D toon world.
// Post chain as in the bridge template: ink -> lens blur (pre + main) -> bloom -> NEUTRAL tone map -> grade.
// Captions are drawn last on a 2D canvas over the picture.
import React, { useLayoutEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { AbsoluteFill, Audio, getInputProps, staticFile, useCurrentFrame } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import { EffectComposer } from "@react-three/postprocessing";
import { BlendFunction, BloomEffect, ToneMappingEffect, ToneMappingMode } from "postprocessing";
import { InkPass, NOINK, noInkFallback } from "./ink";
import { LensBlur } from "./lensblur";
import { GradeEffect, GRADES, gradeFor } from "./grade";
import { CAPTIONS, FPS, SHOTS, Shot, shotAt } from "./story";
import { captionAt, drawCaption } from "./captions";
import { POWER } from "./mascot";

type PostToggles = { ink: boolean; lens: boolean; bloom: boolean; grade: boolean; captions: boolean; msaa: number };
const toggles = (): PostToggles => ({ ink: true, lens: true, bloom: true, grade: true, captions: true, msaa: 4, ...((getInputProps() as { post?: Partial<PostToggles> }).post ?? {}) });

const makeBloom = () => {
  const b = new BloomEffect({ blendFunction: BlendFunction.ADD, intensity: 0.6, luminanceThreshold: 1.0, luminanceSmoothing: 0.2, mipmapBlur: true, levels: 6, radius: 0.6 });
  const mip = b.mipmapBlurPass;
  const setSize = mip.setSize.bind(mip);
  mip.setSize = (w: number, h: number) => setSize(Math.round((1920 * w) / Math.max(h, 1)), 1920);
  return b;
};

const fwd = new THREE.Vector3(), fpt = new THREE.Vector3(), up = new THREE.Vector3();

const Inner: React.FC<{ shot: Shot }> = ({ shot }) => {
  const f = useCurrentFrame();
  const { camera, scene } = useThree();
  const set = useMemo(() => shot.build(), [shot]);
  const on = useMemo(toggles, []);
  const fx = useMemo(() => ({
    ink: new InkPass(scene, camera as THREE.PerspectiveCamera),
    lens: new LensBlur({ maxCoC: 24, nearScale: 1.2 }),
    bloom: makeBloom(),
    tone: new ToneMappingEffect({ mode: ToneMappingMode.NEUTRAL }),
    grade: new GradeEffect(GRADES.day, 1),
  }), [camera, scene]);
  const post = useMemo(() => (
    <EffectComposer multisampling={on.msaa}>
      {on.ink ? <primitive object={fx.ink} dispose={null} /> : <></>}
      {on.lens ? <primitive object={fx.lens.pre} dispose={null} /> : <></>}
      {on.lens ? <primitive object={fx.lens.main} dispose={null} /> : <></>}
      {on.bloom ? <primitive object={fx.bloom} dispose={null} /> : <></>}
      <primitive object={fx.tone} dispose={null} />
      {on.grade ? <primitive object={fx.grade} dispose={null} /> : <></>}
    </EffectComposer>
  ), [fx, on]);
  const T = f / FPS;
  const c = set.update(T - shot.start, T);
  const cam = camera as THREE.PerspectiveCamera;
  cam.layers.enable(NOINK);
  cam.fov = c.fov ?? 40; cam.near = 0.05; cam.far = 400; cam.updateProjectionMatrix();
  cam.position.set(...c.pos);
  up.set(Math.sin(((c.roll ?? 0) * Math.PI) / 180), Math.cos(((c.roll ?? 0) * Math.PI) / 180), 0);
  cam.up.copy(up);
  cam.lookAt(...c.look);
  cam.updateMatrixWorld();
  noInkFallback(set.root);
  cam.getWorldDirection(fwd);
  fpt.set(...c.look);
  fx.lens.focus = Math.max(0.2, c.focus ?? fpt.sub(cam.position).dot(fwd));
  fx.lens.cInf = c.cInf ?? 0;
  gradeFor(fx.grade, set.light);
  scene.background = new THREE.Color(set.bg);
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
    if (c) drawCaption(g, c, T, cv.width, cv.height, POWER.body);
  }, [f]);
  return <canvas ref={ref} width={1080} height={1920} style={{ position: "absolute", inset: 0, width: "100%", height: "100%" }} />;
};

export const NoPain: React.FC = () => {
  const f = useCurrentFrame();
  const shot = shotAt(f / FPS);
  const on = toggles();
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <Audio src={staticFile("no-pain/sound.wav")} />
      {shot && (
        <ThreeCanvas key={shot.id} width={1080} height={1920} gl={{ antialias: false, stencil: false, preserveDrawingBuffer: true, toneMappingExposure: 1.0 }} camera={{ fov: 40, near: 0.05, far: 400 }}>
          <Inner shot={shot} />
        </ThreeCanvas>
      )}
      {/* the ending: slow fade to black on "without feeling a thing." (captions stay on top) */}
      <AbsoluteFill style={{ background: "#000", opacity: Math.min(1, Math.max(0, (f / FPS - 55.0) / 2.2)) }} />
      {on.captions && <CaptionLayer />}
    </AbsoluteFill>
  );
};
export { SHOTS };
