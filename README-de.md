# dsh-batch-triage

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

DSH `>=0.2.1-0 <0.5.0-0 || >=0.2.3-0 <0.5.0-0` · Node `^22.19.0 || >=24.0.0` · Apache-2.0

**Regeln entscheiden klare Tickets. Alles, was keine Regel einordnen kann, geht als `needs_review` an einen Menschen — niemals stillschweigend als `routine`.**

Kein Modell, kein Dienst, kein Netzwerk, kein API-Schlüssel.

## Schnellstart

```sh
dsh plugin --profile <name> add dsh-batch-triage
```

Nach der Installation steht `batch_triage` für deterministische Ticket-Triage bereit.

## Warum Regeln zuerst

Für große Ticket-Stapel ist ein Modellaufruf pro Eintrag ungeeignet. Der deterministische `prefilter` ist der Hauptpfad: klare Fälle werden sofort entschieden, und diese Version ruft für Restfälle kein Modell auf.

## Die wichtigste Regel

> **Ein Eintrag ist niemals `routine`, außer eine Regel hat es ausdrücklich gesagt.**

Leerer Text, kein Treffer, fehlendes Modell oder erschöpftes Budget ergeben stets `needs_review`. Enthält eine Frage auch eine Störungsmeldung, liefert der Schutz `needs_review` + `MALFUNCTION_REPORTED`. `decidedBy` unterscheidet `prefilter`, `unavailable` und `budget`.

## Was die Regeln prüfen

Strukturierte Felder (`severity: critical`, `security: true`, `data_loss: true`, `reporter_tier: enterprise`) schlagen Fließtext; ansonsten gewinnt die höchste Klasse (`urgent` > `needs_review` > `routine`).

## Exit-Codes

Prioritätsleiter (`lib/exit.mjs`): `2` Aufruf → `3` Konfiguration/doppelte ID → `4` leerer Scan → `7` Null-Budget → `6` Modell nicht verfügbar → `5` Erwartung → `1` Funde (kein Fehler) → `0` sauber. `CI_ACCEPTED` ist `{0, 1, 6}`.

## Eine Grenze ist eine Entscheidung, kein stilles Verwerfen

Einträge oberhalb des Budgets werden `needs_review` + `BUDGET_EXHAUSTED` (`budgetRefusals`). `modelStateCap: 0` wird beim Laden mit `TRIAGE_BAD_CONFIG` (exit `2`) abgelehnt.

## Grenzen & Validierung

Standardmäßig 1–64 Einträge (`maxItems`). Überschreitungen werden abgelehnt statt abgeschnitten; doppelte `id`s werden mit exit `3` abgelehnt.

## Was `failOn` bewirkt

Bestimmt, was als Fund zählt (exit `1`): `any` (Standard: `urgent`, Eskalationen oder `needs_review`), `urgent` (nur `urgent`), `none` (nur Bericht).

## Was `tau` hier kann und nicht kann

Ohne Konfidenzwerte in dieser Version kann `tau` nur `needs_review` eskalieren und niemals herabstufen.

## Konfiguration

Unterstützte Schlüssel: `maxItems`, `tau`, `modelStateCap`, `tokenCap`, `failOn`, `timeoutMs` und `batchSize`:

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

## Optionen ohne Wirkung in dieser Version

Ohne Modellschicht sind `policyId`, `tokenCap`, `timeoutMs` und `batchSize` wirkungslos, bleiben aber bereichsgeprüft. `failOn` ist aktiv.

## Umgang mit unbekannter severity

Eine unbekannte `severity` (z. B. `P4`) wird nicht ignoriert, sondern wird zu `needs_review` + `FIELD_SEVERITY_UNRECOGNISED`.

## Was in dieser Version fehlt

Die Modellschicht (`modelClass` meldet `unavailable`), das Laden von `policyId` und die Durchsetzung von `tokenCap` sind nicht enthalten.

## Anforderungen

Node `^22.19.0 || >=24.0.0`. Keine Laufzeitabhängigkeiten. `@deepseek-ai/cordis` ist optionaler Peer.

## Tests

```sh
npm test
npm run verify:artifacts
npm run check:readmes
```

## Lizenz

[Apache-2.0](LICENSE).

## DSH-Kompatibilität

Kompatibilität mit DeepSeek Harness `0.4.0-rc.1` geprüft (`engines.dsh`: `>=0.2.1-0 <0.5.0-0 || >=0.2.3-0 <0.5.0-0`).
