# dsh-batch-triage

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

DSH `>=0.2.1-0 <0.5.0-0 || >=0.2.3-0 <0.5.0-0` · Node `^22.19.0 || >=24.0.0` · Apache-2.0

**नियम स्पष्ट टिकटों का निर्णय करते हैं। जो नियम तय नहीं कर सकते वे हमेशा इंसान को भेजे जाते हैं — कभी चुपचाप `routine` नहीं माने जाते।**

कोई मॉडल नहीं, कोई सेवा नहीं, कोई नेटवर्क नहीं, कोई API कुंजी नहीं।

## त्वरित शुरुआत

```sh
dsh plugin --profile <name> add dsh-batch-triage
```

इंस्टॉल के बाद `batch_triage` टूल उपलब्ध हो जाता है।

## नियम पहले क्यों

बड़े बैच में हर टिकट पर मॉडल कॉल महंगा होता है। इसलिए `prefilter` मुख्य पथ है: स्पष्ट मामले नियमों से तय होते हैं और इस संस्करण में शेष आइटम मॉडल पर भेजे बिना पारदर्शी रूप से रिपोर्ट किए जाते हैं।

## सबसे महत्वपूर्ण नियम

> **जब तक कोई नियम न कहे, कोई भी आइटम `routine` नहीं होता।**

खाली पाठ, कोई नियम मिलान न होना, मॉडल अनुपलब्ध होना या बजट समाप्त होना — सब `needs_review` देते हैं। प्रश्न के साथ खराबी रिपोर्ट होने पर गार्ड `needs_review` + `MALFUNCTION_REPORTED` देता है। `decidedBy` मान `prefilter`, `unavailable` और `budget` हैं।

## नियम क्या देखते हैं

संरचित फ़ील्ड (`severity: critical`, `security: true`, `data_loss: true`, `reporter_tier: enterprise`) पाठ से ऊपर रहते हैं; अन्यथा उच्चतम वर्ग प्राथमिकता (`urgent` > `needs_review` > `routine`) जीतती है।

## निकास कोड

प्राथमिकता क्रम (`lib/exit.mjs`): `2` उपयोग → `3` कॉन्फ़िग/डुप्लिकेट ID → `4` खाली स्कैन → `7` शून्य बजट → `6` मॉडल अनुपलब्ध → `5` अपेक्षा विफल → `1` निष्कर्ष (विफलता नहीं) → `0` स्वच्छ। `CI_ACCEPTED` `{0, 1, 6}` है।

## सीमा एक निर्णय है, मौन ड्रॉप नहीं

बजट से बाहर के आइटम `needs_review` + `BUDGET_EXHAUSTED` होते हैं और `budgetRefusals` में गिने जाते हैं। `modelStateCap: 0` लोड पर `TRIAGE_BAD_CONFIG` (exit `2`) के साथ अस्वीकार होता है।

## सीमाएँ और सत्यापन

डिफ़ॉल्ट 1–64 आइटम (`maxItems`)। सीमा से अधिक होने पर ट्रंकेट नहीं, अस्वीकार होता है; डुप्लिकेट `id` विलय के बजाय exit `3` से अस्वीकार होते हैं।

## `failOn` क्या करता है

`failOn` तय करता है कि exit `1` कब हो: `any` (डिफ़ॉल्ट: `urgent`, एस्केलेशन या `needs_review`), `urgent` (केवल `urgent`), `none` (केवल रिपोर्ट)।

## `tau` यहाँ क्या कर सकता है और क्या नहीं

इस संस्करण में विश्वास स्कोर नहीं है, इसलिए `tau` केवल `needs_review` को एस्केलेट कर सकता है, कभी डाउनग्रेड नहीं करता।

## कॉन्फ़िगरेशन

समर्थित कुंजियाँ: `maxItems`, `tau`, `modelStateCap`, `tokenCap`, `failOn`, `timeoutMs`, `batchSize`:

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

## इस संस्करण में निष्क्रिय विकल्प

मॉडल स्तर के बिना `policyId`, `tokenCap`, `timeoutMs`, `batchSize` प्रभावी नहीं होते, पर सीमा-सत्यापन लागू रहता है। `failOn` इस संस्करण में सक्रिय है।

## अज्ञात severity पर क्या होता है

अज्ञात `severity` (जैसे `P4`) को अनदेखा नहीं किया जाता; यह `needs_review` + `FIELD_SEVERITY_UNRECOGNISED` बनता है।

## इस संस्करण में क्या नहीं है

मॉडल स्तर (`modelClass: unavailable`), `policyId` लोडिंग और `tokenCap` प्रवर्तन इस संस्करण में शामिल नहीं हैं।

## आवश्यकताएँ

Node `^22.19.0 || >=24.0.0`। शून्य रनटाइम निर्भरताएँ। `@deepseek-ai/cordis` वैकल्पिक peer है।

## परीक्षण

```sh
npm test
npm run verify:artifacts
npm run check:readmes
```

## लाइसेंस

[Apache-2.0](LICENSE)।

## DSH संगतता

DeepSeek Harness `0.4.0-rc.1` संगत सत्यापित (`engines.dsh`: `>=0.2.1-0 <0.5.0-0 || >=0.2.3-0 <0.5.0-0`)।
