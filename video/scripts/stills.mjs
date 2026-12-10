// Render still per adegan (dengan garis bantu zona Shorts) untuk pemeriksaan.
import {bundle} from '@remotion/bundler';
import {renderStill, selectComposition} from '@remotion/renderer';
import fs from 'node:fs';
import path from 'node:path';

const [list, outDir, guides = '1'] = process.argv.slice(2);
const rows = fs.readFileSync(list, 'utf8').trim().split('\n').map((l) => l.split(' '));
const serveUrl = await bundle({entryPoint: path.resolve('src/index.js')});
fs.mkdirSync(outDir, {recursive: true});
for (const [id, scene, frame] of rows) {
  const comp = await selectComposition({serveUrl, id: `Short-${id}`, inputProps: {}});
  const inputProps = {...comp.defaultProps, guides: guides === '1'};
  await renderStill({serveUrl, composition: {...comp, props: inputProps}, frame: Number(frame), output: `${outDir}/${id}_${scene}.png`, inputProps, scale: 0.5});
}
console.log('selesai', rows.length);
