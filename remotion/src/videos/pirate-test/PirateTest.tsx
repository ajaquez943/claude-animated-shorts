// "Pirate World" detail test: one 5 s storm shot at 1440 x 2560, same post chain as the episodes.
import React, { useLayoutEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { AbsoluteFill, Audio, staticFile, useCurrentFrame } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import { EffectComposer } from "@react-three/postprocessing";
import { BlendFunction, BloomEffect, ToneMappingEffect, ToneMappingMode } from "postprocessing";
import { InkPass, NOINK, noInkFallback } from "../no-pain/ink";
import { LensBlur } from "../no-pain/lensblur";
import { GradeEffect, GRADES } from "../no-pain/grade";
import { Caption, captionAt, drawCaption } from "../no-pain/captions";
import caps from "./captions.json";
import { pirateScene, STORM } from "./scene";

export const PT_W = 1440, PT_H = 2560, PT_FPS = 30, PT_TOTAL = 150;
const CAPS = caps as Caption[];
const flashRef = { v: 0 };
const fwd = new THREE.Vector3(), fpt = new THREE.Vector3();

const makeBloom = () => {
  const b = new BloomEffect({ blendFunction: BlendFunction.ADD, intensity: 0.7, luminanceThreshold: 1.0, luminanceSmoothing: 0.2, mipmapBlur: true, levels: 7, radius: 0.65 });
  const mip = b.mipmapBlurPass, setSize = mip.setSize.bind(mip);
  mip.setSize = (w: number, h: number) => setSize(Math.round((PT_H * w) / Math.max(h, 1)), PT_H);
  return b;
};

const Inner: React.FC = () => {
  const f = useCurrentFrame();
  const { camera, scene } = useThree();
  const set = useMemo(() => pirateScene(), []);
  const fx = useMemo(() => ({
    ink: new InkPass(scene, camera as THREE.PerspectiveCamera),
    lens: new LensBlur({ maxCoC: 30, nearScale: 1.2 }),
    bloom: makeBloom(),
    tone: new ToneMappingEffect({ mode: ToneMappingMode.NEUTRAL }),
    grade: new GradeEffect(GRADES.golden, 1),
  }), [camera, scene]);
  const post = useMemo(() => (
    <EffectComposer multisampling={4}>
      <primitive object={fx.ink} dispose={null} />
      <primitive object={fx.lens.pre} dispose={null} />
      <primitive object={fx.lens.main} dispose={null} />
      <primitive object={fx.bloom} dispose={null} />
      <primitive object={fx.tone} dispose={null} />
      <primitive object={fx.grade} dispose={null} />
    </EffectComposer>
  ), [fx]);
  const T = f / PT_FPS;
  const c = set.update(T, T);
  const cam = camera as THREE.PerspectiveCamera;
  cam.layers.enable(NOINK);
  cam.fov = c.fov ?? 40; cam.near = 0.05; cam.far = 400; cam.updateProjectionMatrix();
  cam.position.set(...c.pos); cam.up.set(0, 1, 0); cam.lookAt(...c.look); cam.updateMatrixWorld();
  noInkFallback(set.root);
  cam.getWorldDirection(fwd); fpt.set(...c.look);
  fx.lens.focus = Math.max(0.2, c.focus ?? fpt.sub(cam.position).dot(fwd));
  fx.lens.cInf = c.cInf ?? 0;
  fx.grade.set(GRADES[set.light]); fx.grade.amount = 1;
  flashRef.v = c.flash ?? 0;
  scene.background = new THREE.Color(set.bg);
  scene.fog = set.fog;
  return (<><primitive object={set.root} dispose={null} />{post}</>);
};

const CaptionLayer: React.FC = () => {
  const f = useCurrentFrame();
  const ref = useRef<HTMLCanvasElement>(null);
  useLayoutEffect(() => {
    const cv = ref.current!, g = cv.getContext("2d")!;
    g.clearRect(0, 0, cv.width, cv.height);
    const T = f / PT_FPS, c = captionAt(CAPS, T);
    if (c) drawCaption(g, c, T, cv.width, cv.height, STORM);
  }, [f]);
  return <canvas ref={ref} width={PT_W} height={PT_H} style={{ position: "absolute", inset: 0, width: "100%", height: "100%" }} />;
};
const FlashLayer: React.FC = () => {
  const f = useCurrentFrame();
  const ref = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => { if (ref.current) ref.current.style.opacity = String(flashRef.v); }, [f]);
  return <div ref={ref} style={{ position: "absolute", inset: 0, background: "#eaf6ff", opacity: 0 }} />;
};

export const PirateTest: React.FC = () => (
  <AbsoluteFill style={{ background: "#000" }}>
    <Audio src={staticFile("pirate-test/sound.wav")} />
    <ThreeCanvas width={PT_W} height={PT_H} gl={{ antialias: false, stencil: false, preserveDrawingBuffer: true }} camera={{ fov: 40, near: 0.05, far: 400 }}>
      <Inner />
    </ThreeCanvas>
    <FlashLayer />
    <CaptionLayer />
  </AbsoluteFill>
);
