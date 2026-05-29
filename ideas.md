# 4レーン音楽ゲーム デザインアイデア

## アプローチ A: サイバーパンク・ネオン

<response>
<text>
**Design Movement**: サイバーパンク / ネオノワール

**Core Principles**:
- 暗闇の中で輝くネオンカラーの対比
- 鋭角的・幾何学的なUI要素
- 情報密度の高いHUD風レイアウト
- グリッチ・スキャンライン効果

**Color Philosophy**:
- 背景: 深い黒 (#0a0a0f) とダークネイビー
- アクセント: シアン (#00ffff)、マゼンタ (#ff00ff)、電気ブルー (#0066ff)
- ノーツカラー: レーンごとに異なるネオン色
- 感情的意図: 緊張感・没入感・未来感

**Layout Paradigm**:
- ゲーム画面: 縦型レーン、下部に判定ライン
- メニュー: 非対称グリッド、左寄せのタイトル
- スコア表示: HUDスタイル、コーナー配置

**Signature Elements**:
- スキャンライン効果 (CRT風)
- グリッチアニメーション
- ネオングロー (box-shadow多用)

**Interaction Philosophy**:
- ノーツヒット時: 爆発的なパーティクル
- ミス時: 赤いフラッシュ + グリッチ
- コンボ継続: ネオンの輝き増大

**Animation**:
- ノーツ落下: 線形 (一定速度)
- ヒットエフェクト: 60fps、100ms以内
- レーンフラッシュ: 50ms点灯

**Typography System**:
- タイトル: Orbitron (SF感)
- スコア: Share Tech Mono (等幅)
- UI: Rajdhani (読みやすい未来感)
</text>
<probability>0.08</probability>
</response>

## アプローチ B: ミニマル・モノクローム + アクセントカラー

<response>
<text>
**Design Movement**: スイスデザイン / モダンミニマリズム

**Core Principles**:
- 余白と形の純粋な対話
- タイポグラフィが主役
- 機能美の追求
- 色の節制による集中力向上

**Color Philosophy**:
- 背景: オフブラック (#111114)
- レーン: 微妙なグレーグラデーション
- アクセント: 単色 (白のみ、またはゴールド一色)
- 感情的意図: 集中・クリーン・プロフェッショナル

**Layout Paradigm**:
- 中央縦型レーン、極限まで削ぎ落としたUI
- スコアは最小限の数字のみ
- メニューは大きなタイポグラフィ主導

**Signature Elements**:
- 細いラインによるレーン区切り
- 数字の大きな表示
- ネガティブスペースの活用

**Interaction Philosophy**:
- ヒット: シンプルな白フラッシュ
- ミス: 微細な振動のみ
- コンボ: 数字カウンターのみ

**Animation**:
- 全て100ms以内
- イーズアウト統一
- パーティクルなし

**Typography System**:
- タイトル: Space Grotesk Bold
- スコア: JetBrains Mono
- UI: Inter (例外的に使用)
</text>
<probability>0.05</probability>
</response>

## アプローチ C: アーケード・レトロフューチャー

<response>
<text>
**Design Movement**: アーケードゲーム / 80年代レトロフューチャー

**Core Principles**:
- ビビッドカラーの大胆な使用
- 立体感・奥行き表現
- 祝祭的・エネルギッシュな雰囲気
- アーケード筐体のUI美学

**Color Philosophy**:
- 背景: 深い紫 (#1a0533) から黒へのグラデーション
- レーン: 4色 (赤・青・緑・黄) の鮮やかな区分け
- スコア: 金色 (#ffd700)
- 感情的意図: 興奮・楽しさ・競争心

**Layout Paradigm**:
- 台形パースペクティブのレーン (奥行き感)
- 上部にスコア・コンボ、下部に判定ライン
- サイドにコンボメーター

**Signature Elements**:
- レーンの台形パース表現
- 星・ダイヤモンド型ノーツ
- 爆発エフェクト (パーティクル多用)

**Interaction Philosophy**:
- ヒット: カラフルな爆発
- PERFECT: 金色の輝き
- コンボ: 炎エフェクト

**Animation**:
- ノーツ: 台形パース + 落下
- ヒット: 200ms爆発アニメーション
- コンボ数: バウンスアニメーション

**Typography System**:
- タイトル: Bebas Neue (力強い)
- スコア: Press Start 2P (レトロ)
- UI: Exo 2 (SF感)
</text>
<probability>0.07</probability>
</response>

---

## 選択: アプローチ A — サイバーパンク・ネオン

DJMAXやEZ2ONの雰囲気に最も近く、没入感と視覚的インパクトが最大のため選択。
