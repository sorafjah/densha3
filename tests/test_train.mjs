// Playwright 自動テスト：Lv3で「発車 → 次の駅で停車」まで
// 使い方: node test_train.mjs [three.module.js のローカルパス]
import { createRequire } from 'module';
const { chromium } = createRequire(import.meta.url)('playwright');
import fs from 'fs';
import path from 'path';

const HTML = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..', 'index.html');
const THREE_LOCAL = process.argv[2];           // CDNに届かない環境向け（同じ版のファイルを差し替え配信）
const OUT = process.env.OUT || (await import('os')).tmpdir();   // スクリーンショットの保存先
const log = (...a) => console.log(...a);
let failures = 0;
const check = (cond, msg) => { log((cond ? '  ✔ ' : '  ✘ ') + msg); if (!cond) failures++; };

const browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const page = await browser.newPage({ viewport: { width: 1180, height: 820 }, hasTouch: true });
const errors = [];
page.on('pageerror', e => errors.push(String(e)));
page.on('console', m => { if (m.type() === 'error' && !(THREE_LOCAL && /ERR_FAILED/.test(m.text()))) errors.push(m.text()); }); // フォントを遮断した時のエラーは除外
if (THREE_LOCAL) {
  await page.route('https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js',
    r => r.fulfill({ body: fs.readFileSync(THREE_LOCAL), contentType: 'text/javascript' }));
  await page.route(/fonts\.(googleapis|gstatic)\.com/, r => r.abort());
}
await page.goto('file://' + HTML);
await page.waitForFunction(() => window.__G, null, { timeout: 30000 });

log('■ タイトル画面');
const lvText = await page.$$eval('#levels .lv', bs => bs.map(b => b.innerText.replace(/\s+/g, ' ')));
lvText.forEach(t => log('   ' + t));
check(lvText.length === 4, 'レベルボタンが4つ');
check([0, 3].every(i => lvText[i].includes('じゅんびちゅう')) && [1, 2].every(i => !lvText[i].includes('じゅんびちゅう')), 'Lv1,4は「じゅんびちゅう」、Lv2,3は選べる');
await page.screenshot({ path: `${OUT}/shot_title.png` });
await page.click('#lv1');
check(await page.evaluate(() => __G.level) === 0, 'Lv1を押してもゲームは始まらない');

log('■ Lv3 開始');
await page.click('#lv3');
let g = await page.evaluate(() => ({ level: __G.level, state: __G.state, s: __G.s, notch: __G.notch, view: __G.view, target: __G.target }));
log('   ', JSON.stringify(g));
check(g.level === 3 && g.state === 'ready' && g.notch === 'B5', 'Lv3・発車待ち・B5で始まる');

// ボタンが44px以上
const small = await page.$$eval('button, .lever .row', es => es.filter(e => e.offsetParent && (e.offsetWidth < 44 || e.offsetHeight < 44)).map(e => e.textContent));
check(small.length === 0, 'すべてのボタン・ノッチが44px以上 ' + (small.length ? JSON.stringify(small) : ''));

await page.screenshot({ path: `${OUT}/shot_cab_station.png` });

log('■ 発車（画面のレバーを操作）');
const s0 = g.s;
await page.click('[data-notch="P3"]');
await page.waitForTimeout(3000);   // 実時間でRAFループが動くこと（ソフト描画は低fpsなので長め）
g = await page.evaluate(() => ({ state: __G.state, s: __G.s, kmh: __G.kmh, notch: __G.notch }));
log('   ', JSON.stringify(g));
check(g.state === 'run' && g.s > s0 && g.kmh > 0.3 && g.notch === 'P3', '発車して動いている');

// 以降は描画ループの物理を止め、決まった刻みで進めて決定的に検証
await page.evaluate(() => __G.debug.pause(true));

