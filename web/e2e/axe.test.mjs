// Accessibility (F-004-T06): one axe pass per main route of the production build, with the harness helper
// tools/axe-routes.mjs; a serious or critical violation fails, a moderate or minor one is printed.
// Runs on the build (`npm run build:web` first): npm run test:axe. Uses the system Chrome, no browser download.
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { createServer } from 'node:http';
import { extname, join, normalize } from 'node:path';
import { after, before, test } from 'node:test';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright-core';
import { axeReport, axeRoutes } from '../../tools/axe-routes.mjs';

// The main routes (web/src/app/app.routes.ts): add a main page here when it is added there.
const ROUTES = ['/'];
const ROOT = fileURLToPath(new URL('../../dist/web/browser/', import.meta.url));
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css' };
let server;
let browser;
let origin;

before(async () => {
  // Serves the build; any path that is not a file gets index.html, as the router expects.
  server = createServer(async (request, response) => {
    const path = normalize(decodeURIComponent(new URL(request.url, 'http://x').pathname)).replace(/^(\.\.[/\\])+/, '');
    let body;
    let file = join(ROOT, path);
    try {
      body = await readFile(file);
    } catch {
      file = join(ROOT, 'index.html');
      body = await readFile(file);
    }
    response.writeHead(200, { 'content-type': TYPES[extname(file)] ?? 'application/octet-stream' });
    response.end(body);
  });
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  origin = `http://127.0.0.1:${server.address().port}`;
  browser = await chromium.launch({ channel: 'chrome' });
});

after(async () => {
  await browser?.close();
  server?.close();
});

test('@axe every main route passes axe', async () => {
  const page = await browser.newPage();
  const results = await axeRoutes(ROUTES, {
    open: async (route) => {
      await page.goto(origin + route);
      await page.waitForSelector('main h1');
    },
    evaluate: (expression) => page.evaluate(expression),
  });
  const { failed, text } = axeReport(results);
  if (text) process.stdout.write(text + '\n');
  assert.equal(failed, false, text);
});
