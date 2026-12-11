import {bundle} from '@remotion/bundler';
import {renderStill, selectComposition} from '@remotion/renderer';
import path from 'path';
const frames = process.argv.slice(2).map(Number);
const entry = path.resolve('src/index.js');
const serveUrl = await bundle({entryPoint: entry});
const comp = await selectComposition({serveUrl, id: process.env.CID || 'Short3D-S11-034', inputProps: {guides: true}});
for (const f of frames) {
  await renderStill({composition: comp, serveUrl, frame: f, output: `${process.env.OUT || 'out/still3d'}-${f}.png`, inputProps: {guides: true}, chromiumOptions: {gl: 'angle'}, scale: 0.5});
  console.log('ok', f);
}
