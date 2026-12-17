// Builds, checks and writes site.zip for drag-and-drop upload to Netlify. Usage: npm run zip
import { readFileSync, writeFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { relative, sep } from 'node:path';
import { deflateRawSync, crc32 } from 'node:zlib';
import { at, walk } from './lib.mjs';

for (const script of ['build.mjs', 'check.mjs']) execFileSync(process.execPath, [at('scripts', script)], { stdio: 'inherit' });

const local = [];
const central = [];
let offset = 0;
for (const file of walk(at('dist'))) {
  const name = Buffer.from(relative(at('dist'), file).split(sep).join('/'));
  const raw = readFileSync(file);
  const data = deflateRawSync(raw);
  const meta = Buffer.alloc(26); // version, flags, method, time, date, crc, sizes, name and extra length
  meta.writeUInt16LE(20, 0); meta.writeUInt16LE(0x0800, 2); meta.writeUInt16LE(8, 4);
  meta.writeUInt16LE(0x21, 8);
  meta.writeUInt32LE(crc32(raw), 10); meta.writeUInt32LE(data.length, 14); meta.writeUInt32LE(raw.length, 18);
  meta.writeUInt16LE(name.length, 22);
  local.push(Buffer.from('PK\x03\x04'), meta, name, data);
  const tail = Buffer.alloc(14); // comment length, disk, attributes, offset
  tail.writeUInt32LE(offset, 10);
  central.push(Buffer.concat([Buffer.from('PK\x01\x02\x14\x00'), meta, tail, name]));
  offset += 30 + name.length + data.length;
}
const dir = Buffer.concat(central);
const end = Buffer.alloc(22);
end.write('PK\x05\x06');
end.writeUInt16LE(central.length, 8); end.writeUInt16LE(central.length, 10);
end.writeUInt32LE(dir.length, 12); end.writeUInt32LE(offset, 16);
writeFileSync(at('site.zip'), Buffer.concat([...local, dir, end]));
console.log('Wrote site.zip. Drag it onto https://app.netlify.com/drop (or your site\'s Deploys page).');
