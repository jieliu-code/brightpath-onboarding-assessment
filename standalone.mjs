import { readFile, writeFile } from 'node:fs/promises';

// Generate a single desktop-openable page from the maintained source files.
const [css, core, app] = await Promise.all(['style.css', 'core.mjs', 'app.mjs'].map(path => readFile(new URL(path, import.meta.url), 'utf8')));
const logic = core.replace(/^export /gm, '') + '\n' + app.replace(/^import \{progress,snapshot,filterTasks,taskCounts,tooltipPosition\} from '\.\/core\.mjs';\s*/, '');
if (/<\/script/i.test(logic) || /<\/style/i.test(css)) throw new Error('Embedded source contains an HTML closing tag');
const html = `<!doctype html>\n<html lang="en"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>BrightPath Onboarding</title><style>${css}</style></head><body><div id="app"><p>Loading BrightPath…</p></div><script>${logic}</script></body></html>\n`;
await writeFile(new URL('./index.html', import.meta.url), html);
console.log('Generated standalone index.html');
