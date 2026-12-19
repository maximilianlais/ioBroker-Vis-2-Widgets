const { deleteFoldersRecursive, buildReact, npmInstall, copyFiles } = require('@iobroker/build-tools');

const target = 'widgets/vis-2-widgets-thermostat/';

function copyAllFiles() {
    copyFiles(['src-widgets/build/**/*', '!src-widgets/build/index.html'], target);
    copyFiles(['img/**/*'], `${target}img/`);
}

if (process.argv.includes('--copy-files')) {
    copyAllFiles();
} else {
    deleteFoldersRecursive('widgets');
    deleteFoldersRecursive('src-widgets/build');
    npmInstall('src-widgets')
        .then(() => buildReact(`${__dirname}/src-widgets`, { rootDir: __dirname, vite: true }))
        .then(() => copyAllFiles())
        .catch(e => {
            console.error(e);
            process.exit(1);
        });
}
