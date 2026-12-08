import fs from 'node:fs/promises';
import path from 'node:path';
import vm from 'node:vm';
import crypto from 'node:crypto';
import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const site = path.join(root, 'site');
const read = name => fs.readFile(path.join(site, name), 'utf8');
const json = data => JSON.stringify(data, null, 2) + '\n';
const safeJson = data => JSON.stringify(data).replace(/</g, '\\u003c').replace(/\u2028/g, '\\u2028').replace(/\u2029/g, '\\u2029');
const hash = data => crypto.createHash('sha256').update(data).digest('hex');
const terminology = text => text.replaceAll('先退錫，再退鐵', '先退焊錫，再退烙鐵').replaceAll('焊錫絲', '焊錫').replaceAll('錫線', '焊錫').replaceAll('退鐵', '退烙鐵');
const taipei = iso => new Intl.DateTimeFormat('sv-SE', { timeZone: 'Asia/Taipei', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).format(new Date(iso)) + ' Asia/Taipei';
function once(text, needle, replacement) {
  assert.equal(text.split(needle).length - 1, 1, 'Expected one occurrence: ' + needle.slice(0, 90));
  return text.replace(needle, replacement);
}

let html = await read('index.html');
const book = JSON.parse(await read('教材專案.json'));
const manifest = JSON.parse(await read('來源與查核.json'));
const releaseFile = path.join(root, 'src', 'p11-release.json');
let release;
try { release = JSON.parse(await fs.readFile(releaseFile, 'utf8')); }
catch (error) {
  if (error.code !== 'ENOENT') throw error;
  const sourceUtc = new Date().toISOString();
  release = {
    courseVersion: '1.3.0', engineVersion: '1.3.0-soldering',
    builtUtc: sourceUtc, builtAt: taipei(sourceUtc),
    source: 'Node.js release build clock; fixed when the P11 animation release was created',
    baselineCommit: '91e7d80113a7350f8d5b7f4dee5098123a005e6c',
    baselineHtmlSha256: hash(html),
    previousCourseBuiltAt: manifest.courseBuiltAt,
    previousEngine: manifest.engine,
    previousCoursePatch: manifest.coursePatch,
    previousEnginePatch: manifest.enginePatch
  };
  await fs.writeFile(releaseFile, json(release), 'utf8');
}
assert.equal(release.courseVersion, '1.3.1');
const css = await fs.readFile(path.join(root, 'src', 'p11-animation.css'), 'utf8');
const js = await fs.readFile(path.join(root, 'src', 'p11-animation.js'), 'utf8');
new vm.Script(js);
const styles = '<style id="p11AnimationStyles">\n' + css + '</style>';
if (html.includes('<style id="p11AnimationStyles">')) html = html.replace(/<style id="p11AnimationStyles">[\s\S]*?<\/style>/, styles);
else html = once(html, '</head>', styles + '\n</head>');
const runtime = '/* P11_ANIMATION_BEGIN */\n' + js + '\nlet activeSolderingLesson = null;\n/* P11_ANIMATION_END */';
if (html.includes('/* P11_ANIMATION_BEGIN */')) html = html.replace(/\/\* P11_ANIMATION_BEGIN \*\/[\s\S]*?\/\* P11_ANIMATION_END \*\//, runtime);
else html = once(html, 'function render() {', runtime + '\n\nfunction render() {');
if (!html.includes('/* P11_MEDIA_SCHEMA */')) {
  html = once(html, 'if (size != null) media.size = size;', 'if (size != null) media.size = size;\n        /* P11_MEDIA_SCHEMA */\n        if(page.media.animation!=null){\n          assert(info.kind==="image"&&page.media.animation==="soldering-wetting-v1","焊接動畫種類無效");\n          media.animation="soldering-wetting-v1";\n        }');
  html = once(html, 'function render() {\n', 'function render() {\n  if(activeSolderingLesson){activeSolderingLesson.destroy();activeSolderingLesson=null;}\n');
  html = once(html, '.classList.remove("zoomed","dragging");', '.classList.remove("zoomed","dragging","has-soldering");');
  html = once(html, '$("mediaViewport").replaceChildren(element);',
    '$("mediaViewport").replaceChildren(element);\n' +
    '    if(p.media.animation==="soldering-wetting-v1"){\n' +
    '      activeSolderingLesson=SolderingLesson.mount($("mediaViewport"),element,showOriginal=>{\n' +
    '        zoom=1;pan={x:0,y:0};drag=null;element.style.transform="";$("zoomValue").textContent="100%";\n' +
    '        $("mediaViewport").classList.remove("zoomed","dragging");\n' +
    '        $("imageTools").hidden=!showOriginal;\n' +
    '        $("mediaType").textContent=showOriginal?"原圖｜一次焊接的五個動作":"P11 動畫｜先退錫線，再看流動";\n' +
    '        $("mediaName").textContent=showOriginal?p.media.file:"";\n' +
    '        $("mediaHint").textContent=showOriginal?"原圖可放大拖移；按「返回動畫」繼續觀察":"可暫停、慢播及拖曳進度；切換情境看潤濕差異";\n' +
    '      });\n' +
    '    }');
  html = once(html, 'if(zoom===1 || !$("mediaViewport").querySelector("img"))return;', 'if(event.target.closest("button,input,select,a") || zoom===1 || !$("mediaViewport").querySelector("img"))return;');
}

const p11 = book.pages.find(page => page.id === 'five-actions');
assert.ok(p11 && book.pages.indexOf(p11) === 10);
p11.media.animation = 'soldering-wetting-v1';
p11.notesHtml = [
  '<p><strong>第1節</strong>｜先看動畫中的焊錫流動，再在指定練習孔試焊。</p>',
  '<h3>操作／觀察</h3><ol>',
  '<li>準備：固定板子與被焊物，清潔烙鐵頭並適量上錫。</li>',
  '<li>加熱：烙鐵頭同時接觸焊盤與接腳，使接合的兩側受熱。</li>',
  '<li>送錫：把適量錫線送到已加熱的接合處，觀察熔錫沿接合區鋪展。</li>',
  '<li><strong>先移開錫線，烙鐵頭保持接觸。</strong>退出的是錫線；已熔化的焊錫留在焊點繼續流動。</li>',
  '<li><strong>觀察約 2～3 秒的示範過程。</strong>焊錫充分潤濕焊盤與接腳後，才移開烙鐵；若錫量已足但尚未鋪展，短暫延長接觸並持續觀察。</li>',
  '<li>移開烙鐵後保持工件不動，等待焊錫凝固，再進行檢查。</li></ol>',
  '<h3>看動畫的重點</h3><ul>',
  '<li>切換「正常流動／流動較慢」，比較退錫線後烙鐵的停留。</li>',
  '<li>看焊點剖面與右上角焊盤俯視圖：銀色範圍是焊錫的鋪展示意，銅色範圍尚未潤濕。</li>',
  '<li>可暫停、重播、選 0.5× 或拖曳進度；「查看原圖」保留五動作對照。</li></ul>',
  '<blockquote><strong>先退錫線，再觀察；充分潤濕才退烙鐵。</strong>2～3 秒為本動畫的示範時間，不是所有焊點的固定加熱規格。持續不流動時，應停止加熱並檢查錫量、熱傳、氧化與助焊劑，不可一直延長；充分潤濕也不是把焊錫堆成大球。</blockquote>',
  '<p><em>來源：CH02PPT 原投影片 P27～29；原圖保留。動畫由本教材重新繪製，流動範圍與時間為教學示意，非實測數據。</em></p>',
  '<p>補充依據：<a href="https://handa-craft.hakko.com/support/good-soldering.html">HAKKO：基本焊接與移開順序</a>、<a href="https://handa-craft.hakko.com/support/soldering-failures.html">HAKKO：過熱與焊接失敗案例</a>（查核：2026-12-09；連結需網路）</p>'
].join('');
for (const page of book.pages) page.notesHtml = terminology(page.notesHtml);

const engine = { version: release.engineVersion, deployedAt: release.builtAt, source: release.source, sourceUtc: release.builtUtc };
html = html.replace(/<script id="bookData" type="application\/json">[\s\S]*?<\/script>/, '<script id="bookData" type="application/json">' + safeJson({ book, teaching: true, fresh: false }) + '</script>');
html = html.replace(/<script id="releaseData" type="application\/json">[\s\S]*?<\/script>/, '<script id="releaseData" type="application/json">' + safeJson(engine) + '</script>');
function stampCourse(text) {
  return text.replace(/引擎發行時間：\d{4}-\d\d-\d\d \d\d:\d\d Asia\/Taipei/g, '引擎發行時間：' + release.builtAt)
    .replace(/教材建置時間：\d{4}-\d\d-\d\d \d\d:\d\d Asia\/Taipei/g, '教材建置時間：' + release.builtAt);
}
html = terminology(stampCourse(html));
const scriptCore = html.slice(html.indexOf('const TutorialCore ='), html.indexOf('(() => {\n"use strict";\nconst C = TutorialCore'));
const sandbox = { module: { exports: {} }, TextEncoder, Uint8Array, Uint32Array, DataView };
vm.runInNewContext(scriptCore, sandbox);
const core = sandbox.module.exports;
assert.deepEqual(JSON.parse(JSON.stringify(core.validateBook(book))), book);
for (const match of html.matchAll(/<script([^>]*)>([\s\S]*?)<\/script>/g)) if (!match[1].includes('application/json')) new vm.Script(match[2]);

manifest.courseVersion = release.courseVersion;
manifest.courseBuiltAt = release.builtAt;
manifest.builtUtc = release.builtUtc;
manifest.clockSource = release.source;
manifest.engine = engine;
manifest.previousCourseVersion = release.previousCourseVersion || '1.3.0';
manifest.previousCourseBuiltAt = release.previousCourseBuiltAt;
manifest.previousEngine = release.previousEngine;
manifest.previousCoursePatch = release.previousCoursePatch;
manifest.previousEnginePatch = release.previousEnginePatch;
manifest.coursePatch = { changedPages: [11, 13, 14], pageId: 'five-actions', reason: 'Use consistent full Chinese terms for solder and soldering iron; animation timing unchanged', engineUnchanged: false };
manifest.enginePatch = { baselineSha256: release.baselineHtmlSha256, baselineCommit: release.baselineCommit, reason: 'Terminology-only animation labels and captions; playback model unchanged' };
manifest.animation = { pageId: 'five-actions', type: 'soldering-wetting-v1', scenarios: ['normal', 'slow'], observationSeconds: '2–3 seconds in the normal demonstration; wetting governs withdrawal', notMeasuredPhysics: true, references: ['https://handa-craft.hakko.com/support/good-soldering.html', 'https://handa-craft.hakko.com/support/soldering-failures.html'], checkedDate: '2026-12-09' };

let guide = await read('使用說明.html');
guide = terminology(stampCourse(guide)).replace(/(｜教材\s*)\d+\.\d+\.\d+/g, (_, label) => label + release.courseVersion).replace(/教材版本：\d+\.\d+\.\d+/g, '教材版本：' + release.courseVersion);
guide = guide.replace(/<li>(?:沿用教學HTML引擎|教學HTML引擎 )[^<]*<\/li>/, '<li>教學HTML引擎 ' + engine.version + '；引擎發行與教材建置：' + release.builtAt + '。網站部署時間由 GitHub Actions 另行寫入。</li>');
const zipName = 'basic-soldering-v' + release.courseVersion + '.zip';
const webIntro = '<section><h2>線上使用與離線下載</h2><p>線上可直接翻頁、縮放及閱讀。<a href="./downloads/' + zipName + '" download>下載 V1.3.0 動畫版離線教材 ZIP</a>，完整解壓後開啟 index.html。P11 動畫、原圖與書籍來源說明均已包含；下載不包含目前瀏覽器中的個人修改。</p><p>P11 可切換正常／較慢流動，播放、暫停、重播、慢速及拖曳進度。2～3 秒為示範觀察時間，以接合區充分潤濕為退鐵依據，持續不流動時應停止並檢查。</p><p>編輯內容只保存在目前瀏覽器，不會更新公開網站。匯出修改版本前，請先按「補齊素材」選取解壓後的全部圖片，再匯出完整教材 ZIP；動畫會一起保留。</p><p>網站部署時間由 GitHub Actions 固定寫入；教材建置與引擎發行時間另行保留。<a href="./downloads/basic-soldering-v1.2.1.zip" download>下載先前 V1.2.1 原版（無動畫）</a>。</p></section>';
assert.ok(/<section><h2>線上使用與離線下載<\/h2>[\s\S]*?<\/section>/.test(guide));
guide = guide.replace(/<section><h2>線上使用與離線下載<\/h2>[\s\S]*?<\/section>/, terminology(webIntro.replace('V1.3.0', 'V' + release.courseVersion)));
html = html.replace(/\.\/downloads\/basic-soldering-v[\d.]+\.zip" download>下載(?:原版|動畫版)離線教材[^<]*/, './downloads/' + zipName + '" download>下載動畫版離線教材（ZIP）');
let instructions = await read('使用說明.txt');
instructions = terminology(stampCourse(instructions)).replace(/基礎焊接實習講義 \d+\.\d+\.\d+/, '基礎焊接實習講義 ' + release.courseVersion);
instructions = instructions.replace(/程式部署時間：[^\r\n]+/, '程式部署時間：' + engine.deployedAt);
if (!instructions.includes('P11 動畫')) instructions += terminology('\nP11 動畫：可切換正常／流動較慢，播放、暫停、重播、慢速及查看原圖。錫線先退出，充分潤濕後才退鐵；2～3 秒為示範觀察時間，持續不流動時應停止並檢查。\n');
await fs.writeFile(path.join(site, 'index.html'), html, 'utf8');
await fs.writeFile(path.join(site, '教材專案.json'), json(book), 'utf8');
await fs.writeFile(path.join(site, '來源與查核.json'), json(manifest), 'utf8');
await fs.writeFile(path.join(site, '使用說明.html'), guide, 'utf8');
await fs.writeFile(path.join(site, '使用說明.txt'), instructions, 'utf8');

function offline(text) {
  return text.replaceAll('__PAGES_BUILD_TIME__', release.builtAt).replaceAll('__PAGES_BUILD_DATETIME__', release.builtUtc).replaceAll('__PAGES_BUILD_YEAR__', new Date(release.builtUtc).getUTCFullYear().toString());
}
const offlineIntro = '<section><h2>離線使用與 P11 動畫</h2><p>本資料夾已包含 59 頁教材、47 張圖片與 P11 動畫，不需連線即可播放。可切換正常／較慢流動、暫停、慢播及查看原圖。2～3 秒為示範時間，充分潤濕才退鐵；持續不流動時應停止並檢查。</p><p>編輯後，先按「補齊素材」選取本資料夾圖片，再匯出完整教材 ZIP。草稿只屬於目前瀏覽器，不能代替備份。本套件的發行時間由固定建置紀錄提供，網站部署時間以線上版本為準。</p></section>';
const entries = [];
for (const name of (await fs.readdir(site)).sort()) {
  const file = path.join(site, name);
  if (!(await fs.stat(file)).isFile()) continue;
  let data = await fs.readFile(file);
  if (name === 'index.html') data = Buffer.from(offline(html.replace(/<nav class="release-links"[\s\S]*?<\/nav>/, '')), 'utf8');
  if (name === '使用說明.html') data = Buffer.from(offline(guide.replace(/<section><h2>線上使用與離線下載<\/h2>[\s\S]*?<\/section>/, terminology(offlineIntro))), 'utf8');
  entries.push({ name, data });
}
assert.equal(entries.length, 52);
const zip = Buffer.concat(core.makeZip(entries).map(bytes => Buffer.from(bytes)));
await fs.writeFile(path.join(site, 'downloads', zipName), zip);
release.offlineZipSha256 = hash(zip);
release.offlineZipBytes = zip.length;
await fs.writeFile(releaseFile, json(release), 'utf8');
console.log(json({ courseVersion: release.courseVersion, builtAt: release.builtAt, pages: book.pages.length, zipName, zipBytes: zip.length, zipSha256: release.offlineZipSha256 }));