log('■ 視点切替（0.3秒フェード・操作UIの位置は変わらない）');
const box1 = await page.locator('.lever').boundingBox();
const sp1 = await page.locator('.speedo').boundingBox();
const midFade = await page.evaluate(() => { document.getElementById('viewBtn').click(); return document.getElementById('fade').style.opacity + '/view=' + __G.view; });
await page.waitForTimeout(500);
const box2 = await page.locator('.lever').boundingBox();
const sp2 = await page.locator('.speedo').boundingBox();
check(await page.evaluate(() => __G.view) === 'chase', '追従視点に切替 (フェード途中 opacity=' + midFade + ')');
check(midFade === '1/view=cab', '押した直後は暗転中で、まだ視点は変わらない');
check(JSON.stringify(box1) === JSON.stringify(box2) && JSON.stringify(sp1) === JSON.stringify(sp2), 'レバー・速度計の位置が同じ');
check(await page.evaluate(() => document.getElementById('cab').classList.contains('hidden')), '追従視点では窓枠を消す');
await page.evaluate(() => __G.debug.advance(6));
await page.waitForTimeout(150);
await page.screenshot({ path: `${OUT}/shot_chase_run.png` });
await page.click('#viewBtn'); await page.waitForTimeout(450);
check(await page.evaluate(() => __G.view) === 'cab', '運転席視点に戻る');

log('■ 自動運転で次の駅へ（ノッチ変更は画面のレバーをクリック）');
const course = await page.evaluate(() => __G.course);
// 運転の判断はページ内で 0.05秒ごと。ノッチを変えたくなったら戻ってきて、画面のレバーをクリックする
await page.evaluate(() => {
  const BR = { B1: .22, B2: .40, B3: .58, B4: .76, B5: .95 }, order = ['B1', 'B2', 'B3', 'B4', 'B5', 'EB'];
  window.__T = { t: 0, maxOver: 0, clicks: 0 };
  window.__T.drive = (maxSec) => {
    const T = window.__T, d = __G.debug;
    for (let k = 0; k < maxSec / 0.05; k++) {
      if (__G.state !== 'run') return { done: true };
      const rem = __G.target.s - __G.s, v = __G.v, kmh = __G.kmh, cur = __G.notch;
      T.maxOver = Math.max(T.maxOver, kmh - __G.limit);
      const need = v * v / (2 * Math.max(rem, 0.05));
      let n = cur;
      if (T.braking || need > 0.42) {
        T.braking = true;
        const pickB = x => order.find(o => (BR[o] ?? 9) + 0.012 >= x) || 'EB';
        if (BR[cur]) {
          const curA = BR[cur];
          if (need > curA + 0.012) n = pickB(need);
          else if (need < 0.08 && rem > 1.5 && v > 0.3) n = 'N';      // 手前で止まりそうならゆるめる
          else if (need < curA - 0.22) n = pickB(need + 0.05);
        } else if (need > 0.2 || rem < 1.5) n = pickB(need);
        else n = 'N';
        if (rem < 0.3) n = 'B5';
      } else {
        let tgt = Math.min(72, __G.limit - 4);
        for (const z of __G.course.limits) { const dz = z.from - __G.s; if (dz > 0 && dz < 420) tgt = Math.min(tgt, z.kmh - 4); }
        if (kmh > tgt + 3) n = 'B2';
        else if (cur === 'P3' && kmh >= tgt) n = 'N';
        else if (cur === 'B2' && kmh <= tgt) n = 'N';
        else if (kmh < tgt - 6) n = 'P3';
      }
      if (n !== cur) return { want: n, s: __G.s, kmh };
      d.advance(0.05, 30); T.t += 0.05;
    }
    return {};
  };
});
let shotBridge = false;
for (let i = 0; i < 400; i++) {
  const r = await page.evaluate(() => __T.drive(20));
  if (process.env.DBG) console.log(JSON.stringify(r), await page.evaluate(() => [__G.s.toFixed(1), __G.kmh.toFixed(1), __G.notch, __G.state].join(' ')));
  if (r.done) break;
  if (r.want) { await page.click(`[data-notch="${r.want}"]`); await page.evaluate(() => __T.clicks++); }
  if (!shotBridge && r.s > course.bridge.s0 - 30) { shotBridge = true; await page.waitForTimeout(400); await page.screenshot({ path: `${OUT}/shot_cab_bridge.png` }); }
}
const T = await page.evaluate(() => ({ t: __T.t, maxOver: __T.maxOver, clicks: __T.clicks }));
const t = T.t, maxOver = T.maxOver;
log(`   レバー操作 ${T.clicks} 回（すべて画面クリック）`);
await page.waitForTimeout(700);
g = await page.evaluate(() => ({ s: __G.s, v: __G.v, state: __G.state, notch: __G.notch, r: __G.lastResult, target: __G.target }));
log(`   走行時間(シミュレーション) ${t.toFixed(1)}秒, 最大の制限超過 ${maxOver.toFixed(1)}km/h`);
log('   停車:', JSON.stringify({ s: g.s.toFixed(2), stop: g.target.s, err: g.r && g.r.err.toFixed(2), score: g.r && g.r.score, title: g.r && g.r.title, notch: g.notch }));
check(g.state === 'result' && g.v === 0, '次の駅で停車して採点された');
check(g.r && g.r.pass && Math.abs(g.r.err) <= 2, '停止位置 ±2m 以内で合格');
check(await page.isVisible('#result'), '結果画面が出る');
await page.screenshot({ path: `${OUT}/shot_result.png` });

