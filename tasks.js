import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';

const root = path.dirname(new URL(import.meta.url).pathname);

function run(command, args, cwd) {
    const result = spawnSync(command, args, {
        cwd,
        stdio: 'inherit',
        env: process.env,
    });
    if (result.status !== 0) {
        throw new Error(`${command} ${args.join(' ')} failed with status ${result.status}`);
    }
}

function copyWidget(source, target) {
    fs.rmSync(path.join(root, target), { recursive: true, force: true });
    fs.cpSync(path.join(root, source), path.join(root, target), { recursive: true });
}

const widgets = [
    ['shutter', 'npm', ['run', 'build'], 'widgets/vis-2-widgets-shutter', 'widgets/vis-2-widgets-shutter'],
    ['thermostat', 'npm', ['run', 'build'], 'widgets/vis-2-widgets-thermostat', 'widgets/vis-2-widgets-thermostat'],
    ['messwert', 'npm', ['run', 'build'], 'widgets/vis-2-widgets-messwert', 'widgets/vis-2-widgets-messwert'],
    ['lichtschalter', 'npm', ['run', 'build'], 'widgets/lichtschalter', 'widgets/lichtschalter'],
];

fs.rmSync(path.join(root, 'widgets'), { recursive: true, force: true });

for (const [name, command, args, source, target] of widgets) {
    const cwd = path.join(root, 'widgets-src', name);
    run('npm', ['ci'], cwd);
    run(command, args, cwd);
    copyWidget(`widgets-src/${name}/${source}`, target);
}
