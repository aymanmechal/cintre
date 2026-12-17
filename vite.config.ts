import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import react from '@vitejs/plugin-react';
import type { Plugin } from 'vite';
import { defineConfig } from 'vitest/config';

// Moteur de détourage (imgly, onnxruntime, wasm de 24 Mo) : chargé seulement quand on détoure une photo.
const CUTOUT_ENGINE = /[\\/](@imgly[\\/]background-removal|onnxruntime-web)[\\/]|\/ort[.-]/;

// Écrit dist/sw.js depuis src/app/sw.js avec la liste des fichiers du build et une version
// tirée de leurs noms : un nouveau déploiement installe un nouveau cache et efface l'ancien.
function serviceWorker(): Plugin {
  return {
    name: 'cintre-service-worker',
    apply: 'build',
    generateBundle(_options, bundle) {
      const isCutoutEngine = (output: (typeof bundle)[string]) =>
        CUTOUT_ENGINE.test(output.fileName) ||
        (output.type === 'chunk' && output.moduleIds.some((id) => CUTOUT_ENGINE.test(id)));
      const files = Object.values(bundle)
        .filter((output) => output.fileName.startsWith('assets/') && !isCutoutEngine(output))
        .map((output) => output.fileName)
        .sort();
      const version = createHash('sha256').update(files.join('\n')).digest('hex').slice(0, 12);
      const source = readFileSync('src/app/sw.js', 'utf8')
        .replace("const VERSION = 'dev';", `const VERSION = '${version}';`)
        .replace('const PRECACHE_FILES = [];', `const PRECACHE_FILES = ${JSON.stringify(files)};`);
      this.emitFile({ type: 'asset', fileName: 'sw.js', source });
    },
  };
}

// Phosphor met 6 graisses dans chaque icône. L'app n'utilise jamais thin ni light :
// on les retire du build. Une icône demandée dans une graisse retirée ne s'afficherait pas.
const UNUSED_ICON_WEIGHTS = ['thin', 'light'];
const PHOSPHOR_ICON_DEFS = /[\\/]@phosphor-icons[\\/]react[\\/]dist[\\/]defs[\\/][^\\/]+\.es\.js$/;

function phosphorWeights(): Plugin {
  return {
    name: 'cintre-phosphor-weights',
    apply: 'build',
    transform(code, id) {
      if (!PHOSPHOR_ICON_DEFS.test(id)) return null;
      let result = code;
      for (const weight of UNUSED_ICON_WEIGHTS) {
        const start = result.indexOf(`  [\n    "${weight}",`);
        const end = result.indexOf('\n  ]', start);
        if (start === -1 || end === -1) this.error(`Graisse ${weight} introuvable : ${id}`);
        const after = end + '\n  ]'.length;
        result = result.slice(0, start) + result.slice(result[after] === ',' ? after + 2 : after);
      }
      return { code: result, map: null };
    },
  };
}

export default defineConfig({
  base: process.env.VITE_BASE_PATH ?? '/',
  plugins: [react(), phosphorWeights(), serviceWorker()],
  test: {
    environment: 'jsdom',
    env: { VITE_SHOW_ALL_FEATURES: 'true' },
    setupFiles: ['./src/test/setup.ts'],
    include: ['src/**/*.test.{ts,tsx}'],
    css: { modules: { classNameStrategy: 'non-scoped' } },
    restoreMocks: true,
  },
});
