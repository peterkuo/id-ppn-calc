import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync, readdirSync } from 'node:fs';
import { createRequire } from 'node:module';
import { runInNewContext } from 'node:vm';
import { fixedHTML } from './history.mjs';
import { offlineHTML } from './offline.mjs';
import { isAllowedPreviewFile } from './preview.mjs';
import { validateDirectoryNames } from './directory-names.mjs';

const { messages, detectLanguage } = createRequire(import.meta.url)('../locales.js');
const calc = createRequire(import.meta.url)('../calc.js');
const read = file => readFileSync(file, 'utf8').replaceAll('\r\n', '\n');

test('manual update instructions require a visible update control', () => {
  const page = read('index.html');
  assert.match(page, /id="update"[^>]*hidden[^>]*>[^<]*<\/button>\s*<p data-text="browserUpdates"/);
  assert.match(read('style.css'), /#update\[hidden\]\s*\{\s*display:\s*none/);
  assert.match(page, /id="offline"[\s\S]*?<\/a>\s*<p data-text="downloadHelp"/);
  assert.doesNotMatch(read('offline.html'), /data-text="(?:updates|browserUpdates|downloadHelp)"/);
});

test('(A)-class ID-only id + en languages, complete labels and primary language fallback', () => {
  assert.deepEqual(Object.keys(messages).sort(), ['en', 'id']);
  for (const [lang, t] of Object.entries(messages)) {
    assert.equal(detectLanguage([lang]), lang);
    for (const field of Object.keys(messages.en)) assert.ok(t[field]?.trim(), lang + ' ' + field);
    for (const [, field] of read('index.html').matchAll(/data-text="([^"]+)"/g)) assert.ok(t[field], lang + ' ' + field);
  }
  assert.equal(detectLanguage(['id-ID', 'en-US']), 'id');
  assert.equal(detectLanguage(['en-GB', 'id']), 'en');
  assert.equal(detectLanguage(['pl-PL', 'id']), 'en');
  assert.equal(detectLanguage(['zh-TW', 'id']), 'en');
  assert.equal(detectLanguage([], 'id'), 'id');
});

test('PPN calculation engine accuracy across 11% general DPP 11/12, 12% luxury, incl/excl split & edge bounds', () => {
  // General goods exclusive: 1,000,000 -> DPP Nilai Lain = 916,667, PPN = 110,000, Total = 1,110,000
  const genExcl = calc.calculatePpn({ amount: 1000000, mode: 'excl', category: 'general', rounding: 'round' });
  assert.equal(genExcl.base, 1000000);
  assert.equal(genExcl.dpp, 916667);
  assert.equal(genExcl.ppn, 110000);
  assert.equal(genExcl.total, 1110000);
  assert.equal(genExcl.alt.ppn, 120000);
  assert.equal(genExcl.alt.ppnDelta, 10000);

  // Luxury goods exclusive (PPnBM): 1,000,000 -> Full DPP = 1,000,000, PPN = 120,000, Total = 1,120,000
  const luxExcl = calc.calculatePpn({ amount: 1000000, mode: 'excl', category: 'luxury', rounding: 'round' });
  assert.equal(luxExcl.base, 1000000);
  assert.equal(luxExcl.dpp, 1000000);
  assert.equal(luxExcl.ppn, 120000);
  assert.equal(luxExcl.total, 1120000);
  assert.equal(luxExcl.alt.ppnDelta, -10000);

  // General goods inclusive split: 1,110,000 -> Base = 1,000,000, PPN = 110,000
  const genIncl = calc.calculatePpn({ amount: 1110000, mode: 'incl', category: 'general', rounding: 'round' });
  assert.equal(genIncl.base, 1000000);
  assert.equal(genIncl.ppn, 110000);
  assert.equal(genIncl.base + genIncl.ppn, genIncl.total);

  // Luxury goods inclusive split: 1,120,000 -> Base = 1,000,000, PPN = 120,000
  const luxIncl = calc.calculatePpn({ amount: 1120000, mode: 'incl', category: 'luxury', rounding: 'round' });
  assert.equal(luxIncl.base, 1000000);
  assert.equal(luxIncl.ppn, 120000);
  assert.equal(luxIncl.base + luxIncl.ppn, luxIncl.total);

  // Rounding check: 100,000 inclusive general -> raw PPN = 9,909.909...
  const roundMode = calc.calculatePpn({ amount: 100000, mode: 'incl', category: 'general', rounding: 'round' });
  const floorMode = calc.calculatePpn({ amount: 100000, mode: 'incl', category: 'general', rounding: 'floor' });
  assert.equal(roundMode.ppn, 9910);
  assert.equal(roundMode.base, 90090);
  assert.equal(floorMode.ppn, 9909);
  assert.equal(floorMode.base, 90091);

  // Zero and invalid input bounds
  const zero = calc.calculatePpn({ amount: 0, mode: 'incl', category: 'general' });
  assert.equal(zero.base, 0);
  assert.equal(zero.dpp, 0);
  assert.equal(zero.ppn, 0);
  assert.equal(zero.total, 0);
  const neg = calc.calculatePpn({ amount: -500, mode: 'bad', category: 'bad', rounding: 'bad' });
  assert.equal(neg.base, 0);
  assert.equal(neg.config.mode, 'excl');
  assert.equal(neg.config.category, 'general');
  assert.equal(neg.config.rounding, 'round');

  // Exact BigInt HALF_UP fix at 50 + 100k (fixes legacy IEEE-754 0.12*(11/12)=0.10999999999999999)
  const half50 = calc.calculatePpn({ amount: 50, mode: 'excl', category: 'general', rounding: 'round' });
  assert.equal(half50.dpp, 46);
  assert.equal(half50.ppn, 6);
  assert.equal(half50.total, 56);
  assert.equal(half50.effectiveRate, 0.11);
  assert.equal(half50.alt.ppnDelta, 0);
});

test('LAW_META parity, reviewDue threshold, strict draft validation, and lossless v1<->v2 storage migration', () => {
  const desc = JSON.parse(read('tools/calculator-kit/descriptor.json'));
  assert.equal(calc.LAW_META.region, desc.LAW_META.region);
  assert.equal(calc.LAW_META.taxYear, desc.LAW_META.taxYear);
  assert.equal(calc.LAW_META.effectiveFrom, desc.LAW_META.effectiveFrom);
  assert.equal(calc.LAW_META.effectiveTo, desc.LAW_META.effectiveTo);
  assert.equal(calc.LAW_META.reviewDue, desc.LAW_META.reviewDue);
  assert.equal(calc.LAW_META.authority, desc.LAW_META.authority);
  assert.equal(calc.LAW_META.officialUrl, desc.LAW_META.officialUrl);
  assert.equal(calc.getReviewNotice(new Date('2026-12-31T12:00:00Z')).due, false);
  assert.equal(calc.getReviewNotice(new Date('2027-01-01T00:00:00+07:00')).due, false);
  assert.equal(calc.getReviewNotice(new Date('2027-01-02T00:00:00+07:00')).due, true);

  assert.deepEqual(calc.parseAmountDraft('1000000'), { ok: true, reason: null, value: 1000000 });
  assert.deepEqual(calc.parseAmountDraft('1,000,000'), { ok: true, reason: null, value: 1000000 });
  assert.deepEqual(calc.parseAmountDraft('0'), { ok: true, reason: null, value: 0 });
  assert.equal(calc.parseAmountDraft('').reason, 'empty');
  assert.equal(calc.parseAmountDraft('-1').reason, 'negative');
  assert.equal(calc.parseAmountDraft('100.5').reason, 'decimal');
  assert.equal(calc.parseAmountDraft('1,2,3').reason, 'invalid');
  assert.equal(calc.parseAmountDraft('1e5').reason, 'invalid');
  assert.equal(calc.parseAmountDraft('1000000000000001').reason, 'range');
  assert.equal(calc.parseAmountDraft('', { badInput: true }).reason, 'invalid');

  // Memory adapter test: v1 -> v2 -> edit -> rollback -> edit v1 -> re-upgrade v2
  const map = new Map([[calc.STORAGE_KEYS.stateV1, JSON.stringify({ schemaVersion: 1, amount: 500000, mode: 'incl', category: 'luxury', rounding: 'floor' })]]);
  const adapter = {
    get: k => (map.has(k) ? map.get(k) : null),
    set: (k, v) => { map.set(String(k), String(v)); return true; },
    remove: k => { map.delete(k); return true; }
  };
  const store1 = calc.createStateStorage(adapter);
  const loaded = store1.load();
  assert.equal(loaded.status, 'migrated-v1-to-v2');
  assert.deepEqual(loaded.state, { schemaVersion: 2, amount: '500000', mode: 'incl', category: 'luxury', rounding: 'floor' });
  const saved = store1.save({ schemaVersion: 2, amount: '2500000', mode: 'excl', category: 'general', rounding: 'round' });
  assert.equal(saved.saved, true);
  assert.equal(saved.mirrorSaved, true);
  // Simulate rollback to legacy v1 editing stateV1
  map.set(calc.STORAGE_KEYS.stateV1, JSON.stringify({ schemaVersion: 1, amount: 750000, mode: 'incl', category: 'general', rounding: 'floor' }));
  const store2 = calc.createStateStorage(adapter);
  const reloaded = store2.load();
  assert.equal(reloaded.status, 'reupgraded-modified-v1');
  assert.deepEqual(reloaded.state, { schemaVersion: 2, amount: '750000', mode: 'incl', category: 'general', rounding: 'floor' });
});

test('one portable file with same version, full license, and dual traffic-flow links in Help', () => {
  const html = read('offline.html');
  assert.equal(html, offlineHTML(), 'Rebuild with node tools/offline.mjs');
  assert.ok(html.includes(read('LICENSE').trimEnd()));
  assert.match(read('version.js').trim(), /^const RELEASE = 'v(?:\d{3}|[1-9]\d{3,})';$/);
  assert.ok(html.includes(read('version.js').trim()));
  const stripped = html
    .replace(/<a id="moreApps" href="https:\/\/peterkuo\.github\.io\/webApps\/" target="_blank" rel="noopener noreferrer" data-text="moreApps">[^<]*<\/a>/g, '')
    .replace(/<a id="feedback" href="https:\/\/peterkuo\.github\.io\/webApps\/feedback\/\?[^"]*" target="_blank" rel="noopener noreferrer" data-text="feedback">[^<]*<\/a>/g, '');
  assert.doesNotMatch(stripped, /(?:href|src)\s*=|goatcounter|google-site-verification/i);
  assert.match(html, /id="moreApps" href="https:\/\/peterkuo\.github\.io\/webApps\/" target="_blank" rel="noopener noreferrer"/);
  assert.match(html, /id="feedback" href="https:\/\/peterkuo\.github\.io\/webApps\/feedback\/\?app=id-ppn-calc&amp;lang=en"/);
  assert.match(read('index.html'), /<dialog\b[^>]*aria-labelledby="guide"[\s\S]*?id="share"[\s\S]*?id="moreApps"[\s\S]*?<\/dialog>/);
  assert.doesNotMatch(read('index.html').replace(/<dialog\b[\s\S]*?<\/dialog>/, ''), /id="moreApps"|id="share"|https:\/\/peterkuo\.github\.io\/webApps\//);
  assert.doesNotMatch(read('style.css'), /@import\b|url\(/i);
  assert.match(read('index.html'), /href="\.\/offline\.html" download=/);
});

test('keyboard shortcuts trigger the download link', () => {
  let keydown, calls = 0;
  runInNewContext(read('download.js'), { document: {
    addEventListener(type, fn) { if (type === 'keydown') keydown = fn; },
    getElementById(id) { assert.equal(id, 'offline'); return { click() { calls++; } }; }
  } });
  for (const [ctrlKey, metaKey] of [[false, true], [true, false], [false, false]]) {
    keydown({ ctrlKey, metaKey, key: 's', cancelable: true, preventDefault() {} });
  }
  assert.equal(calls, 2);
});

test('cache and home screen assets are local', () => {
  const files = new Set();
  const self = { registration: { scope: 'https://example.org/project/' }, addEventListener() {} };
  runInNewContext(read('sw.js') + '\nfor (const f of files) seen.add(f);',
    { self, seen: files, importScripts() {}, RELEASE: 'test' });
  for (const f of files) assert.ok(f.startsWith('./') && existsSync(f), f);
  for (const [, url] of read('index.html').matchAll(/(?:href|src)="(\.\/[^"]+)"/g)) assert.ok(files.has(url), url);
  const manifest = JSON.parse(read('manifest.webmanifest'));
  assert.equal(manifest.scope, './');
  assert.equal(manifest.start_url, './');
  for (const icon of manifest.icons) assert.ok(files.has(icon.src), icon.src);
});

test('Help distinguishes browser and installed updates from fixed offline files', () => {
  const page = read('index.html');
  const file = read('offline.html');
  assert.match(page, /id="update".*data-text="checkUpdate"/);
  assert.match(page, /id="update"[\s\S]*?data-text="browserUpdates"[\s\S]*?id="offline"[\s\S]*?data-text="downloadHelp"/);
  assert.match(file, /data-text="fixedVersion"/);
  assert.doesNotMatch(file, /data-text="updates"|serviceWorker|location\.reload|id="offline"|id="update"|\bfetch\(/);
  for (const t of Object.values(messages)) {
    for (const key of ['checking', 'latest', 'updated', 'updateFailed', 'checkUpdate']) assert.ok(t[key]?.trim());
    assert.ok(t.updates.includes(t.checkUpdate) && t.downloadHelp.includes('HTML'));
    assert.ok(t.updates && t.browserUpdates && t.updates !== t.browserUpdates && t.fixedVersion.includes('HTML'));
  }
  assert.match(page, /<dialog\b(?:(?!<\/dialog>)[\s\S])*id="update"/);
});

test('a download keeps the blank HTML for the displayed release', async () => {
  const file = read('offline.html');
  for (const match of [true, false]) {
    const link = { href: './offline.html' };
    const urls = [];
    runInNewContext(read('version.js') + '\n' + read('download.js'), {
      document: { getElementById: () => link, addEventListener() {} },
      installedMode: true, window: { caches: {} }, navigator: { serviceWorker: { ready: Promise.resolve({ scope: 'https://example.org/app/' }) } },
      caches: { match: async (url, options) => {
        assert.equal(options.cacheName, 'webapp:https://example.org/app/:manual');
        return new Response(match ? file : file.replace(read('version.js').trim(), "const RELEASE = 'other';"));
      } },
      URL: { createObjectURL(blob) { urls.push(blob); return 'blob:snapshot'; } }
    });
    await new Promise(resolve => setImmediate(resolve));
    assert.equal(link.href, match ? 'blob:snapshot' : './offline.html');
    if (match) assert.equal(await urls[0].text(), file);
  }
});

test('opening and worker replacement keep the installed release until a manual request', async () => {
  const events = {}, calls = [], replies = [];
  let online = 2, installed = 2;
  const version = n => new Response("const RELEASE = 'v00" + n + "';");
  const cache = {
    match: async () => version(installed),
    addAll: async requests => {
      calls.push('install');
      assert.ok(requests.length > 5);
      if (online === 4) throw Error('incomplete download');
      installed = online;
    }
  };
  const self = { registration: { scope: 'https://example.org/app/' },
    addEventListener(type, fn) { events[type] = fn; }, skipWaiting() {}, clients: { claim() {} } };
  runInNewContext(read('sw.js'), { self, Request: class {},
    caches: { open: async () => cache, keys: async () => ['webapp:https://example.org/other/:manual'] },
    fetch: async url => { calls.push(url); return version(online); } });
  let ready;
  const event = { waitUntil(p) { ready = p; }, ports: [{ postMessage: n => replies.push(n) }] };
  for (const stage of ['install', 'activate']) {
    events[stage](event);
    await ready;
  }
  assert.deepEqual(calls, []);
  for (online of [2, 3, 4]) {
    events.message({ ...event, data: 'check-and-update' });
    await ready;
  }
  assert.deepEqual(calls, ['./version.js', './version.js', 'install', './version.js', 'install']);
  assert.deepEqual(replies, [2, 3, null]);
  assert.equal(installed, 3);
});

test('only a click checks for updates and reloads only when dialog is open', async () => {
  for (const dialogOpen of [true, false]) {
    let checks = 0, reloads = 0;
    const hint = { dataset: { text: 'browserUpdates' } };
    const elements = { update: {}, updateStatus: { dataset: {} }, language: { addEventListener() {} } };
    const document = { documentElement: { lang: 'en' }, visibilityState: 'visible',
      getElementById: id => elements[id],
      querySelector: q => q === '[data-text="browserUpdates"]' ? hint : q === 'dialog' ? { open: dialogOpen } : null };
    const active = { postMessage(message, [port]) {
      assert.equal(message, 'check-and-update');
      checks++;
      port.postMessage(10);
    } };
    const navigator = { standalone: true, serviceWorker: { controller: active, register: async () => ({}), ready: Promise.resolve({ active }) } };
    runInNewContext(read('site.js'), { document, navigator, messages, RELEASE: 'v009',
      matchLanguage: () => null, URLSearchParams, MessageChannel, setTimeout, clearTimeout,
      location: { protocol: 'https:', search: '', reload: () => reloads++ } });
    assert.equal(hint.dataset.text, 'updates');
    assert.equal(hint.textContent, messages.en.updates);
    assert.equal(checks, 0);
    await elements.update.onclick();
    assert.equal(checks, 1);
    assert.equal(reloads, dialogOpen ? 1 : 0);
    assert.equal(elements.updateStatus.textContent, messages.en.updated);
  }
});

test('reserve extra space below the top inset', () => {
  assert.match(read('index.html'), /viewport-fit=cover/);
  const css = read('style.css');
  assert.match(css, /calc\(env\(safe-area-inset-top,\s*0px\) \+ var\(--top-gap\)\)/);
  assert.match(css, /--top-gap:\s*[1-9]\d*px/);
});

test('localized public directory names cover all 18 languages', () => {
  const names = JSON.parse(read('tools/directory-names.json'));
  assert.deepEqual(Object.keys(names).sort(),
    'en zh-TW zh-CN ja ko es pt fr de it ru tr ar hi bn id vi th'.split(' ').sort());
  validateDirectoryNames(names, 'id-ppn-calc');
});

test('browser launches advance independently from installed windows, including offline retries', async () => {
  const scope = 'https://example.org/app/';
  const events = {}, state = { manual: 1, browser: 1 };
  let online = 2, checks = 0, broken = false;
  const version = n => new Response("const RELEASE = 'v00" + n + "';");
  const mode = key => key.split(':').at(-1);
  const caches = {
    open: async key => ({
      match: async () => version(state[mode(key)]),
      addAll: async () => { if (broken) throw Error('offline'); state[mode(key)] = online; }
    }),
    match: async (file, { cacheName }) => new Response('<head></head><script src="./app.js"></script>' + state[mode(cacheName)])
  };
  const self = { registration: { scope }, addEventListener(k, fn) { events[k] = fn; } };
  runInNewContext(read('sw.js'), { self, caches, Request: class {}, Response, URL, setTimeout, clearTimeout,
    fetch: async () => { checks++; return version(online); } });
  async function open(search) {
    let result;
    events.fetch({ request: { url: scope + search, mode: 'navigate', method: 'GET' }, respondWith(p) { result = p; } });
    return (await result).text();
  }
  assert.match(await open('?lang=id'), /navigator.standalone/);
  assert.match(await open('?__launch=installed'), /__assets=installed.*1$/);
  assert.equal(checks, 0);
  assert.match(await open('?__launch=browser'), /__assets=browser.*2$/);
  assert.equal(checks, 1);
  online = 3; broken = true;
  assert.match(await open('?__launch=browser'), /__assets=browser.*2$/);
  assert.equal(checks, 2);
  broken = false;
  assert.match(await open('?__launch=installed'), /__assets=installed.*1$/);
  assert.equal(checks, 2);
  assert.match(await open('?__launch=browser'), /__assets=browser.*3$/);
  assert.deepEqual(state, { manual: 1, browser: 3 });
});

test('one public GoatCounter visit, isolated from private URLs and offline use', () => {
  const entry = 'https://peterkuo.github.io/id-ppn-calc/';
  const code = read('site.js').split('// Count public page visits only.')[1].split('// End page count.')[0];
  function simulate(url, online = true, frame = false) {
    const hits = [], handlers = new Set();
    const document = {
      visibilityState: 'hidden', title: 'private',
      addEventListener: (_, fn) => handlers.add(fn),
      removeEventListener: (_, fn) => handlers.delete(fn)
    };
    const self = {};
    runInNewContext(code.slice(code.indexOf('\n')), {
      location: new URL(url), navigator: { onLine: online }, window: { self, top: frame ? {} : self },
      document, fetch: (u, options) => { hits.push([new URL(u), options]); return Promise.reject(Error('blocked')); }
    });
    assert.equal(hits.length, 0);
    document.visibilityState = 'visible';
    for (let i = 0; i < 2; i++) for (const fn of handlers) fn();
    return hits;
  }
  for (const suffix of ['?lang=id&room=private#private', 'index.html']) {
    const hits = simulate(entry + suffix);
    assert.equal(hits.length, 1);
    const [[u, options]] = hits;
    assert.equal(u.origin + u.pathname, 'https://taione.goatcounter.com/count');
    assert.deepEqual([...u.searchParams.keys()], ['p', 't', 'rnd']);
    assert.equal(u.searchParams.get('p'), '/id-ppn-calc/');
    assert.equal(u.searchParams.get('t'), 'id-ppn-calc');
    assert.equal(options.credentials, 'omit');
    assert.equal(options.referrerPolicy, 'origin');
  }
  for (const addr of ['file:///id-ppn-calc/index.html', 'http://localhost/id-ppn-calc/',
    'https://example.org/id-ppn-calc/', entry + 'other.html', entry + 'offline.html', entry + 'nested/']) {
    assert.equal(simulate(addr).length, 0);
  }
  assert.equal(simulate(entry, false).length, 0);
  assert.equal(simulate(entry, true, true).length, 0);
});

test('history stays on demand, separate from offline files and automatic upgrades', () => {
  const page = read('index.html'), worker = read('sw.js');
  assert.match(page, /<dialog\b[^>]*aria-labelledby="guide"[\s\S]*?id="versions"[\s\S]*?<\/dialog>/);
  assert.match(page, /src="\.\/versions\.js"/);
  assert.ok(worker.includes("'./versions.js'"));
  assert.doesNotMatch(worker, /\.\/history\//);
  assert.doesNotMatch(read('offline.html'), /id="versions"|\.\/history\/|src="\.\/versions\.js"/);
  for (const t of Object.values(messages)) {
    for (const key of ['pastTitle', 'pastCurrent', 'pastHint', 'openPast', 'savePast', 'pastAll',
        'pastLoading', 'pastEmpty', 'pastUnavailable']) assert.ok(t[key]?.trim(), key);
  }
});

test('archive index is complete, newest first, with isolated, fixed, licensed copies', () => {
  const rows = JSON.parse(read('history/index.json'));
  const blocked = JSON.parse(read('tools/blocked-versions.json'));
  assert.ok(Array.isArray(rows) && Array.isArray(blocked));
  const files = ['index.json'];
  let previous = Infinity;
  for (const version of blocked) assert.match(version, /^v\d{3,}$/);
  for (const { version, date, commit } of rows) {
    assert.match(version, /^v\d{3,}$/);
    assert.ok(!blocked.includes(version), version + ' is blocked');
    assert.match(date, /^\d{4}-\d{2}-\d{2}$/);
    assert.match(commit, /^[0-9a-f]{40}$/);
    const number = Number(version.slice(1));
    assert.ok(number > 0 && number < previous);
    previous = number;
    const file = version + '.html';
    files.push(file);
    const html = read('history/' + file);
    assert.ok(html.includes("const RELEASE = '" + version + "';"));
    assert.match(html, /Content-Security-Policy.*default-src 'none'/);
    assert.match(html, /MIT License/);
    assert.doesNotMatch(html, /serviceWorker|goatcounter|indexedDB|sessionStorage|\bfetch\s*\(/i);
    for (const call of html.matchAll(/localStorage\.\w+\((.*)/g)) {
      assert.ok(call[1].startsWith("'archive:id-ppn-calc:" + version + ":' + "), file);
    }
  }
  assert.deepEqual(readdirSync('history').sort(), files.sort());
});

test('archive builder refuses networked, unlicensed or unsupported storage copies', () => {
  const html = read('offline.html'), license = read('LICENSE');
  const version = html.match(/const RELEASE = '(v\d+)';/)[1];
  assert.match(fixedHTML(html, version, license), /Content-Security-Policy/);
  assert.throws(() => fixedHTML(html + 'fetch(url)', version, license));
  assert.throws(() => fixedHTML(html, version, ''));
  assert.throws(() => fixedHTML(html + 'localStorage.clear()', version, license));
});

test('preview server allows every local asset referenced by index.html and sw.js', () => {
  const files = new Set();
  const self = { registration: { scope: 'https://example.org/project/' }, addEventListener() {} };
  runInNewContext(read('sw.js') + '\nfor (const f of files) seen.add(f);',
    { self, seen: files, importScripts() {}, RELEASE: 'test' });
  for (const [, url] of read('index.html').matchAll(/(?:href|src)="(\.\/[^"]+)"/g)) files.add(url);
  for (const f of files) {
    if (f === './') continue;
    const rel = f.replace(/^\.\//, '');
    assert.ok(isAllowedPreviewFile(rel), 'preview.mjs must allow ' + rel);
  }
});

test('interactive controls with ids in index.html are wired in scripts', () => {
  const html = read('index.html');
  const scripts = readdirSync('.').filter(f => f.endsWith('.js') && f !== 'sw.js').map(read).join('\n');
  const dialogFormCloseIds = new Set(
    [...html.matchAll(/<form[^>]*method="dialog"[^>]*>[\s\S]*?<\/form>/gi)]
      .flatMap(m => [...m[0].matchAll(/<button\b[^>]*\bid="([^"]+)"/gi)].map(b => b[1]))
  );
  for (const [, tag, id] of html.matchAll(/<(button|select|input)\b[^>]*\bid="([^"]+)"/gi)) {
    if (dialogFormCloseIds.has(id)) continue;
    const escaped = id.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const wired = new RegExp(`(['"\`#])${escaped}\\b`).test(scripts);
    assert.ok(wired, `Orphan <${tag} id="${id}"> in index.html is never referenced by any script`);
  }
});
