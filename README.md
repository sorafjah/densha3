# densha3 — でんしゃの うんてんし（3D）

特別支援学級の中学生向けの、電車の運転士体験アプリです。iPad Safari 向けの単一HTMLファイル（`index.html`）です。

公開ページ: https://sorafjah.github.io/densha3/

## レベル

| レベル | なまえ | そうさ | 合格 | じょうきょう |
|---|---|---|---|---|
| 1 | たのしく | 「すすむ」「とまる」ボタン、自動減速 | — | じゅんびちゅう |
| 2 | できるかな | 3段レバー（すすむ・そのまま・とまる）、黄（ブレーキ開始）と赤（停止位置）の帯 | ±5m | ✅ |
| 3 | じょうずに | ワンハンドル（P3〜P1/N/B1〜B5/非常）、速度計、制限速度標識 | ±2m | ✅ |
| 4 | ほんかく | ツーハンドル、信号・ATS・勾配・時刻表 | ±50cm | じゅんびちゅう |

### Lv2 の動き
- 「すすむ」は 50km/h まで加速し、それ以上は自動で一定になります。
- 「そのまま」は今のはやさを保ちます。
- 「とまる」は 0.75m/s² のブレーキです。黄色の帯は、50km/h から「とまる」にすると赤い帯で止まる位置に置いてあります。
- 黄色の帯を過ぎてから「とまる」にすると、赤い帯に止まれるようにブレーキの強さを自動で調整します（補助）。

## 構成
- `index.html` … アプリ本体（Three.js r160 を cdn.jsdelivr.net から読み込み、物理エンジンなし）
- `tests/test_train.mjs` … Playwright 自動テスト

レベルは `LEVELS` 配列で管理し、各レベルの `create()` が操作パネル・加速度・採点・線路上の補助表示を返します。

## テスト

```bash
node tests/test_train.mjs
```

CDN に届かない環境では、同じ版の three.module.js のパスを引数に渡すと差し替えて実行します。

```bash
node tests/test_train.mjs path/to/three.module.js
```

`window.__G` で状態（`s`, `v`, `kmh`, `notch`, `view`, `level`, `state`, `target`, `limit`, `markers`, `lastResult`）を確認できます。
