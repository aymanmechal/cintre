import { describe, expect, it } from 'vitest';

// Liens permis d'une feature vers une autre. Tout autre lien passe par entities ou shared.
const ALLOWED_FEATURE_LINKS: Record<string, readonly string[]> = {
  home: ['demo', 'weather'],
  lookbook: ['outfits'],
  outfits: ['sharing'],
  'piece-form': ['auth', 'shops'],
  sharing: ['auth'],
  stylist: ['auth', 'outfits'],
  suitcase: ['weather'],
  sync: ['auth', 'backup'],
  weather: ['outfits'],
};

const featureSources = import.meta.glob<string>(
  ['/src/features/**/*.{ts,tsx}', '!/src/features/**/*.test.{ts,tsx}'],
  { query: '?raw', import: 'default', eager: true },
);

const RELATIVE_IMPORT = /(?:from|import)\s*\(?\s*'(\.{1,2}\/[^']+)'/g;

function featureOf(path: string): string | undefined {
  return /^\/src\/features\/([^/]+)\//.exec(path)?.[1];
}

function resolvePath(file: string, specifier: string): string {
  const parts = file.split('/').slice(0, -1);
  for (const part of specifier.split('/')) {
    if (part === '..') parts.pop();
    else if (part !== '.') parts.push(part);
  }
  return `${parts.join('/')}/`;
}

function listFeatureLinks(): Map<string, Set<string>> {
  const links = new Map<string, Set<string>>();
  for (const [file, source] of Object.entries(featureSources)) {
    const feature = featureOf(file);
    for (const [, specifier] of source.matchAll(RELATIVE_IMPORT)) {
      const target = featureOf(resolvePath(file, specifier));
      if (!feature || !target || target === feature) continue;
      links.set(feature, (links.get(feature) ?? new Set()).add(target));
    }
  }
  return links;
}

function findCycle(graph: Record<string, readonly string[]>): string[] | null {
  const done = new Set<string>();
  function visit(node: string, path: string[]): string[] | null {
    if (path.includes(node)) return [...path, node];
    if (done.has(node)) return null;
    for (const next of graph[node] ?? []) {
      const cycle = visit(next, [...path, node]);
      if (cycle) return cycle;
    }
    done.add(node);
    return null;
  }
  for (const node of Object.keys(graph)) {
    const cycle = visit(node, []);
    if (cycle) return cycle;
  }
  return null;
}

describe('liens entre features', () => {
  const links = listFeatureLinks();

  it("n'importe une autre feature que si le lien est permis", () => {
    const actual = Object.fromEntries(
      [...links].map(([feature, targets]) => [feature, [...targets].toSorted()]),
    );
    expect(actual).toEqual(ALLOWED_FEATURE_LINKS);
  });

  it('ne forme aucune boucle', () => {
    expect(findCycle(ALLOWED_FEATURE_LINKS)).toBeNull();
  });
});
