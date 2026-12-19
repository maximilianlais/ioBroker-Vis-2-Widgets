import react from '@vitejs/plugin-react';
import commonjs from 'vite-plugin-commonjs';
import { federation } from '@module-federation/vite';
import { moduleFederationShared } from '@iobroker/types-vis-2/modulefederation.vis.config';
import { readFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vite';

const root = dirname(fileURLToPath(import.meta.url));
const packageJson = JSON.parse(readFileSync(resolve(root, '../package.json'), 'utf8'));

export default defineConfig({
    root,
    plugins: [
        federation({
            manifest: true,
            name: 'vis2Lichtschalter',
            filename: 'customWidgets.js',
            exposes: {
                './RelativeSwitch': './src/RelativeSwitch.tsx',
                './translations': './src/translations',
            },
            remotes: {},
            shared: moduleFederationShared(packageJson),
            dts: false,
        }),
        react(),
        commonjs(),
    ],
    base: './',
    resolve: {
        dedupe: ['react', 'react-dom'],
    },
    build: {
        target: 'chrome89',
        outDir: resolve(root, '../widgets/lichtschalter'),
        emptyOutDir: true,
    },
});
