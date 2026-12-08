// node scripts/stills.mjs OUT_DIR scale frame1 frame2 ...  -> OUT_DIR/f<frame>.png (one bundle, many stills)
import { bundle } from "@remotion/bundler";
import { renderStill, selectComposition } from "@remotion/renderer";
import path from "node:path";
const [out, scale, ...frames] = process.argv.slice(2);
const serveUrl = await bundle({ entryPoint: path.resolve("src/index.ts") });
const inputProps = process.env.PROPS ? JSON.parse(process.env.PROPS) : {};
const opts = { serveUrl, browserExecutable: "/opt/pw-browsers/chromium", chromiumOptions: { gl: "swangle" }, logLevel: "error" };
const composition = await selectComposition({ ...opts, id: process.env.COMP ?? "NoPain", inputProps });
for (const f of frames) {
  await renderStill({ ...opts, composition, frame: Number(f), output: path.join(out, `f${f}.png`), scale: Number(scale), inputProps });
  console.log("frame", f);
}
