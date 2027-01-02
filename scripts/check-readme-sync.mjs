import { readFileSync, existsSync } from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const root = path.dirname(path.dirname(fileURLToPath(import.meta.url)))

const FILES = [
  'README.md',
  'README-zh-TW.md',
  'README-en.md',
  'README-ja.md',
  'README-ko.md',
  'README-hi.md',
  'README-es.md',
  'README-pt.md',
  'README-fr.md',
  'README-de.md',
  'README-ru.md',
]

const CANONICAL_SWITCHER =
  '[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)'

const INSTALL_COMMANDS = ['dsh plugin --profile <name> add dsh-batch-triage']
const CONFIG_KEYS = ['maxItems', 'tau', 'modelStateCap', 'tokenCap', 'failOn', 'timeoutMs', 'batchSize']

function countSections(text) {
  let inFence = false
  let count = 0
  for (const rawLine of text.split(/\r?\n/u)) {
    const line = rawLine.trimStart()
    if (line.startsWith('```')) {
      inFence = !inFence
      continue
    }
    if (!inFence && /^##\s+/u.test(line)) {
      count += 1
    }
  }
  return count
}

const failures = []
let expectedSections = null

for (const file of FILES) {
  const filePath = path.join(root, file)
  if (!existsSync(filePath)) {
    failures.push(`${file} is missing`)
    continue
  }
  const text = readFileSync(filePath, 'utf8')
  const sections = countSections(text)
  if (expectedSections === null) {
    expectedSections = sections
  } else if (sections !== expectedSections) {
    failures.push(`${file}: ${sections} '## ' sections, expected ${expectedSections}`)
  }
  if (!text.includes(CANONICAL_SWITCHER)) {
    failures.push(`${file}: missing canonical 11-language switcher`)
  }
  for (const cmd of INSTALL_COMMANDS) {
    if (!text.includes(cmd)) {
      failures.push(`${file}: missing install command "${cmd}"`)
    }
  }
  for (const key of CONFIG_KEYS) {
    if (!text.includes(`\`${key}\``)) {
      failures.push(`${file}: missing config key \`${key}\``)
    }
  }
}

if (failures.length > 0) {
  console.error('readme-sync failed:')
  for (const failure of failures) console.error(`  - ${failure}`)
  process.exit(1)
}

console.log(
  `readme-sync: all ${FILES.length} READMEs share ${expectedSections} sections, canonical 11-language switcher, ${INSTALL_COMMANDS.length} install command, and ${CONFIG_KEYS.length} config keys`,
)
