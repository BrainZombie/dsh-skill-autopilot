/**
 * Profile node_modules directories, active profile first.
 *
 * DSH 0.3 hosts keep third-party plugins (for example dsh-mnemon-source-skills)
 * in `<home>/profiles/<profile>/node_modules`; the old fallback only scanned the
 * `web` profile, so a linked plugin on `desktop` could not find its data source.
 */
import { existsSync, readdirSync } from 'node:fs';
import { join, resolve, sep } from 'node:path';

export function profileNodeModules(dshHome) {
    const profilesRoot = join(dshHome, 'profiles');
    let names = [];
    try {
        names = readdirSync(profilesRoot);
    } catch {
        return [];
    }
    const active = new Set();
    const normalizedRoot = resolve(profilesRoot).toLowerCase();
    for (const arg of process.argv) {
        if (typeof arg !== 'string' || arg === '') continue;
        try {
            const resolved = resolve(arg);
            const lower = resolved.toLowerCase();
            if (lower === normalizedRoot || lower.startsWith(normalizedRoot + sep)) {
                const relative = resolved.slice(resolve(profilesRoot).length + 1);
                const name = relative.split(sep)[0];
                if (name) active.add(name);
            }
        } catch {
            /* ignore malformed argv entries */
        }
    }
    const rank = (name) => (active.has(name) ? 0 : name === 'desktop' ? 1 : name === 'web' ? 2 : 3);
    return names
        .filter((name) => existsSync(join(profilesRoot, name, 'node_modules')))
        .sort((left, right) => rank(left) - rank(right) || left.localeCompare(right))
        .map((name) => join(profilesRoot, name, 'node_modules'));
}
