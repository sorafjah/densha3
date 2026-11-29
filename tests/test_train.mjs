// Playwright 自動テスト：Lv3・Lv2（のりおり・カメラ・けしき・1回の時間もふくむ）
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

const until = (cond, step = 0.1, max = 600) => page.evaluate(([c, step, max]) => { const f = new Function('return ' + c); for (let i = 0; i < max && !f(); i++) __G.debug.advance(step); return f(); }, [cond, step, max]);

log('■ タイトル画面');
const lvText = await page.$$eval('#levels .lv', bs => bs.map(b => b.innerText.replace(/\s+/g, ' ')));
lvText.forEach(t => log('   ' + t));
check(lvText.length === 4, 'レベルボタンが4つ');
check([0, 3].every(i => lvText[i].includes('じゅんびちゅう')) && [1, 2].every(i => !lvText[i].includes('じゅんびちゅう')), 'Lv1,4は「じゅんびちゅう」、Lv2,3は選べる');
const chips = await page.$$eval('#themes .chip', bs => bs.map(b => b.textContent.trim()));
log('   けしき:', chips.join(' / '));
check(chips.length === 9, 'けしきボタン（おまかせ＋8パターン）');
await page.screenshot({ path: `${OUT}/shot_title.png` });
await page.click('#lv1');
check(await page.evaluate(() => __G.level) === 0, 'Lv1を押してもゲームは始まらない');

log('■ Lv3 開始 → 駅で おきゃくさんが のる');
await page.click('#lv3');
await page.evaluate(() => __G.debug.pause(true));
let g = await page.evaluate(() => ({ level: __G.level, state: __G.state, notch: __G.notch, camera: __G.camera, people: __G.people, target: __G.target }));
log('   ', JSON.stringify(g));
check(g.level === 3 && g.state === 'boarding' && g.notch === 'B5', 'Lv3・のりおり中・B5で始まる');
check(g.camera === 'platform' && g.people >= 6, 'ホームのカメラ・のる人と まつ人がいる (' + g.people + '人)');
await page.evaluate(() => __G.debug.advance(2.2));
await page.waitForTimeout(400);
check(await page.evaluate(() => __G.door) > 0.99, 'ドアが開く');
await page.screenshot({ path: `${OUT}/shot_boarding.png` });
await page.click('[data-notch="P3"]');
await page.evaluate(() => __G.debug.advance(0.2));
check(await page.evaluate(() => __G.state === 'boarding' && document.getElementById('msg').textContent.includes('まってね')), 'のりおり中は レバーを入れても 発車しない');
await page.click('[data-notch="B5"]');
check(await until("__G.state==='ready'"), 'のり終わると ドアが しまって 発車まち');
g = await page.evaluate(() => ({ door: __G.door, camera: __G.camera, people: __G.people }));
check(g.door === 0 && g.camera === 'cab', 'ドアが しまり、運転席の カメラに もどる');
const small = await page.$$eval('button, .lever .row', es => es.filter(e => e.offsetParent && (e.offsetWidth < 44 || e.offsetHeight < 44)).map(e => e.textContent));
check(small.length === 0, 'すべてのボタン・ノッチが44px以上 ' + (small.length ? JSON.stringify(small) : ''));

log('■ 発車（画面のレバーを操作・実時間）');
await page.evaluate(() => __G.debug.pause(false));
const s0 = await page.evaluate(() => __G.s);
await page.click('[data-notch="P3"]');
await page.waitForTimeout(3000);
g = await page.evaluate(() => ({ state: __G.state, s: __G.s, kmh: __G.kmh, notch: __G.notch }));
log('   ', JSON.stringify(g));
check(g.state === 'run' && g.s > s0 && g.kmh > 0.3 && g.notch === 'P3', '発車して動いている');
const snd = await page.evaluate(() => __G.sound);
log('   音:', JSON.stringify(snd));
check(snd.on && snd.running && snd.rumble > 0 && snd.motor > 0, '走る音（ゴーッ・モーター）が鳴っている');
await page.evaluate(() => __G.debug.pause(true));