log('■ 次の駅へ → 区間を進めて最後まで確認');
await page.click('#btnNext');
g = await page.evaluate(() => ({ state: __G.state, target: __G.target, s: __G.s }));
check(g.state === 'ready' && g.target.name === course.stations[2].name, '2区間目の発車待ち');
// トンネル内の画像
await page.evaluate(() => { __G.debug.setNotch('P2'); __G.debug.advance(1); });

log('■ 120Hz/60Hz で速度が同じか');
const hz = await page.evaluate(() => {
  const d = __G.debug, run = (fps, sec) => { d.reset(); d.setNotch('P3'); for (let i = 0; i < Math.round(sec * fps); i++) d.frameStep(1 / fps); return { s: __G.s, v: __G.v }; };
  const a = run(60, 10), b = run(120, 10), c = run(144, 10), slow = run(15, 10);
  d.reset(); return { a, b, c, slow };
});
log('   60Hz', JSON.stringify(hz.a), '\n    120Hz', JSON.stringify(hz.b), '\n    144Hz', JSON.stringify(hz.c), '\n    15fps(dt上限1/30)', JSON.stringify(hz.slow));
check(Math.abs(hz.a.v - hz.b.v) < 1e-6 && Math.abs(hz.a.s - hz.b.s) < 1e-6, '60Hz と 120Hz で位置・速度が一致');
check(Math.abs(hz.a.v - hz.c.v) < 0.02, '144Hz でもほぼ一致');
check(hz.slow.s < hz.a.s, '15fpsでは dt上限1/30 のためゆっくり（ワープしない）');

log('■ 最高速度80km/h');
const vmax = await page.evaluate(() => { const d = __G.debug; d.reset(); d.setNotch('P3'); let k = 0; for (let i = 0; i < 1200; i++) { d.advance(0.1); k = Math.max(k, __G.kmh); } d.reset(); return k; });
check(vmax <= 80.0001 && vmax > 79, '最高速度 ' + vmax.toFixed(2) + ' km/h');

log('■ スクリーンショット（トンネル・鉄橋・追従視点）');
const shotAt = async (name, s, view) => {
  await page.evaluate(([s, view]) => { __G.debug.reset(); __G.debug.setView(view, false); }, [s, view]);
  await page.evaluate(s => { const d = __G.debug; d.setNotch('P3'); for (let i = 0; i < 2000 && (__G.state === 'run' || __G.state === 'ready') && __G.s < s; i++) { d.advance(0.5); if (__G.kmh > 60) d.setNotch('N'); if (__G.s > s) break; } }, s);
  await page.waitForTimeout(150); await page.screenshot({ path: `${OUT}/${name}.png` });
};
// 3区間目（トンネル）へ
await page.evaluate(() => __G.debug.leg(0));
await shotAt('shot_chase_bridge', course.bridge.s0 + 40, 'chase');
await shotAt('shot_cab_bridge2', course.bridge.s0 - 20, 'cab');
await page.evaluate(() => __G.debug.leg(1));
await shotAt('shot_cab_tunnel_entry', course.tunnel.s0 - 40, 'cab');
await shotAt('shot_cab_in_tunnel', course.tunnel.s0 + 60, 'cab');
await shotAt('shot_chase_tunnel', course.tunnel.s0 - 30, 'chase');

