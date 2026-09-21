import { cp, mkdir, rm, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../', import.meta.url));
const source = fileURLToPath(new URL('../site/', import.meta.url));
const output = fileURLToPath(new URL('../site-dist/', import.meta.url));
const showcase = fileURLToPath(
  new URL('../examples/generated/neutral-showcase.json', import.meta.url),
);

await rm(output, { recursive: true, force: true });
await cp(source, output, { recursive: true });
await mkdir(`${output}/data`, { recursive: true });
await cp(showcase, `${output}/data/neutral-showcase.json`);
await writeFile(`${output}/.nojekyll`, '', 'utf8');

process.stdout.write(
  `Built the static Pages demo from ${source.replace(root, '')} into ${output.replace(root, '')}.\n`,
);
