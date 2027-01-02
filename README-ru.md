# dsh-batch-triage

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

DSH `>=0.2.1-0 <0.5.0-0 || >=0.2.3-0 <0.5.0-0` · Node `^22.19.0 || >=24.0.0` · Apache-2.0

**Правила разбирают очевидные тикеты. Всё, что правила не могут отнести к категории, передаётся человеку (`needs_review`) — никогда не списывается тихо в `routine`.**

Без модели, без внешнего сервиса, без сети, без API-ключа.

## Быстрый старт

```sh
dsh plugin --profile <name> add dsh-batch-triage
```

После установки инструмент `batch_triage` детерминированно сортирует пакеты тикетов.

## Почему правила первыми

Вызывать модель на каждый тикет в большом пакете дорого и нестабильно. Детерминированный `prefilter` — основной путь: он сразу закрывает явные случаи, а в этой версии модель для остатка не вызывается.

## Самое важное правило

> **Элемент никогда не становится `routine`, если это явно не установило правило.**

Пустой текст, отсутствие совпадений, недоступная модель или исчерпанный бюджет дают `needs_review`. Если вопрос содержит сообщение о сбое, защитный слой возвращает `needs_review` + `MALFUNCTION_REPORTED`. `decidedBy` различает `prefilter`, `unavailable` и `budget`.

## Что проверяют правила

Структурированные поля (`severity: critical`, `security: true`, `data_loss: true`, `reporter_tier: enterprise`) имеют приоритет над текстом; иначе побеждает старший класс (`urgent` > `needs_review` > `routine`).

## Коды выхода

Лестница приоритетов (`lib/exit.mjs`): `2` вызов → `3` конфиг/дубликат ID → `4` пустой скан → `7` нулевой бюджет → `6` модель недоступна → `5` ожидание → `1` находки (не сбой) → `0` чисто. `CI_ACCEPTED` равен `{0, 1, 6}`.

## Лимит — это решение, а не скрытое отбрасывание

Элементы сверх бюджета получают `needs_review` + `BUDGET_EXHAUSTED` (`budgetRefusals`). `modelStateCap: 0` отклоняется при загрузке с `TRIAGE_BAD_CONFIG` (exit `2`).

## Лимиты и валидация

По умолчанию 1–64 элемента (`maxItems`). Превышение отклоняется без усечения; дубликаты `id` отклоняются с exit `3`.

## Что делает `failOn`

Определяет, что считается находкой (exit `1`): `any` (по умолчанию: `urgent`, эскалации или `needs_review`), `urgent` (только `urgent`), `none` (только отчёт).

## Что может и чего не может `tau` здесь

Без оценок уверенности в этой версии `tau` может только эскалировать `needs_review` и никогда не понижает категорию.

## Конфигурация

Поддерживаемые ключи: `maxItems`, `tau`, `modelStateCap`, `tokenCap`, `failOn`, `timeoutMs` и `batchSize`:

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

## Неактивные опции в этой версии

Без модельного слоя `policyId`, `tokenCap`, `timeoutMs` и `batchSize` не действуют, но проходят проверку диапазона. `failOn` активен.

## Неизвестное значение severity

Нераспознанная `severity` (например, `P4`) не игнорируется, а получает `needs_review` + `FIELD_SEVERITY_UNRECOGNISED`.

## Чего нет в этой версии

Модельного слоя (`modelClass` возвращает `unavailable`), загрузки `policyId` и контроля `tokenCap` в этой версии нет.

## Требования

Node `^22.19.0 || >=24.0.0`. Ноль runtime-зависимостей. `@deepseek-ai/cordis` — опциональный peer.

## Тестирование

```sh
npm test
npm run verify:artifacts
npm run check:readmes
```

## Лицензия

[Apache-2.0](LICENSE).

## Совместимость с DSH

Проверена совместимость с DeepSeek Harness `0.4.0-rc.1` (`engines.dsh`: `>=0.2.1-0 <0.5.0-0 || >=0.2.3-0 <0.5.0-0`).
