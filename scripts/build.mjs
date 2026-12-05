#!/usr/bin/env node
/**
 * Renders README.md and site/index.html from plugins.json.
 * Open plugins get install commands; closed ones show an access note instead.
 */
import { copyFile, mkdir, readFile, writeFile } from 'node:fs/promises'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = dirname(dirname(fileURLToPath(import.meta.url)))
const data = JSON.parse(await readFile(join(root, 'plugins.json'), 'utf8'))
const esc = (value) => String(value).replace(/[&<>"]/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[ch]))
const badge = (status) => (status === 'open' ? '![open](https://img.shields.io/badge/status-open-brightgreen)' : '![closed](https://img.shields.io/badge/status-closed-lightgrey)')

const installLines = (plugin) => {
  if (plugin.status !== 'open') return [`Доступ: ${plugin.access ?? 'по запросу'}.`]
  const lines = []
  if (plugin.npm) lines.push(`dsh plugin add ${plugin.npm}`)
  if (plugin.install) lines.push(`dsh plugin add ${plugin.install}`)
  if (plugin.tarball) lines.push(`dsh plugin add ${plugin.tarball}`)
  return lines
}

const readme = [
  `# ${data.title.ru} / ${data.title.en}`,
  '',
  data.subtitle.ru,
  '',
  data.subtitle.en,
  '',
  '## Плагины / Plugins',
  '',
  '| Плагин | Статус | Что делает | Установка |',
  '|---|---|---|---|',
  ...data.plugins.map((plugin) => {
    const install = installLines(plugin).map((line) => `\`${line}\``).join('<br>')
    return `| [${plugin.title.ru}](${plugin.repo ?? '#'}) | ${plugin.status === 'open' ? 'открыт' : 'закрыт'} | ${plugin.description.ru} | ${install} |`
  }),
  '',
  ...data.plugins.flatMap((plugin) => [
    `### ${plugin.title.ru} (${plugin.title.en})`,
    '',
    `${badge(plugin.status)} · категория \`${plugin.category}\`${plugin.license ? ` · ${plugin.license}` : ''}`,
    '',
    plugin.description.ru,
    '',
    ...(plugin.status === 'open'
      ? [
          '```sh',
          ...installLines(plugin),
          '```',
          ...(plugin.index ? ['', `Индекс для Discover: <${plugin.index}>`] : []),
        ]
      : [`Доступ: ${plugin.access ?? 'по запросу'}.`]),
    '',
  ]),
  '## Как добавить закрытый плагин / Adding a closed plugin',
  '',
  'Закрытый плагин — это плагин без публичного исходного кода. Он может распространяться',
  'публично (архив, лицензия с ограничениями) или приватно (личный доступ, приватный архив).',
  'В `plugins.json` для него указываются `"status": "closed"` и текст `"access"`; витрина',
  'покажет карточку без команды установки. Изменения публикуются коммитом в этот репозиторий.',
  '',
  'A closed plugin has no public source. It can still be distributed publicly (an archive with a',
  'restricted license) or privately (personal access, private archive). Set `"status": "closed"`',
  'and `"access"` in `plugins.json`; the showcase renders a card without an install command.',
  '',
  '## Сборка / Build',
  '',
  '```sh',
  'node scripts/build.mjs',
  '```',
  '',
  '`README.md` и `site/index.html` генерируются из `plugins.json`; правьте только JSON.',
  '',
].join('\n')

await writeFile(join(root, 'README.md'), readme)

const cards = data.plugins.map((plugin) => {
  const commands = installLines(plugin).map((line) => (plugin.status === 'open'
    ? `<pre><code>${esc(line)}</code></pre>`
    : `<p class="note">${esc(line)}</p>`)).join('')
  return `<article class="card ${plugin.status}">
  <header><h3>${esc(plugin.title.ru)}<span>${esc(plugin.title.en)}</span></h3><span class="badge">${plugin.status === 'open' ? 'открыт' : 'закрыт'}</span></header>
  <p>${esc(plugin.description.ru)}</p>
  <p class="meta">${esc(plugin.category)}${plugin.license ? ' · ' + esc(plugin.license) : ''}${plugin.platforms ? ' · ' + esc(plugin.platforms.join(', ')) : ''}</p>
  ${commands}
  ${plugin.repo ? `<p><a href="${esc(plugin.repo)}">Репозиторий и документация</a>${plugin.index ? ` · <a href="${esc(plugin.index)}">индекс DSH</a>` : ''}</p>` : ''}
</article>`
}).join('\n')

const html = `<!doctype html>
<html lang="ru">
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(data.title.ru)}</title>
<style>
  :root { color-scheme: light dark; --fg:#1c1c1e; --muted:#6b6b70; --bg:#f6f6f8; --card:#fff; --line:#e3e3e8; --accent:#2f6fed; }
  @media (prefers-color-scheme: dark) { :root { --fg:#f2f2f5; --muted:#a0a0a8; --bg:#151517; --card:#1d1d20; --line:#2c2c31; --accent:#79a6ff; } }
  * { box-sizing: border-box; }
  body { margin:0; padding:48px 20px; background:var(--bg); color:var(--fg); font:16px/1.55 -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif; }
  main { max-width:880px; margin:0 auto; }
  h1 { font-size:32px; margin:0 0 8px; letter-spacing:-0.02em; }
  .sub { color:var(--muted); margin:0 0 6px; }
  .sub.en { font-size:14px; }
  .grid { display:grid; gap:16px; margin-top:32px; }
  .card { background:var(--card); border:1px solid var(--line); border-radius:14px; padding:20px 22px; }
  .card header { display:flex; justify-content:space-between; align-items:baseline; gap:12px; }
  h3 { margin:0; font-size:19px; }
  h3 span { display:block; font-size:12px; font-weight:500; color:var(--muted); }
  .badge { font-size:12px; padding:2px 9px; border-radius:999px; border:1px solid var(--line); color:var(--muted); white-space:nowrap; }
  .card.open .badge { color:#177245; border-color:#17724533; background:#17724512; }
  p { margin:12px 0 0; }
  .meta { font-size:13px; color:var(--muted); }
  pre { margin:12px 0 0; padding:10px 12px; background:var(--bg); border:1px solid var(--line); border-radius:9px; overflow-x:auto; }
  code { font:13px/1.5 ui-monospace, SFMono-Regular, Menlo, monospace; }
  a { color:var(--accent); }
  .note { color:var(--muted); font-size:14px; }
  footer { margin-top:36px; color:var(--muted); font-size:13px; }
</style>
<main>
  <h1>${esc(data.title.ru)}</h1>
  <p class="sub">${esc(data.subtitle.ru)}</p>
  <p class="sub en">${esc(data.subtitle.en)}</p>
  <section class="grid">${cards}</section>
  <footer>Открытые плагины устанавливаются из GitHub или npm; закрытые — по запросу. Данные этой страницы генерируются из <code>plugins.json</code>.</footer>
</main>
</html>
`
await mkdir(join(root, 'site'), { recursive: true })
await writeFile(join(root, 'site', 'index.html'), html)
console.log(`built README.md and site/index.html for ${data.plugins.length} plugin(s)`)