log('■ 視点切替（0.3秒フェード・操作UIの位置は変わらない）');
const box1 = await page.locator('.lever').boundingBox();
const sp1 = await page.locator('.speedo').boundingBox();
// 暗転した瞬間の視点を記録する
await page.evaluate(() => { window.__fadeLog = []; new MutationObserver(() => __fadeLog.push(document.getElementById('fade').style.opacity + ':' + __G.cameraShown)).observe(document.getElementById('fade'), { attributes: true }); });
await page.click('#viewBtn');
await page.waitForTimeout(900);
const fadeLog = await page.evaluate(() => __fadeLog);
log('   フェード:', fadeLog.join(' → '));
const shownMid = (fadeLog[0] || '').split(':')[1];
const box2 = await page.locator('.lever').boundingBox();
const sp2 = await page.locator('.speedo').boundingBox();
check(fadeLog[0] === '1:cab' && fadeLog[1] === '0:chase', '暗転 → 視点きりかえ → 明るく（0.15秒+0.15秒）');
check(await page.evaluate(() => __G.view === 'chase' && __G.cameraShown === 'chase'), '追従視点に切替');
check(JSON.stringify(box1) === JSON.stringify(box2) && JSON.stringify(sp1) === JSON.stringify(sp2), 'レバー・速度計の位置が同じ');
check(await page.evaluate(() => document.getElementById('cab').classList.contains('hidden')), '追従視点では窓枠を消す');
await page.screenshot({ path: `${OUT}/shot_chase_run.png` });
await page.click('#viewBtn'); await page.waitForTimeout(700);
check(await page.evaluate(() => __G.view) === 'cab', '運転席視点に戻る');
check(await page.evaluate(() => document.elementFromPoint(innerWidth / 2, 40)?.closest('#stationBar') !== null), '運転席視点でも 駅名が 窓枠の上に見える');

