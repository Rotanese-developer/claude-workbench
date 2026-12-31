// Packs the whole app into one page, for use as a Claude artifact.
//   node tools/one-page.mjs personal.json out.html
// The result holds your personal answers, so keep it out of this public repository.
import fs from 'node:fs';
import { execFileSync } from 'node:child_process';
const [personal, out] = process.argv.slice(2);
if (!out) { console.error('Use: node tools/one-page.mjs personal.json out.html'); process.exit(1); }
const read = (f) => fs.readFileSync(new URL('../' + f, import.meta.url), 'utf8');
const js = execFileSync('npx', ['--yes', 'esbuild@0.28.2', new URL('../app/js/main.js', import.meta.url).pathname, '--bundle', '--format=iife', '--charset=utf8'], { encoding: 'utf8', maxBuffer: 1e8 }).replace(/<\/script/gi, '<\\/script');
const font = fs.readFileSync(new URL('../app/fonts/barlow-condensed-700.woff2', import.meta.url)).toString('base64');
const css = read('app/css/app.css').replace('../fonts/barlow-condensed-700.woff2', 'data:font/woff2;base64,' + font);
const body = read('app/index.html').match(/<!--SCREENS-->([\s\S]*)<!--\/SCREENS-->/)[1];
const data = JSON.stringify(JSON.parse(fs.readFileSync(personal, 'utf8'))).replace(/</g, '\\u003c');
fs.writeFileSync(out, `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>Claude workbench</title>
<meta name="claude:search" content="A phone-first toolkit for learning what Claude can do. It has 28 abilities with prompts to copy, a Lab of 13 projects with pitfalls and things to prepare, plain guides to artifacts and MCP servers, starter project ideas, a project finder and a prompt maker. Progress fills six tools with blue on a midnight pegboard. Also known as a prompt library or Claude cheat sheet.">
<style>${css}</style>
</head>
<body>
${body.trim()}
<script>globalThis.WORKBENCH_IN_CLAUDE=true;globalThis.WORKBENCH_PERSONAL=${data};</script>
<script>${js}</script>
</body>
</html>
`);
console.log('Wrote', out, fs.statSync(out).size, 'bytes');
