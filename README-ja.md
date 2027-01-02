# dsh-batch-triage

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

DSH `>=0.2.1-0 <0.5.0-0 || >=0.2.3-0 <0.5.0-0` · Node `^22.19.0 || >=24.0.0` · Apache-2.0

**明確なチケットはルールで即決し、判定できないものは必ず人へ渡します — 黙って `routine` に落とすことはありません。**

モデル不要・外部サービス不要・通信なし・API キー不要の DeepSeek Harness プラグインです。

## クイックスタート

```sh
dsh plugin --profile <name> add dsh-batch-triage
```

導入後、`batch_triage` ツールでチケットを一括分類できます。

## ルール優先の理由

大量のチケットを 1 件ずつモデルへ送る代わりに、決定論的 `prefilter` を主経路に置きます。明確な障害や質問はルールで即決し、本版では残差をモデルへ送らず明示的に報告します。

## 最も重要なルール

> **ルールが明示的に一致しない限り、項目は決して `routine` になりません。**

空本文・不一致・モデル未設定・予算超過はすべて `needs_review` になります。質問文と障害報告が混在する場合も故障ガードが `needs_review` + `MALFUNCTION_REPORTED` とします。`decidedBy` は `prefilter`、`unavailable`、`budget` を区別します。

## ルールが見る内容

構造化フィールド（`severity: critical`、`security: true`、`data_loss: true`、`reporter_tier: enterprise`）は本文より優先されます。その他はクラス優先順位（`urgent` > `needs_review` > `routine`）で決定します。

## 終了コード

優先順位（`lib/exit.mjs`）：`2` 使用法 → `3` 設定/重複 ID → `4` 空スキャン → `7` ゼロ予算 → `6` モデル不可 → `5` 期待不一致 → `1` 検出あり（失敗ではない）→ `0` 問題なし。`CI_ACCEPTED` は `{0, 1, 6}` です。

## 上限は決定であり、黙殺ではない

予算超過項目は `needs_review` + `BUDGET_EXHAUSTED` となり `budgetRefusals` に計上されます。`modelStateCap: 0` は読み込み時に `TRIAGE_BAD_CONFIG`（exit `2`）で拒否されます。

## 上限と検証

既定は 1 回 1–64 件（`maxItems` で調整可能）。超過時は切り捨てず拒否し、重複 `id` はマージせず exit `3` で拒否します。

## `failOn` の動作

`failOn` は検出（exit `1`）に含める分類を制御します：`any`（既定：`urgent`、エスカレーション、`needs_review`）、`urgent`（`urgent` のみ）、`none`（レポートのみ）。

## `tau` ができること・できないこと

本版では信頼度スコアが存在しないため、`tau` は `needs_review` をエスカレーションするのみで、ダウングレードは決して行いません。

## 設定

設定キー：`maxItems`、`tau`、`modelStateCap`、`tokenCap`、`failOn`、`timeoutMs`、`batchSize`：

```yaml
- insert:
    - id: batch_triage
      name: dsh-batch-triage
      config:
        maxItems: 64
        tau: null
        modelStateCap: null
        tokenCap: null
        failOn: any
        timeoutMs: 20000
        batchSize: 16
```

## 本版で効かないオプション

モデル層がない本版では `policyId`、`tokenCap`、`timeoutMs`、`batchSize` は実効しませんが、範囲検証は維持されます。`failOn` は本版でも有効です。

## 未知の severity への挙動

認識できない `severity`（例：`P4`）は無視せず `needs_review` + `FIELD_SEVERITY_UNRECOGNISED` に分類し、誤って `routine` に落ちるのを防ぎます。

## 本版に含まれないもの

モデル層（`modelClass` は `unavailable` を報告）、`policyId` 読み込み、`tokenCap` 強制は本版に含まれません。

## 動作要件

Node `^22.19.0 || >=24.0.0`。ランタイム依存ゼロ。`@deepseek-ai/cordis` は任意 peer です。

## テスト

```sh
npm test
npm run verify:artifacts
npm run check:readmes
```

## ライセンス

[Apache-2.0](LICENSE)。

## DSH 互換性

DeepSeek Harness `0.4.0-rc.1` 互換確認済み（`engines.dsh`: `>=0.2.1-0 <0.5.0-0 || >=0.2.3-0 <0.5.0-0`）。
