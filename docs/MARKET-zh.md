# 工单批量分诊（dsh-batch-triage）

## 解决什么问题

面对大批量工单，逐条调用模型成本高且不稳定。`dsh-batch-triage` 将确定性规则预筛（prefilter）放在主路径上：清晰工单直接由规则分类，任何规则无法判定的条目（空正文、无匹配规则、无模型、预算耗尽）一律返回 `needs_review`，绝不会被悄悄标成 `routine`。

## 核心亮点

- **绝不静默降级为 `routine`**：仅当规则明确命中且未触发故障守卫（`MALFUNCTION_REPORTED`）时才可能判为 `routine`；结构化高优字段（`severity: critical`、`security: true`、`data_loss: true`、`reporter_tier: enterprise`）优先于正文措辞。
- **类别优先级而非位置优先级**：`urgent` > `needs_review` > `routine`，即使调用方自定义 `rules` 顺序，疑问句规则也无法吞掉故障报告。
- **显式退出码阶梯与 `failOn` 策略**：清晰区分 `0`（无发现）、`1`（有发现，非失败）、`2`（用法/配置错误）、`3`（重复 ID）、`6`（模型不可用覆盖缺口）；`CI_ACCEPTED` 导出 `{0, 1, 6}`。
- **纯本地零外联**：零运行时依赖，不调模型、不连服务、不联网、不需要 API key。

## 装完后第一句试试

> 使用 dsh-batch-triage 对当前工作区执行一次快速检查并输出结构化摘要。

## 权限与安全边界

- **无模型/无网络**：本版不包含模型层，残差条目如实报告 `modelClass: unavailable` 并退出码 `6`，不伪造置信度。
- **拒绝截断与重复合并**：超过 `maxItems`（默认 64）或存在重复 `id` 时直接拒绝而非静默截断/合并。
- **诚实标注无效键**：`policyId`、`tokenCap`、`timeoutMs`、`batchSize` 在无模型层时仍做范围校验但明确声明当前不生效。
