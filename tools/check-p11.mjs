import fs from 'node:fs/promises';
import path from 'node:path';
import vm from 'node:vm';
import crypto from 'node:crypto';
import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const site = path.join(root, 'site');
const html = await fs.readFile(path.join(site, 'index.html'), 'utf8');
const model = {};
vm.runInNewContext(await fs.readFile(path.join(root, 'src', 'p11-animation.js'), 'utf8') + ';globalThis.lesson=SolderingLesson;', model);
const { sample } = model.lesson;
for (const mode of ['normal', 'slow']) {
  for (let time = 1.21; time <= 13; time += 0.02) {
    const state = sample(time, mode);
    if (state.ironOffset > 0) assert.ok(state.ready && state.wireClear && state.wetting === 1, mode + ': premature iron withdrawal at ' + time);
    if (state.wetting < 1 && state.wireClear) assert.equal(state.ironContact, true);
  }
  assert.equal(sample(4.4, mode).wireClear, false);
  assert.equal(sample(4.6, mode).wireClear, true);
  assert.equal(sample(4.4, mode).ironContact, true);
  assert.equal(sample(20, mode).finished, true);
}
assert.equal(sample(7.5, 'normal').ironContact, false);
assert.equal(sample(7.5, 'slow').ironContact, true);
assert.equal(sample(7.5, 'slow').extended, true);
assert.ok(sample(7.5, 'slow').wetting < 0.85);

const coreSource = html.slice(html.indexOf('const TutorialCore ='), html.indexOf('(() => {\n"use strict";\nconst C = TutorialCore'));
const sandbox = { module: { exports: {} }, TextEncoder, Uint8Array, Uint32Array, DataView };
vm.runInNewContext(coreSource, sandbox);
const core = sandbox.module.exports;
const book = JSON.parse(await fs.readFile(path.join(site, '教材專案.json'), 'utf8'));
assert.deepEqual(JSON.parse(JSON.stringify(core.validateBook(book))), book);
const p11 = book.pages.find(page => page.id === 'five-actions');
assert.equal(p11.media.animation, 'soldering-wetting-v1');
const copy = structuredClone(book);
copy.pages.unshift({ ...structuredClone(p11), id: 'p11-copy' });
assert.equal(core.validateBook(copy).pages[0].media.animation, 'soldering-wetting-v1');
copy.pages[0].media.animation = 'arbitrary-code';
assert.throws(() => core.validateBook(copy), /焊接動畫種類無效/);
const baseline = spawnSync('git', ['show', '91e7d80113a7350f8d5b7f4dee5098123a005e6c:site/教材專案.json'], { cwd: root, encoding: 'utf8' });
assert.equal(baseline.status, 0);
const original = JSON.parse(baseline.stdout);
assert.equal(book.pages.length, original.pages.length);
for (let i = 0; i < book.pages.length; i++) if (i !== 10) {
  const expected = structuredClone(original.pages[i]);
  expected.notesHtml = expected.notesHtml.replaceAll('錫線', '焊錫');
  assert.deepEqual(book.pages[i], expected, 'Unrelated page changed: ' + (i + 1));
}
const embedded = JSON.parse(html.match(/<script id="bookData" type="application\/json">([\s\S]*?)<\/script>/)[1]);
assert.deepEqual(embedded.book, book);
for (const script of html.matchAll(/<script([^>]*)>([\s\S]*?)<\/script>/g)) if (!script[1].includes('application/json')) new vm.Script(script[2]);
const manifest = JSON.parse(await fs.readFile(path.join(site, '來源與查核.json'), 'utf8'));
for (const asset of manifest.assets) {
  const bytes = await fs.readFile(path.join(site, asset.name));
  assert.equal(crypto.createHash('sha256').update(bytes).digest('hex'), asset.sha256, asset.name);
}
const release = JSON.parse(await fs.readFile(path.join(root, 'src', 'p11-release.json'), 'utf8'));
const archive = await fs.readFile(path.join(site, 'downloads', 'basic-soldering-v' + release.courseVersion + '.zip'));
assert.equal(crypto.createHash('sha256').update(archive).digest('hex'), release.offlineZipSha256);
console.log(JSON.stringify({ passed: true, courseVersion: manifest.courseVersion, pages: book.pages.length, unchangedOtherPages: 58, mediaAssets: manifest.assets.length, timingCases: ['normal', 'slow'], importAndCopyPreserved: true, invalidTypeRejected: true, offlineZipSha256: release.offlineZipSha256 }, null, 2));
