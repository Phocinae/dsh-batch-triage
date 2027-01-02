# dsh-batch-triage

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

DSH `>=0.2.1-0 <0.5.0-0 || >=0.2.3-0 <0.5.0-0` · Node `^22.19.0 || >=24.0.0` · Apache-2.0

**Las reglas resuelven los tickets claros. Todo lo que ninguna regla puede clasificar pasa a revisión humana (`needs_review`) — nunca se archiva en silencio como `routine`.**

Sin modelo, sin servicio externo, sin red y sin clave de API.

## Inicio rápido

```sh
dsh plugin --profile <name> add dsh-batch-triage
```

Tras instalarlo, `batch_triage` clasifica lotes de tickets de forma determinista.

## Por qué reglas primero

Un lote de tickets no encaja con una llamada a modelo por elemento. El `prefilter` determinista es el camino principal: resuelve los casos claros al instante y en esta versión no invoca ningún modelo para el residuo.

## La regla más importante

> **Un elemento nunca es `routine` salvo que una regla lo indique explícitamente.**

Cuerpo vacío, sin coincidencia, sin modelo o presupuesto agotado producen `needs_review`. Si una pregunta incluye un fallo, la guardia devuelve `needs_review` + `MALFUNCTION_REPORTED`. `decidedBy` distingue `prefilter`, `unavailable` y `budget`.

## Qué inspeccionan las reglas

Los campos estructurados (`severity: critical`, `security: true`, `data_loss: true`, `reporter_tier: enterprise`) prevalecen sobre el texto; en el resto gana la clase más alta (`urgent` > `needs_review` > `routine`).

## Códigos de salida

Escalera de prioridad (`lib/exit.mjs`): `2` uso → `3` configuración/ID duplicado → `4` escaneo vacío → `7` presupuesto cero → `6` modelo no disponible → `5` expectativa → `1` hallazgos (no fallo) → `0` limpio. `CI_ACCEPTED` es `{0, 1, 6}`.

## Un límite es una decisión, no un descarte silencioso

Los elementos fuera de presupuesto quedan como `needs_review` + `BUDGET_EXHAUSTED` (`budgetRefusals`). `modelStateCap: 0` se rechaza al cargar con `TRIAGE_BAD_CONFIG` (exit `2`).

## Límites y validación

1–64 elementos por defecto (`maxItems`). Exceder el límite se rechaza sin truncar; los `id` duplicados se rechazan con exit `3`.

## Qué hace `failOn`

Controla qué cuenta como hallazgo (exit `1`): `any` (por defecto: `urgent`, escalaciones o `needs_review`), `urgent` (solo `urgent`), `none` (solo informe).

## Qué puede y no puede hacer `tau` aquí

Sin puntuaciones de confianza en esta versión, `tau` solo puede escalar `needs_review` y nunca degradar nada.

## Configuración

Claves admitidas: `maxItems`, `tau`, `modelStateCap`, `tokenCap`, `failOn`, `timeoutMs` y `batchSize`:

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

## Opciones sin efecto en esta versión

Sin capa de modelo, `policyId`, `tokenCap`, `timeoutMs` y `batchSize` no tienen efecto, aunque mantienen validación de rango. `failOn` sí está activo.

## Cómo se trata una severity desconocida

Una `severity` no reconocida (como `P4`) no se ignora: pasa a `needs_review` + `FIELD_SEVERITY_UNRECOGNISED`.

## Qué no incluye esta versión

No incluye la capa de modelo (`modelClass` reporta `unavailable`), ni carga de `policyId` ni aplicación de `tokenCap`.

## Requisitos

Node `^22.19.0 || >=24.0.0`. Cero dependencias en tiempo de ejecución. `@deepseek-ai/cordis` es peer opcional.

## Pruebas

```sh
npm test
npm run verify:artifacts
npm run check:readmes
```

## Licencia

[Apache-2.0](LICENSE).

## Compatibilidad con DSH

Verificado con DeepSeek Harness `0.4.0-rc.1` (`engines.dsh`: `>=0.2.1-0 <0.5.0-0 || >=0.2.3-0 <0.5.0-0`).