log('■ 自動運転で次の駅へ（ノッチ変更は画面のレバーをクリック）');
const course = await page.evaluate(() => __G.course);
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
      if (T.braking || need > 0.6) {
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
let cams = new Set(), msgs = new Set(), window_msgBox = null;
for (let i = 0; i < 400; i++) {
  const r = await page.evaluate(() => __T.drive(1));
  const st = await page.evaluate(() => [__G.camera, document.getElementById('msg').classList.contains('hidden') ? '' : document.getElementById('msg').textContent]);
  cams.add(st[0]); if (st[1]) msgs.add(st[1]);
  if (st[1] && !window_msgBox) window_msgBox = await page.evaluate(() => { const r = document.getElementById('msg').getBoundingClientRect(); return { top: r.top, bottom: r.bottom, h: innerHeight }; });
  if (r.done) break;
  if (r.want) { await page.click(`[data-notch="${r.want}"]`); await page.evaluate(() => __T.clicks++); }
}
const T = await page.evaluate(() => ({ t: __T.t, maxOver: __T.maxOver, clicks: __T.clicks }));
log(`   レバー操作 ${T.clicks} 回, 走行 ${T.t.toFixed(1)} 秒, 制限超過 最大 ${T.maxOver.toFixed(1)}km/h`);
check(window_msgBox && window_msgBox.top > window_msgBox.h * 0.75, '案内は 画面の下（運転台のところ）に出る ' + JSON.stringify(window_msgBox));
log('   出たカメラ:', [...cams].join(','), ' / 出たメッセージ:', [...msgs].join(' | '));
check(cams.has('bridge'), '鉄橋で カメラが かわる');
check([...msgs].some(m => m.includes('もうすぐ ブレーキ')), '「もうすぐ ブレーキ」を つたえる');
check(await page.evaluate(() => __G.sound.joints) > 10, 'レールの つなぎめの音（タタン）が 鳴る (' + await page.evaluate(() => __G.sound.joints) + '回)');
g = await page.evaluate(() => ({ s: __G.s, v: __G.v, state: __G.state, r: __G.lastResult, target: __G.target, camera: __G.camera }));
log('   停車:', JSON.stringify({ s: g.s.toFixed(2), stop: g.target.s, err: g.r && g.r.err.toFixed(2), score: g.r && g.r.score, title: g.r && g.r.title }));
check(g.state === 'result' && g.v === 0, '次の駅で停車して採点された');
check(g.r && g.r.pass && Math.abs(g.r.err) <= 2, '停止位置 ±2m 以内で合格');
check(g.camera === 'platform' && !(await page.evaluate(() => __G.resultShown)), '止まると ホームのカメラ（結果はまだ出ない）');
await page.evaluate(() => __G.debug.advance(1.6));
const alight = await page.evaluate(() => __G.people);
await page.waitForTimeout(400);
await page.screenshot({ path: `${OUT}/shot_alighting.png` });
check(await until('__G.resultShown'), 'おきゃくさんが おりたあと 結果画面');
log('   おりている人をふくめ ホームに ' + alight + '人');
await page.waitForTimeout(300);
await page.screenshot({ path: `${OUT}/shot_result.png` });

log('■ 次の駅へ');
await page.click('#btnNext');
g = await page.evaluate(() => ({ state: __G.state, target: __G.target }));
check(g.state === 'boarding' && g.target.name === course.stations[2].name, '2区間目：のりおり → 発車まち');
await until("__G.state==='ready'");
await page.click('[data-notch="P3"]');
await page.evaluate(() => { __T.braking = false; __G.debug.advance(0.1); });
for (let i = 0; i < 400; i++) {
  const r = await page.evaluate(() => __T.drive(1));
  cams.add(await page.evaluate(() => __G.camera));
  if (r.done) break;
  if (r.want) await page.click(`[data-notch="${r.want}"]`);
}
g = await page.evaluate(() => ({ r: __G.lastResult }));
check(g.r && g.r.pass, '2区間目も ±2m で合格 (ずれ ' + (g.r ? g.r.err.toFixed(2) : '-') + 'm)');
check(cams.has('tunnel'), 'トンネルの手前で カメラが かわる');
await until('__G.resultShown');
const lv3time = await page.evaluate(() => __G.playTime);
log(`   Lv3 1回の時間 ${lv3time.toFixed(1)} 秒（カメラ: ${[...cams].join(',')}）`);
check(lv3time > 90 && lv3time < 140, 'Lv3も 1回 約2分');
await page.click('#btnFinish');

log('■ 120Hz/60Hz で速度が同じか');
const hz = await page.evaluate(() => {
  const d = __G.debug, run = (fps, sec) => { d.reset(); d.setNotch('P3'); for (let i = 0; i < Math.round(sec * fps); i++) d.frameStep(1 / fps); return { s: __G.s, v: __G.v }; };
  const a = run(60, 12), b = run(120, 12), c = run(144, 12), slow = run(15, 12);
  d.reset(); return { a, b, c, slow };
});
log('   60Hz', JSON.stringify(hz.a), '\n    120Hz', JSON.stringify(hz.b), '\n    144Hz', JSON.stringify(hz.c), '\n    15fps(dt上限1/30)', JSON.stringify(hz.slow));
check(hz.a.v > 0 && Math.abs(hz.a.v - hz.b.v) < 1e-6 && Math.abs(hz.a.s - hz.b.s) < 1e-6, '60Hz と 120Hz で位置・速度が一致');
check(Math.abs(hz.a.v - hz.c.v) < 0.02, '144Hz でもほぼ一致');
check(hz.slow.s < hz.a.s, '15fpsでは dt上限1/30 のためゆっくり（ワープしない）');

log('■ 最高速度80km/h');
const vmax = await page.evaluate(() => { const d = __G.debug; d.leg(0); d.setNotch('P3'); let k = 0; for (let i = 0; i < 1500; i++) { d.advance(0.1); k = Math.max(k, __G.kmh); } return k; });
check(vmax <= 80.0001 && vmax > 79, '最高速度 ' + vmax.toFixed(2) + ' km/h');

log('■ スクリーンショット（鉄橋・トンネル）');
const shotAt = async (name, leg, s, view) => {
  await page.evaluate(([leg, view]) => { __G.debug.leg(leg); __G.debug.setView(view, false); }, [leg, view]);
  await page.evaluate(s => { const d = __G.debug; d.setNotch('P3'); for (let i = 0; i < 4000 && __G.s < s && __G.state !== 'result'; i++) { d.advance(0.1); if (__G.kmh > 55) d.setNotch('N'); } }, s);
  await page.waitForTimeout(500); await page.screenshot({ path: `${OUT}/${name}.png` });
  return page.evaluate(() => __G.camera);
};
log('   鉄橋の手前:', await shotAt('shot_cine_bridge', 0, course.bridge.s0 + 10, 'cab'));
log('   トンネルの手前:', await shotAt('shot_cine_tunnel', 1, course.tunnel.s0 - 20, 'cab'));
await shotAt('shot_chase_tunnel', 1, course.tunnel.s0 - 30, 'chase');

log('■ Lv2（できるかな）');
await page.evaluate(() => { __G.debug.setView('cab', false); });
await page.click('#menuBtn');
await page.click('#lv2');
g = await page.evaluate(() => ({ level: __G.level, state: __G.state, notch: __G.notch, markers: __G.markers }));
log('   帯の位置', JSON.stringify(g.markers.map(m => ({ yellow: +m.yellow.toFixed(1), red: m.red }))));
check(g.level === 2 && g.state === 'boarding' && g.notch === 'STOP', 'Lv2・のりおり中・「とまる」で始まる');
check(await page.$$eval('.lv2pad button', bs => bs.length === 3 && bs.every(b => b.offsetHeight >= 44 && b.offsetWidth >= 44)), '3段レバー（大きいボタン3つ・44px以上）');
check(await page.$('.speedo') === null && await page.$('.lever') === null, 'Lv3の速度計・ワンハンドルは出ない');
check(await page.$eval('[data-notch="STOP"] .ic', e => e.textContent) === '■', '「とまる」の しるしは ■');
// late: きいろの帯を何m すぎてから「とまる」を押すか
const runLv2 = async (late, leg = 0) => {
  const m = (await page.evaluate(() => __G.markers))[leg];
  await page.click('[data-notch="GO"]');
  let msg = new Set();
  for (let i = 0; i < 3000; i++) {
    const [s, tx] = await page.evaluate(() => { __G.debug.advance(0.25); const e = document.getElementById('msg'); return [__G.s, e.classList.contains('hidden') ? '' : e.textContent]; });
    if (tx) msg.add(tx);
    if (s >= m.yellow + late) break;
  }
  await page.click('[data-notch="STOP"]');
  await page.evaluate(() => { for (let i = 0; i < 400 && __G.state === 'run'; i++) { __G.debug.advance(0.25); if (__G.v === 0) break; } });
  const out = await page.evaluate(() => ({ state: __G.state, r: __G.lastResult, kmh: __G.kmh }));
  if (out.state === 'result') await until('__G.resultShown');
  out.msgs = [...msg];
  return out;
};
let r2 = await runLv2(0);
log('   きいろの帯ちょうどで「とまる」:', JSON.stringify({ err: r2.r.err.toFixed(2), score: r2.r.score, title: r2.r.title }));
log('   出たメッセージ:', r2.msgs.join(' | '));
check(r2.state === 'result' && r2.r.pass && Math.abs(r2.r.err) <= 5, '±5m 以内で合格');
check(r2.msgs.some(m => m.includes('もうすぐ ブレーキ')) && !r2.msgs.some(m => m.includes('もうすぐ きいろ')), '「もうすぐ ブレーキだよ」と つたえる');
await page.screenshot({ path: `${OUT}/shot_lv2_result.png` });
await page.click('#btnRetry');
r2 = await runLv2(12);
log('   きいろの帯を12m すぎて「とまる」:', JSON.stringify({ err: r2.r.err.toFixed(2), score: r2.r.score, title: r2.r.title }));
check(r2.r.pass, 'すこし おくれて押しても合格できる（ブレーキ補助）');
await page.click('#btnRetry');
r2 = await runLv2(-150);
check(r2.state === 'run' && r2.kmh === 0, '早く止まると採点されず「もうすこし すすもう」');
r2 = await runLv2(0);
check(r2.r && r2.r.pass, 'もう一度すすんで 合格');

log('■ 1回あそぶ時間（Lv2・きいろの帯で「とまる」・結果はすぐ次へ）');
const themes = [];
await page.click('#menuBtn');
for (let round = 0; round < 2; round++) {
  await page.click('#lv2');
  themes.push(await page.evaluate(() => __G.theme));
  for (let leg = 0; leg < 2; leg++) {
    await runLv2(0, leg);
    await page.click(leg === 0 ? '#btnNext' : '#btnFinish');
  }
  const pt = await page.evaluate(() => __G.playTime);
  log(`   ${round + 1}回目 けしき=${themes[round]}  あそぶ時間 ${pt.toFixed(1)} 秒`);
  if (round === 0) check(pt > 90 && pt < 130, '1回 約2分（' + pt.toFixed(0) + '秒）');
  await page.click('#btnTitle');
}
check(themes[0] !== themes[1], 'おまかせ：つづけて あそぶと けしきが かわる（' + themes.join(' → ') + '）');
await page.screenshot({ path: `${OUT}/shot_title_next.png` });

log('■ よるの まち：ライト');
await page.click('[data-theme="5"]');
await page.click('#lv2');
check(await page.evaluate(() => __G.theme === 'night' && __G.headlight > 0), 'よるは 電車の ライトが つく');
await page.evaluate(() => { __G.debug.advance(6); __G.debug.setNotch('GO'); __G.debug.advance(15); });
await page.waitForTimeout(600);
await page.screenshot({ path: `${OUT}/shot_night.png` });
await page.click('#menuBtn');
await page.click('[data-theme="0"]');
await page.click('#lv2');
check(await page.evaluate(() => __G.theme === 'spring' && __G.headlight === 0), 'ひるは ライトを けす');
await page.click('#sndBtn');
check(await page.evaluate(() => __G.sound.on === false), '🔊ボタンで 音を けせる');
await page.click('#sndBtn');

check(errors.length === 0, 'コンソールエラーなし ' + (errors.length ? errors.join(' | ') : ''));
await browser.close();
log(failures ? `\n結果: ${failures} 件失敗` : '\n結果: すべて合格');
process.exit(failures ? 1 : 0);
