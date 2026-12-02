import { writeFile } from 'node:fs/promises';
import { sources } from './sources.mjs';
import { cached, RAW } from './lib.mjs';

const force = process.argv.includes('--force');
const log = [];
for (const s of sources) {
  try {
    const r = await cached(s.file, s.url, { force });
    log.push(`- ok ${s.id} (${r.hit ? 'cache' : `fetched ${new Date().toISOString().slice(0, 10)}`}) ${r.finalUrl ?? s.url}`);
  } catch (err) {
    log.push(`- FAILED ${s.id}: ${err.message} ${s.url}`);
  }
  console.log(log.at(-1));
}
await writeFile(`${RAW}/fetch-report.md`, `# Fetch report\n\n${log.join('\n')}\n`);
