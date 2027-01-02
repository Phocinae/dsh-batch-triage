# dsh-batch-triage

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

DSH `>=0.2.1-0 <0.5.0-0 || >=0.2.3-0 <0.5.0-0` · Node `^22.19.0 || >=24.0.0` · Apache-2.0

**규칙으로 명확한 티켓을 먼저 분류하고, 규칙이 판정할 수 없는 항목은 모두 사람에게 넘깁니다 — 절대 몰래 `routine`으로 분류하지 않습니다.**

모델 없음 · 서비스 없음 · 네트워크 없음 · API 키 불필요.

## 빠른 시작

```sh
dsh plugin --profile <name> add dsh-batch-triage
```

설치 후 `batch_triage` 도구로 티켓 배치를 결정론적으로 분류할 수 있습니다.

## 규칙을 먼저 두는 이유

대량 티켓마다 모델을 호출하는 대신 결정론적 `prefilter`를 주 경로로 사용합니다. 명확한 사례는 규칙이 즉시 분류하며, 본 버전은 잔여 항목을 모델로 보내지 않고 사실대로 보고합니다.

## 가장 중요한 규칙

> **규칙이 명시하지 않는 한 어떤 항목도 `routine`이 되지 않습니다.**

빈 본문, 규칙 미일치, 모델 미구성, 예산 소진은 모두 `needs_review`를 반환합니다. 질문과 장애 보고가 섞인 티켓도 장애 가드가 `needs_review` + `MALFUNCTION_REPORTED`로 처리합니다. `decidedBy`는 `prefilter`, `unavailable`, `budget`을 구분합니다.

## 규칙이 확인하는 항목

구조화 필드(`severity: critical`, `security: true`, `data_loss: true`, `reporter_tier: enterprise`)가 본문보다 우선하며, 그 외에는 클래스 우선순위(`urgent` > `needs_review` > `routine`)로 판정합니다.

## 종료 코드

우선순위(`lib/exit.mjs`): `2` 사용법 → `3` 설정/중복 ID → `4` 빈 스캔 → `7` 0 예산 → `6` 모델 불가 → `5` 기대 불일치 → `1` 발견 있음(실패 아님) → `0` 정상. `CI_ACCEPTED`는 `{0, 1, 6}`입니다.

## 상한은 결정이지 묵시적 누락이 아니다

예산 초과 항목은 `needs_review` + `BUDGET_EXHAUSTED`로 기록되며 `budgetRefusals`에 집계됩니다. `modelStateCap: 0`은 로드 시 `TRIAGE_BAD_CONFIG`(exit `2`)로 거부됩니다.

## 한도 및 검증

기본 1–64건(`maxItems`로 조정). 초과 시 잘라내지 않고 거부하며, 중복 `id`는 병합하지 않고 exit `3`으로 거부합니다.

## `failOn` 동작

`failOn`은 exit `1` 조건을 지정합니다: `any`(기본값: `urgent`, 에스컬레이션, `needs_review`), `urgent`(`urgent`만), `none`(보고 전용).

## `tau`가 할 수 있는 것과 없는 것

본 버전에는 신뢰도 점수가 없으므로 `tau`는 `needs_review` 항목을 에스컬레이션할 뿐 절대 등급을 낮추지 않습니다.

## 구성

지원 키: `maxItems`, `tau`, `modelStateCap`, `tokenCap`, `failOn`, `timeoutMs`, `batchSize`:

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

## 본 버전에서 동작하지 않는 옵션

모델 계층이 없는 본 버전에서는 `policyId`, `tokenCap`, `timeoutMs`, `batchSize`가 동작하지 않지만 로드 시 범위 검증은 유지됩니다. `failOn`은 본 버전에서도 동작합니다.

## 알 수 없는 severity 처리

인식되지 않는 `severity`(예: `P4`)는 무시하지 않고 `needs_review` + `FIELD_SEVERITY_UNRECOGNISED`로 분류합니다.

## 본 버전에 없는 것

모델 계층(`modelClass`는 `unavailable`), `policyId` 정책 로딩, `tokenCap` 강제 적용은 본 버전에 포함되지 않습니다.

## 요구 사항

Node `^22.19.0 || >=24.0.0`. 런타임 의존성 없음. `@deepseek-ai/cordis`는 선택적 peer입니다.

## 테스트

```sh
npm test
npm run verify:artifacts
npm run check:readmes
```

## 라이선스

[Apache-2.0](LICENSE).

## DSH 호환성

DeepSeek Harness `0.4.0-rc.1` 호환 확인 완료(`engines.dsh`: `>=0.2.1-0 <0.5.0-0 || >=0.2.3-0 <0.5.0-0`).