log('■ Lv2（できるかな）');
await page.evaluate(() => { __G.debug.pause(false); __G.debug.setView('cab', false); });
await page.click('#menuBtn');
await page.click('#lv2');
g = await page.evaluate(() => ({ level: __G.level, state: __G.state, notch: __G.notch, markers: __G.markers }));
log('   帯の位置', JSON.stringify(g.markers));
check(g.level === 2 && g.state === 'ready' && g.notch === 'STOP', 'Lv2・発車待ち・「とまる」で始まる');
check(await page.$$eval('.lv2pad button', bs => bs.length === 3 && bs.every(b => b.offsetHeight >= 44 && b.offsetWidth >= 44)), '3段レバー（大きいボタン3つ・44px以上）');
check(await page.$('.speedo') === null && await page.$('.lever') === null, 'Lv3の速度計・ワンハンドルは出ない');
await page.click('[data-notch="GO"]');
await page.waitForTimeout(1500);
check(await page.evaluate(() => __G.state === 'run' && __G.s > 150), '「すすむ」で発車');
await page.evaluate(() => __G.debug.pause(true));
// late: きいろの帯を何m すぎてから「とまる」を押すか
const runLv2 = async (late, keepAt) => {
  const m = (await page.evaluate(() => __G.markers))[0];
  let shot = false;
  for (let i = 0; i < 3000; i++) {
    const s = await page.evaluate(() => { __G.debug.advance(0.25); return __G.s; });
    if (keepAt && s > keepAt && (await page.evaluate(() => __G.notch)) === 'GO') await page.click('[data-notch="KEEP"]');
    if (!shot && s > m.yellow - 70) { shot = true; await page.waitForTimeout(200); await page.screenshot({ path: `${OUT}/shot_lv2_approach.png` }); }
    if (s >= m.yellow + late) break;
  }
  await page.click('[data-notch="STOP"]');
  await page.evaluate(() => { for (let i = 0; i < 400 && __G.state === 'run'; i++) { __G.debug.advance(0.5); if (__G.v === 0) break; } });
  await page.waitForTimeout(700);
  return page.evaluate(() => ({ state: __G.state, r: __G.lastResult, kmh: __G.kmh }));
};
let r2 = await runLv2(0, 700);
log('   きいろの帯ちょうどで「とまる」:', JSON.stringify({ err: r2.r.err.toFixed(2), score: r2.r.score, title: r2.r.title }));
check(r2.state === 'result' && r2.r.pass && Math.abs(r2.r.err) <= 5, '±5m 以内で合格');
await page.screenshot({ path: `${OUT}/shot_lv2_result.png` });
await page.click('#btnRetry');
await page.click('[data-notch="GO"]');
r2 = await runLv2(12);
log('   きいろの帯を12m すぎて「とまる」:', JSON.stringify({ err: r2.r.err.toFixed(2), score: r2.r.score, title: r2.r.title }));
check(r2.r.pass, 'すこし おくれて押しても合格できる（ブレーキ補助）');
await page.click('#btnRetry');
await page.click('[data-notch="GO"]');
r2 = await runLv2(-150);
log('   はやすぎ（150m 手前）で「とまる」:', JSON.stringify({ state: r2.state }));
check(r2.state === 'run' && r2.kmh === 0, '早く止まると採点されず「もうすこし すすもう」');
await page.click('[data-notch="GO"]');
r2 = await runLv2(0);
check(r2.r && r2.r.pass, 'もう一度すすんで 合格');
await page.click('#viewBtn'); await page.waitForTimeout(500);
await page.click('#btnNext').catch(() => {});
await page.evaluate(() => { __G.debug.setNotch('GO'); __G.debug.advance(40); });
await page.waitForTimeout(200);
await page.screenshot({ path: `${OUT}/shot_lv2_chase.png` });

check(errors.length === 0, 'コンソールエラーなし ' + (errors.length ? errors.join(' | ') : ''));
await browser.close();
log(failures ? `\n結果: ${failures} 件失敗` : '\n結果: すべて合格');
process.exit(failures ? 1 : 0);
