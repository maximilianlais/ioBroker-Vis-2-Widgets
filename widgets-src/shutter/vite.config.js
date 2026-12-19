import { defineConfig } from 'vite';
import { federation } from '@module-federation/vite';
import { moduleFederationShared } from '@iobroker/types-vis-2/modulefederation.vis.config';
import { readFileSync } from 'node:fs';

const pkg = JSON.parse(readFileSync(new URL('./package.json', import.meta.url), 'utf8'));

export default defineConfig({
    base: './',
    plugins: [
        federation({
            name: 'vis2Shutter',
            filename: 'customWidgets.js',
            exposes: {
                './ShutterWidget': './src/ShutterWidget.js',
                './translations': './src/translations.js',
            },
            shared: moduleFederationShared(pkg),
            dts: false,
        }),
    ],
    resolve: { dedupe: ['react', 'react-dom'] },
    build: { target: 'chrome89', outDir: 'widgets/vis-2-widgets-shutter' },
});
