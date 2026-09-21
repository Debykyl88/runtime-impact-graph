import assert from 'node:assert/strict';
import { access, readFile, stat } from 'node:fs/promises';
import { constants } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const output = fileURLToPath(new URL('../site-dist/', import.meta.url));
const html = await readFile(`${output}/index.html`, 'utf8');
const css = await readFile(`${output}/styles.css`, 'utf8');
const script = await readFile(`${output}/demo.js`, 'utf8');
const graph = JSON.parse(
  await readFile(`${output}/data/neutral-showcase.json`, 'utf8'),
);

for (const content of [html, css, script]) {
  assert.doesNotMatch(content, /(?:https?:)?\/\//u, 'remote URL found');
}

for (const node of graph.nodes) {
  assert.match(html, new RegExp(`data-node="${node.id}"`, 'u'));
}
for (const edge of graph.edges) {
  const signature = new RegExp(
    `data-from="${edge.from}"\\s+data-to="${edge.to}"\\s+data-kind="${edge.kind}"`,
    'u',
  );
  assert.match(
    html,
    signature,
    `missing ${edge.kind} edge from ${edge.from} to ${edge.to}`,
  );
}

for (const asset of [
  'index.html',
  'styles.css',
  'demo.js',
  'assets/favicon.svg',
  '.nojekyll',
]) {
  await access(`${output}/${asset}`, constants.R_OK);
}
assert.ok((await stat(`${output}/assets/signal-atlas.png`)).size > 100_000);
assert.match(html, /<noscript>/u);
assert.match(html, /aria-label="Showcase timeline"/u);
assert.match(
  html,
  /<title id="graph-title">Runtime Impact Graph showcase<\/title>/u,
);
assert.equal(
  spawnSync(process.execPath, ['--check', `${output}/demo.js`]).status,
  0,
);
assert.equal(
  spawnSync(process.execPath, [
    '--check',
    fileURLToPath(new URL('./preview-site.mjs', import.meta.url)),
  ]).status,
  0,
);

process.stdout.write(
  `Pages demo verified: ${String(graph.nodes.length)} nodes, ${String(graph.edges.length)} edges, local assets only.\n`,
);
