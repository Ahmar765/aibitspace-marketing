import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { spawn } from 'node:child_process';
import { preview } from 'vite';

// Uses Chromium's debugging protocol and Node's built-in WebSocket. No extra
// browser automation dependencies are needed. Build the site before running.
const candidates = [
  process.env.CHROME_PATH,
  'C:/Program Files/Google/Chrome/Application/chrome.exe',
  'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  '/usr/bin/chromium', '/usr/bin/chromium-browser', '/usr/bin/google-chrome',
].filter(Boolean);
let executable;
for (const candidate of candidates) {
  if (await fs.access(candidate).then(() => true, () => false)) { executable = candidate; break; }
}
if (!executable) throw new Error('Install Chrome/Chromium/Edge or set CHROME_PATH to its executable.');
await fs.access('dist/index.html');
const output = path.resolve('docs/screenshots');
await fs.mkdir(output, { recursive: true });
const server = await preview({ configFile: false, base: './', preview: { host: '127.0.0.1', port: 0, open: false } });
const profile = await fs.mkdtemp(path.join(os.tmpdir(), 'aibitspace-capture-'));
const address = server.httpServer.address();
const base = `http://127.0.0.1:${address.port}`;
const browser = spawn(executable, [
  '--headless=new', '--disable-gpu', '--no-first-run', '--no-default-browser-check',
  '--no-sandbox', '--disable-extensions', '--disable-background-networking',
  '--remote-debugging-port=0', `--user-data-dir=${profile}`, 'about:blank',
], { stdio: ['ignore', 'ignore', 'pipe'], windowsHide: true });
const pause = ms => new Promise(resolve => setTimeout(resolve, ms));
let browserLog = '';
browser.stderr.on('data', chunk => { browserLog = (browserLog + chunk).slice(-6000); });
let socket;
try {
  const endpoint = await new Promise((resolve, reject) => {
    let stderr = '';
    const timeout = setTimeout(() => reject(new Error('Chromium did not start within 20 seconds.')), 20000);
    browser.once('error', error => { clearTimeout(timeout); reject(error); });
    browser.once('exit', code => { clearTimeout(timeout); reject(new Error(`Chromium exited with code ${code}.`)); });
    browser.stderr.on('data', chunk => {
      stderr += chunk;
      const match = stderr.match(/DevTools listening on (ws:\/\/[^\s]+)/);
      if (match) { clearTimeout(timeout); resolve(match[1]); }
    });
  });
  socket = new WebSocket(endpoint);
  await new Promise((resolve, reject) => {
    socket.addEventListener('open', resolve, { once: true });
    socket.addEventListener('error', reject, { once: true });
  });
  let next = 0;
  const pending = new Map();
  const errors = [];
  socket.addEventListener('message', ({ data }) => {
    const message = JSON.parse(data);
    if (message.method === 'Runtime.exceptionThrown') errors.push(message.params.exceptionDetails.text);
    const task = pending.get(message.id);
    if (task) {
      pending.delete(message.id); clearTimeout(task.timeout);
      if (message.error) task.reject(new Error(message.error.message)); else task.resolve(message.result);
    }
  });
  function send(method, params = {}, sessionId) {
    return new Promise((resolve, reject) => {
      const id = ++next;
      const timeout = setTimeout(() => { pending.delete(id); reject(new Error(`Timed out: ${method}`)); }, 30000);
      pending.set(id, { resolve, reject, timeout });
      socket.send(JSON.stringify({ id, method, params, ...(sessionId ? { sessionId } : {}) }));
    });
  }
  const { targetId } = await send('Target.createTarget', { url: 'about:blank' });
  const { sessionId } = await send('Target.attachToTarget', { targetId, flatten: true });
  const command = (method, params) => send(method, params, sessionId);
  await command('Page.enable');
  await command('Runtime.enable');
  const evaluate = async expression => {
    const response = await command('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true });
    if (response.exceptionDetails) throw new Error(response.exceptionDetails.text);
    return response.result.value;
  };
  async function until(expression, message) {
    for (let i = 0; i < 100; i++) {
      if (await evaluate(expression)) return;
      await pause(100);
    }
    throw new Error(message);
  }
  async function load(width, height, mobile = false) {
    await command('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: 1, mobile });
    await command('Emulation.setTouchEmulationEnabled', { enabled: mobile });
    await command('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'reduce' }] });
    await command('Page.navigate', { url: base });
    await until("document.querySelector('.hero h1') && !document.body.classList.contains('intro-active')", 'Website introduction did not finish.');
    await evaluate('Promise.race([document.fonts.ready, new Promise(resolve => setTimeout(resolve, 8000))]).then(() => true)');
    await pause(250);
    assert.equal(await evaluate('document.documentElement.scrollWidth <= innerWidth'), true, `Horizontal overflow at ${width}px.`);
  }
  async function capture(filename, selector) {
    await evaluate(`document.querySelector(${JSON.stringify(selector)}).scrollIntoView({block:'start',behavior:'instant'})`);
    await pause(250);
    await evaluate(`Promise.race([Promise.all([...document.querySelectorAll(${JSON.stringify(selector + ' img')})].map(image => image.decode().catch(() => {}))), new Promise(resolve => setTimeout(resolve, 10000))]).then(() => true)`);
    const { data } = await command('Page.captureScreenshot', { format: 'png', captureBeyondViewport: false });
    await fs.writeFile(path.join(output, filename), Buffer.from(data, 'base64'));
    console.log(`Saved docs/screenshots/${filename}`);
  }
  await load(1440, 1000);
  await capture('hero-desktop.png', '#home');
  await evaluate("document.querySelector('#work').scrollIntoView({block:'start',behavior:'instant'}); document.querySelector('[data-project=aurelia]').click()");
  await until("document.querySelector('.content-dialog').open", 'Campaign dialog did not open.');
  await capture('work-desktop.png', '.content-dialog');
  await evaluate("document.querySelector('.content-dialog .dialog-close').click()");
  await capture('strategy-desktop.png', '#strategy');
  await capture('contact-desktop.png', '#contact');

  // Confirm that captured pages are interactive, with no real inquiries sent.
  await evaluate("document.querySelector('input[value=brand]').click(); document.querySelector('.strategy-discuss').click()");
  await until("document.querySelector('[name=service]').value === 'Brand Strategy & Identity'", 'Strategy selection did not reach the inquiry form.');
  await evaluate("document.querySelector('#faq summary').click()");
  assert.equal(await evaluate("document.querySelector('#faq details').open"), true, 'FAQ did not expand.');
  await load(390, 844, true);
  await capture('hero-mobile.png', '#home');
  await capture('strategy-mobile.png', '#strategy');
  assert.deepEqual(errors, [], 'The website raised browser exceptions.');
  console.log('PASS: desktop/mobile rendering, no horizontal overflow, campaign dialog, strategy handoff, FAQ, and no browser exceptions.');
} catch (error) {
  if (browserLog) console.error(browserLog);
  throw error;
} finally {
  if (socket?.readyState === WebSocket.OPEN) socket.close();
  browser.kill();
  await new Promise(resolve => server.httpServer.close(resolve));
  // Chromium can take a moment to release its temporary profile on Windows.
  for (let attempt = 0; attempt < 10; attempt++) {
    try { await fs.rm(profile, { recursive: true, force: true }); break; }
    catch { await pause(200); }
  }
}
