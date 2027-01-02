# dsh-batch-triage

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

DSH `>=0.2.1-0 <0.5.0-0 || >=0.2.3-0 <0.5.0-0` · Node `^22.19.0 || >=24.0.0` · Apache-2.0

**規則判掉簡單的工單。規則判不了的一律交給人 —— 永遠不會被悄悄記成 `routine`。**

不調模型、不連服務、不聯網、不需要 API key。

## 快速上手

```sh
dsh plugin --profile <name> add dsh-batch-triage
```

安裝後即可使用 `batch_triage` 工具：規則先判清楚的工單，判不了的一律返回 `needs_review`，絕不會悄悄記成 `routine`。

## 為什麼規則在先

大批工單不適合逐條呼叫模型。`prefilter` 先覆蓋每一條：明確案例由規則直接分類，只有殘差才可能交給模型，而本版不呼叫模型並如實標註。

## 最重要的那條規則

> **一條 item 只有在規則明確命中的情況下才是 `routine`。**

空正文、無規則命中、未配模型或預算耗盡一律產出 `needs_review`。當疑問句與故障報告出現在同一工單時，故障守衛會改判 `needs_review` + `MALFUNCTION_REPORTED`。`decidedBy` 區分 `prefilter`、`unavailable` 與 `budget`。

## 規則看什麼

結構化欄位（`severity: critical`、`security: true`、`data_loss: true`、`reporter_tier: enterprise`）優先於正文；其餘按類別優先順序（`urgent` > `needs_review` > `routine`）決定，不依賴規則表位置。

## 退出碼

优先级阶梯（`lib/exit.mjs`）：`2` 用法 → `3` 設定/重複 ID → `4` 空掃描 → `7` 零預算 → `6` 模型不可用 → `5` 斷言失敗 → `1` 有發現（非失敗）→ `0` 乾淨。CI 接受集合 `CI_ACCEPTED` 為 `{0, 1, 6}`；summary 始終保留 `urgentIds` 與 `escalatedIds`。

## 上限是決定，不是靜默丟棄

超出預算的條目記為 `needs_review` + `BUDGET_EXHAUSTED` 並計入 `budgetRefusals`。`modelStateCap: 0` 在載入時直接以 `TRIAGE_BAD_CONFIG`（exit `2`）拒絕。

## 上限與校驗

預設每次 1–64 條（由 `maxItems` 控制）；超過上限直接拒絕而非截斷，重複 `id` 以 exit `3` 拒絕而非合併。

## `failOn` 做什麼

`failOn` 決定哪些類別計為發現（exit `1`）：`any`（預設：urgent、升級或任何 `needs_review`）、`urgent`（僅 urgent）、`none`（僅輸出報告）。無模型且含殘差時 exit `6` 優先於 exit `1`。

## `tau` 在這裡能做什麼、不能做什麼

本版沒有置信度分數，`tau` 僅允許讓 `needs_review` 條目升級，絕不降級。

## 設定

支援的設定鍵包括 `maxItems`、`tau`、`modelStateCap`、`tokenCap`、`failOn`、`timeoutMs` 與 `batchSize`：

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

## 本版無效的選項

在沒有模型層時，`policyId`、`tokenCap`、`timeoutMs`、`batchSize` 不產生實際效果，但仍在載入期執行範圍校驗；`failOn` 在出廠路徑即生效。

## 規則遇到不認識的 severity 會怎樣

無法辨識的 `severity`（如 `P4`）不會被忽略，而是判為 `needs_review` + `FIELD_SEVERITY_UNRECOGNISED`，避免真實優先級靜默變成 `routine`。

## 本版沒有的東西

本版不含模型層（`modelClass` 如實回報 `unavailable`），也不執行 `policyId` 檔案載入或 `tokenCap` 扣減。

## 環境要求

Node `^22.19.0 || >=24.0.0`，零執行期依賴，`@deepseek-ai/cordis` 為可選 peer。

## 測試

```sh
npm test
npm run verify:artifacts
npm run check:readmes
```

## 授權條款

[Apache-2.0](LICENSE)。

## DSH 相容性

已驗證相容 DeepSeek Harness `0.4.0-rc.1`（`engines.dsh`: `>=0.2.1-0 <0.5.0-0 || >=0.2.3-0 <0.5.0-0`）。
