import fs from 'node:fs';
import vm from 'node:vm';

const filename = 'dist/index.html';
let html = fs.readFileSync(filename, 'utf8');
const entry = html.match(/<script\b[^>]*\bsrc="([^"]+)"[^>]*><\/script>/);
if (!entry) throw new Error('The production React entry script was not found.');
const scriptPath = 'dist/' + entry[1].replace(/^\.\//, '');
// Parse as a classic script before removing type=module. This rejects any
// accidental future ESM-only output instead of shipping a broken file preview.
new vm.Script(fs.readFileSync(scriptPath, 'utf8'), { filename: scriptPath });
html = html.replace(/<script\b[^>]*\bsrc="([^"]+)"[^>]*><\/script>/, '<script defer src="$1"></script>');
html = html.replace(/\s+crossorigin(?:="[^"]*")?/g, '');
const start = html.indexOf('<div id="root">');
const end = html.indexOf('</body>');
if (start < 0 || end < 0) throw new Error('The production root element was not found.');
const bootMark = '<div aria-hidden="true" style="position:fixed;inset:0;background:radial-gradient(ellipse at 50% 42%,#24170e,#08090a 60%);display:grid;place-items:center"><svg viewBox="0 0 160 160" width="100" height="100" fill="none" style="opacity:.85"><circle cx="80" cy="80" r="72" stroke="#ff68252b" stroke-width=".6"/><g stroke="#f1e7dc" stroke-width="4"><path d="M80 65V17M80 95v48M65 80H17M95 80h48M69 69 35 35M91 91l34 34M69 91l-34 34M91 69l34-34"/></g><circle cx="80" cy="80" r="4" fill="#ff601f"/></svg></div>';
html = html.slice(0, start) + '<div id="root">' + bootMark + '</div>\n<noscript>This website needs JavaScript enabled to display its React components.</noscript>\n' + html.slice(end);
fs.writeFileSync(filename, html, 'utf8');
console.log('Prepared a classic React bundle that works over HTTP and from file://.');
