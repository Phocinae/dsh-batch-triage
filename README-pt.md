# dsh-batch-triage

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

DSH `>=0.2.1-0 <0.5.0-0 || >=0.2.3-0 <0.5.0-0` · Node `^22.19.0 || >=24.0.0` · Apache-2.0

**As regras decidem os tickets fáceis. Tudo o que nenhuma regra consegue classificar vai para um humano (`needs_review`) — nunca é arquivado silenciosamente como `routine`.**

Sem modelo, sem serviço externo, sem rede e sem chave de API.

## Início rápido

```sh
dsh plugin --profile <name> add dsh-batch-triage
```

Após instalar, `batch_triage` classifica lotes de tickets de forma determinística.

## Por que regras primeiro

Um lote de tickets não combina com uma chamada de modelo por item. O `prefilter` determinístico é o caminho principal: decide casos claros imediatamente e, nesta versão, não chama modelo para o resíduo.

## A regra mais importante

> **Um item nunca é `routine` a menos que uma regra diga isso explicitamente.**

Corpo vazio, sem regra correspondente, sem modelo ou orçamento esgotado resultam em `needs_review`. Se uma pergunta também relatar falha, a guarda retorna `needs_review` + `MALFUNCTION_REPORTED`. `decidedBy` diferencia `prefilter`, `unavailable` e `budget`.

## O que as regras analisam

Campos estruturados (`severity: critical`, `security: true`, `data_loss: true`, `reporter_tier: enterprise`) prevalecem sobre o texto; nos demais casos vence a classe mais alta (`urgent` > `needs_review` > `routine`).

## Códigos de saída

Escada de prioridade (`lib/exit.mjs`): `2` uso → `3` config/ID duplicado → `4` varredura vazia → `7` orçamento zero → `6` modelo indisponível → `5` expectativa → `1` achados (não falha) → `0` limpo. `CI_ACCEPTED` é `{0, 1, 6}`.

## Um limite é uma decisão, não descarte silencioso

Itens acima do orçamento ficam como `needs_review` + `BUDGET_EXHAUSTED` (`budgetRefusals`). `modelStateCap: 0` é recusado no carregamento com `TRIAGE_BAD_CONFIG` (exit `2`).

## Limites e validação

1–64 itens por padrão (`maxItems`). Acima do limite há recusa sem truncamento; `id` duplicados são recusados com exit `3`.

## O que `failOn` faz

Define o que conta como achado (exit `1`): `any` (padrão: `urgent`, escalações ou `needs_review`), `urgent` (apenas `urgent`), `none` (apenas relatório).

## O que `tau` pode e não pode fazer aqui

Sem pontuação de confiança nesta versão, `tau` apenas escala `needs_review` e nunca rebaixa nada.

## Configuração

Chaves suportadas: `maxItems`, `tau`, `modelStateCap`, `tokenCap`, `failOn`, `timeoutMs` e `batchSize`:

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

## Opções sem efeito nesta versão

Sem camada de modelo, `policyId`, `tokenCap`, `timeoutMs` e `batchSize` não têm efeito, mas mantêm validação de faixa. `failOn` está ativo.

## O que acontece com uma severity desconhecida

Uma `severity` não reconhecida (como `P4`) não é ignorada: vira `needs_review` + `FIELD_SEVERITY_UNRECOGNISED`.

## O que não está nesta versão

A camada de modelo (`modelClass` reporta `unavailable`), carregamento de `policyId` e imposição de `tokenCap` não estão incluídos.

## Requisitos

Node `^22.19.0 || >=24.0.0`. Zero dependências de runtime. `@deepseek-ai/cordis` é peer opcional.

## Testes

```sh
npm test
npm run verify:artifacts
npm run check:readmes
```

## Licença

[Apache-2.0](LICENSE).

## Compatibilidade com DSH

Verificado com DeepSeek Harness `0.4.0-rc.1` (`engines.dsh`: `>=0.2.1-0 <0.5.0-0 || >=0.2.3-0 <0.5.0-0`).
