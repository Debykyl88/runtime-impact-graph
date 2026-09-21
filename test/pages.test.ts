import assert from 'node:assert/strict';
import { readFile, stat } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { describe, it } from 'node:test';

const siteDirectory = fileURLToPath(new URL('../site/', import.meta.url));
const showcasePath = fileURLToPath(
  new URL('../examples/generated/neutral-showcase.json', import.meta.url),
);

interface Showcase {
  readonly nodes: readonly { readonly id: string; readonly label: string }[];
  readonly edges: readonly {
    readonly from: string;
    readonly to: string;
    readonly kind: string;
  }[];
}

describe('GitHub Pages demo', () => {
  it('renders the checked neutral showcase contract', async () => {
    const [html, showcaseText] = await Promise.all([
      readFile(`${siteDirectory}/index.html`, 'utf8'),
      readFile(showcasePath, 'utf8'),
    ]);
    const showcase = JSON.parse(showcaseText) as Showcase;

    assert.equal(showcase.nodes.length, 7);
    assert.equal(showcase.edges.length, 7);
    for (const node of showcase.nodes) {
      assert.match(html, new RegExp(`data-node="${node.id}"`, 'u'));
      assert.ok(html.includes(node.label), `missing node label: ${node.label}`);
    }
    for (const edge of showcase.edges) {
      assert.match(
        html,
        new RegExp(
          `data-from="${edge.from}"\\s+data-to="${edge.to}"\\s+data-kind="${edge.kind}"`,
          'u',
        ),
        `missing ${edge.kind} edge from ${edge.from} to ${edge.to}`,
      );
    }
  });

  it('is local-only and progressively enhanced', async () => {
    const [html, css, script, asset] = await Promise.all([
      readFile(`${siteDirectory}/index.html`, 'utf8'),
      readFile(`${siteDirectory}/styles.css`, 'utf8'),
      readFile(`${siteDirectory}/demo.js`, 'utf8'),
      stat(`${siteDirectory}/assets/signal-atlas.png`),
    ]);

    for (const content of [html, css, script]) {
      assert.doesNotMatch(content, /(?:https?:)?\/\//u);
    }
    for (const reference of html.matchAll(/(?:href|src)="([^"]+)"/gu)) {
      const path = reference[1];
      assert.ok(
        path !== undefined && (path.startsWith('./') || path.startsWith('#')),
      );
    }
    assert.ok(asset.size > 100_000);
    assert.match(html, /<noscript>/u);
    assert.match(script, /prefers-reduced-motion/u);
    assert.match(css, /prefers-reduced-motion: reduce/u);
    assert.match(html, /aria-label="Showcase timeline"/u);
    assert.match(script, /ArrowRight/u);
    assert.match(script, /ArrowLeft/u);
  });
});
