import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { createServer } from 'vite';

const server = await createServer({ configFile: false, optimizeDeps: { noDiscovery: true, include: [] }, server: { middlewareMode: true }, appType: 'custom' });
try {
  const { default: App } = await server.ssrLoadModule('/src/App.jsx');
  const html = renderToStaticMarkup(React.createElement(App));
  const ids = [...html.matchAll(/\bid="([^"]+)"/g)].map((match) => match[1]);
  assert.equal(new Set(ids).size, ids.length, 'Every section and control must have a unique ID.');
  for (const match of html.matchAll(/href="#([^"]+)"/g)) assert.ok(ids.includes(match[1]), `Missing anchor destination: ${match[1]}`);
  const sectionIds = ['brands','approach','about','work','reel','services','strategy','partnership','faq','insights','contact','platforms'];
  let previous = -1;
  for (const id of sectionIds) { assert.ok(ids.includes(id), `Missing required section: ${id}`); const index = ids.indexOf(id); assert.ok(index > previous, `Section out of sequence: ${id}`); previous = index; }
  assert.equal((html.match(/class="service-card"/g)||[]).length, 5, 'All five marketing services must render.');
  assert.equal((html.match(/class="campaign-card"/g)||[]).length, 5, 'All five campaign concepts must render.');
  assert.equal((html.match(/<details/g)||[]).length, 6, 'All six FAQ accordions must render.');
  assert.equal((html.match(/data-article=/g)||[]).length, 3, 'All three insight articles must render.');
  assert.equal((html.match(/name="strategy-goal"/g)||[]).length, 3, 'Visitors must be able to choose all three marketing goals.');
  assert.ok(!html.includes('Artificer'), 'Reference-brand placeholder copy must be removed.');
  assert.ok(!/[\u00c2\u00c3\ufffd]|\u00e2[\u0080-\u2122]/u.test(html), 'Rendered text must preserve UTF-8 punctuation and symbols.');
  const index = fs.readFileSync('dist/index.html','utf8');
  assert.ok(!index.includes('type="module"') && /<script defer src="\.\/assets\//.test(index), 'The hosting build must support double-click file previews.');
  assert.ok(!index.includes('crossorigin'), 'Local file previews must not require cross-origin asset requests.');
  const bundle = index.match(/<script defer src="\.\/([^"]+)"/)[1];
  new vm.Script(fs.readFileSync(path.join('dist', bundle), 'utf8'));
  for (const match of index.matchAll(/(?:src|href)="\.\/([^"?#]+)"/g)) assert.ok(fs.existsSync(path.join('dist',match[1])), `Missing production asset: ${match[1]}`);
  assert.ok(fs.statSync('dist/assets/hero-visor.png').size > 100000, 'The restored orange-visor hero must be included locally.');
  const { projects, articles, reelScenes } = await server.ssrLoadModule('/src/data/content.js');
  for (const match of html.matchAll(/data-project="([^"]+)"/g)) assert.ok(projects[match[1]], `Campaign has no detail content: ${match[1]}`);
  for (const match of html.matchAll(/data-article="([^"]+)"/g)) assert.ok(articles[match[1]], `Insight has no article content: ${match[1]}`);
  assert.equal(reelScenes.length, 5);
  console.log('PASS: React server render, section order, unique IDs, all navigation targets, 5 campaigns, 5 services, 6 FAQs, 3 articles, reel content, and production assets.');
} finally { await server.close(); }
