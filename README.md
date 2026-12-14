# Плагины Dr LMA / Dr LMA plugins

Плагины для DeepSeek Harness: открытые — с исходным кодом и установкой одной командой, закрытые — по запросу.

Plugins for DeepSeek Harness: open ones ship source and a one-line install, closed ones are available on request.

## Плагины / Plugins

| Плагин | Статус | Что делает | Установка |
|---|---|---|---|
| [Диктовка tinyasr](https://github.com/DrMaks22/dsh-tinyasr) | открыт | Офлайн-диктовка на русском и английском для DSH. В версии 1.12.0 переход в другой чат или настройки сохраняет текст в исходном черновике, без отправки. Нужен DSH 0.3.0-rc.2 или совместимый выпуск 0.3.x. | `dsh plugin add dsh-tinyasr`<br>`dsh plugin add git+https://github.com/DrMaks22/dsh-tinyasr.git`<br>`dsh plugin add https://github.com/DrMaks22/dsh-tinyasr/releases/latest/download/dsh-tinyasr.tgz` |

### Диктовка tinyasr (tinyasr dictation)

![open](https://img.shields.io/badge/status-open-brightgreen) · категория `voice` · GPL-3.0-or-later

Офлайн-диктовка на русском и английском для DSH. В версии 1.12.0 переход в другой чат или настройки сохраняет текст в исходном черновике, без отправки. Нужен DSH 0.3.0-rc.2 или совместимый выпуск 0.3.x.

```sh
dsh plugin add dsh-tinyasr
dsh plugin add git+https://github.com/DrMaks22/dsh-tinyasr.git
dsh plugin add https://github.com/DrMaks22/dsh-tinyasr/releases/latest/download/dsh-tinyasr.tgz
```

Индекс для Discover: <https://drmaks22.github.io/dsh-tinyasr/index.json>

## Как добавить закрытый плагин / Adding a closed plugin

Закрытый плагин — это плагин без публичного исходного кода. Он может распространяться
публично (архив, лицензия с ограничениями) или приватно (личный доступ, приватный архив).
В `plugins.json` для него указываются `"status": "closed"` и текст `"access"`; витрина
покажет карточку без команды установки. Изменения публикуются коммитом в этот репозиторий.

A closed plugin has no public source. It can still be distributed publicly (an archive with a
restricted license) or privately (personal access, private archive). Set `"status": "closed"`
and `"access"` in `plugins.json`; the showcase renders a card without an install command.

## Сборка / Build

```sh
node scripts/build.mjs
```

`README.md` и `site/index.html` генерируются из `plugins.json`; правьте только JSON.
