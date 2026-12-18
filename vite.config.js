import { federation } from '@module-federation/vite';
import { moduleFederationShared } from '@iobroker/types-vis-2/modulefederation.vis.config';
import { readFileSync } from 'node:fs';

const pack = JSON.parse(readFileSync(new URL('./package.json', import.meta.url)));

export default {
    plugins: [
        federation({
            name: 'vis2Messwert',
            filename: 'customWidgets.js',
            exposes: {
                './Messwert': './src/Messwert.jsx',
                './translations': './src/translations.js',
            },
            shared: moduleFederationShared(pack),
            dts: false,
        }),
    ],
    base: './',
    resolve: { dedupe: ['react', 'react-dom'] },
    build: {
        target: 'chrome89',
        outDir: 'widgets/vis-2-widgets-messwert',
        rollupOptions: { input: 'src/entry.js' },
    },
};
