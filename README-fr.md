# dsh-batch-triage

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

DSH `>=0.2.1-0 <0.5.0-0 || >=0.2.3-0 <0.5.0-0` · Node `^22.19.0 || >=24.0.0` · Apache-2.0

**Les règles tranchent les tickets simples. Tout ce qu'aucune règle ne peut classer est confié à un humain (`needs_review`) — jamais classé silencieusement en `routine`.**

Sans modèle, sans service, sans réseau, sans clé API.

## Démarrage rapide

```sh
dsh plugin --profile <name> add dsh-batch-triage
```

Une fois installé, `batch_triage` trie les lots de tickets de façon déterministe.

## Pourquoi les règles d'abord

Un lot de tickets ne convient pas à un appel modèle par élément. Le `prefilter` déterministe est la voie principale : il classe les cas évidents immédiatement et cette version n'appelle aucun modèle pour le résidu.

## La règle la plus importante

> **Un élément n'est jamais `routine` sauf si une règle l'a explicitement dit.**

Corps vide, aucune règle correspondante, absence de modèle ou budget épuisé produisent tous `needs_review`. Si une question signale aussi une panne, la garde renvoie `needs_review` + `MALFUNCTION_REPORTED`. `decidedBy` distingue `prefilter`, `unavailable` et `budget`.

## Ce que les règles examinent

Les champs structurés (`severity: critical`, `security: true`, `data_loss: true`, `reporter_tier: enterprise`) priment sur le texte ; sinon la classe la plus haute gagne (`urgent` > `needs_review` > `routine`).

## Codes de sortie

Échelle de priorité (`lib/exit.mjs`) : `2` usage → `3` config/ID en double → `4` scan vide → `7` budget nul → `6` modèle indisponible → `5` attente → `1` constats (non échec) → `0` propre. `CI_ACCEPTED` vaut `{0, 1, 6}`.

## Un plafond est une décision, pas une perte silencieuse

Les éléments hors budget deviennent `needs_review` + `BUDGET_EXHAUSTED` (`budgetRefusals`). `modelStateCap: 0` est refusé au chargement avec `TRIAGE_BAD_CONFIG` (exit `2`).

## Limites et validation

1–64 éléments par défaut (`maxItems`). Au-delà, le lot est refusé sans troncature ; les `id` en double sont refusés avec exit `3`.

## Rôle de `failOn`

Définit ce qui compte comme constat (exit `1`) : `any` (défaut : `urgent`, escalades ou `needs_review`), `urgent` (`urgent` uniquement), `none` (rapport seul).

## Ce que `tau` peut et ne peut pas faire ici

Sans score de confiance dans cette version, `tau` peut seulement escalader `needs_review` et ne rétrograde jamais rien.

## Configuration

Clés prises en charge : `maxItems`, `tau`, `modelStateCap`, `tokenCap`, `failOn`, `timeoutMs` et `batchSize` :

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

## Options inactives dans cette version

Sans couche modèle, `policyId`, `tokenCap`, `timeoutMs` et `batchSize` n'ont aucun effet mais restent validées en plage. `failOn` est actif.

## Traitement d'une severity inconnue

Une `severity` non reconnue (ex. `P4`) n'est pas ignorée : elle devient `needs_review` + `FIELD_SEVERITY_UNRECOGNISED`.

## Ce qui n'est pas dans cette version

La couche modèle (`modelClass` rapporte `unavailable`), le chargement de `policyId` et l'application de `tokenCap` ne sont pas inclus.

## Prérequis

Node `^22.19.0 || >=24.0.0`. Zéro dépendance runtime. `@deepseek-ai/cordis` est un peer optionnel.

## Tests

```sh
npm test
npm run verify:artifacts
npm run check:readmes
```

## Licence

[Apache-2.0](LICENSE).

## Compatibilité DSH

Compatibilité vérifiée avec DeepSeek Harness `0.4.0-rc.1` (`engines.dsh`: `>=0.2.1-0 <0.5.0-0 || >=0.2.3-0 <0.5.0-0`).
