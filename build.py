#!/usr/bin/env python3
"""Build the radio hub for two targets.

dist/perunlight/  served at https://perunlight.com/tools/ (site-relative links, the site's own footer)
docs/             served from GitHub Pages (absolute links back to perunlight.com, no personal details)

Each tool lives in pages/<slug>/: body.html (everything under the hero) and either app.js or src/*.js
(joined in name order into one strict-mode block). Anything in pages/<slug>/static/ is copied as it is. The shell (header, hub bar, hero, footer) and the
shared strings come from tools.json and shell/.
"""
import hashlib
import html
import json
import shutil
from pathlib import Path

ROOT = Path(__file__).resolve().parent
DATA = json.loads((ROOT / 'tools.json').read_text())
TOOLS = DATA['tools']
BY_SLUG = {t['slug']: t for t in TOOLS}
SITE = 'https://perunlight.com'

SHELL = {
    'skip': {'en': 'Skip to content', 'ru': 'Перейти к содержимому', 'uk': 'Перейти до вмісту'},
    'top1': {'en': 'Radio hub.', 'ru': 'Радиохаб.', 'uk': 'Радіохаб.'},
    'top2': {'en': 'Free tools for Meshtastic and LoRa. Everything runs in your browser.', 'ru': 'Бесплатные инструменты для Meshtastic и LoRa. Всё работает в браузере.', 'uk': 'Безкоштовні інструменти для Meshtastic і LoRa. Усе працює в браузері.'},
    'store': {'en': 'Find a tool', 'ru': 'Найти программу', 'uk': 'Знайти програму'},
    'guides': {'en': 'Guides', 'ru': 'Руководства', 'uk': 'Посібники'},
    'recover': {'en': 'Recover download', 'ru': 'Восстановить загрузку', 'uk': 'Відновити завантаження'},
    'support': {'en': 'Support', 'ru': 'Поддержка', 'uk': 'Підтримка'},
    'menu': {'en': 'Menu', 'ru': 'Меню', 'uk': 'Меню'},
    'home': {'en': 'Perunlight: home', 'ru': 'Perunlight: главная', 'uk': 'Perunlight: головна'},
    'primary': {'en': 'Primary', 'ru': 'Основное меню', 'uk': 'Основне меню'},
    'crumbs': {'en': 'Breadcrumb', 'ru': 'Навигационная цепочка', 'uk': 'Навігаційний ланцюжок'},
    'footIntro': {'en': 'Free browser tools for Meshtastic and LoRa radio. Calculations run on your device; nothing is sent anywhere.', 'ru': 'Бесплатные браузерные инструменты для Meshtastic и LoRa. Всё считается на вашем устройстве, ничего никуда не отправляется.', 'uk': 'Безкоштовні браузерні інструменти для Meshtastic і LoRa. Усе рахується на вашому пристрої, нічого нікуди не надсилається.'},
    'source': {'en': 'Source code (MIT)', 'ru': 'Исходный код (MIT)', 'uk': 'Вихідний код (MIT)'},
    'privacy': {'en': 'Privacy', 'ru': 'Конфиденциальность', 'uk': 'Конфіденційність'},
    'license': {'en': 'Licenses', 'ru': 'Лицензии', 'uk': 'Ліцензії'},
    'terms': {'en': 'Terms', 'ru': 'Условия', 'uk': 'Умови'},
    'tm': {'en': 'Unofficial community tools, not affiliated with or endorsed by Meshtastic LLC. Meshtastic® is a registered trademark of Meshtastic LLC.', 'ru': 'Неофициальные инструменты сообщества, не связаны с Meshtastic LLC и не одобрены ею. Meshtastic® — зарегистрированная торговая марка Meshtastic LLC.', 'uk': 'Неофіційні інструменти спільноти, не пов’язані з Meshtastic LLC і не схвалені нею. Meshtastic® — зареєстрована торговельна марка Meshtastic LLC.'},
    'open': {'en': 'Open', 'ru': 'Открыть', 'uk': 'Відкрити'},
    'ghBase': {'en': '© 2026 Perunlight. Source code under the MIT license.', 'ru': '© 2026 Perunlight. Исходный код под лицензией MIT.', 'uk': '© 2026 Perunlight. Вихідний код за ліцензією MIT.'},
}
# The perunlight.com footer names the site operator. Those details live in an untracked file
# (perunlight.local.json: {"legal": ..., "mail": ...}); without it only the GitHub Pages target is built.
LOCAL = Path(__file__).resolve().parent / 'perunlight.local.json'
PERUNLIGHT = json.loads(LOCAL.read_text()) if LOCAL.exists() else None

MARK_SVG = ('<svg viewBox="0 0 28 28" aria-hidden="true"><rect x="1" y="1" width="26" height="26" rx="6" fill="currentColor"/>'
            '<path d="M16.4 4.5 6.8 15h6l-1.2 8.5L21.2 13h-6z" class="brand-bolt"/></svg>')

E = html.escape


def en(x):
    return x['en'] if isinstance(x, dict) else x


def s(key, value, tag='span', attrs=''):
    return f'<{tag}{attrs} data-s="{key}">{E(en(value))}</{tag}>'


def label(key, value):
    """aria-label in English that shell/hub.js switches to the visitor's language."""
    return f'aria-label="{E(en(value))}" data-sl="{key}"'


def hub_data():
    return {
        'shell': SHELL,
        'hub': DATA['hub'],
        'groups': {g['id']: g for g in DATA['groups']},
        'tools': {t['slug']: {k: v for k, v in t.items() if k not in ('slug', 'group', 'desc')} for t in TOOLS},
    }


def sha(b):
    return hashlib.sha256(b).hexdigest()[:12]


def ld_json(slug, title, desc, canonical):
    """Structured data for the perunlight copy: WebPage + breadcrumbs, and the tool itself (free, no offers) with
    its source code (schema.org has codeRepository on SoftwareSourceCode only)."""
    hub_url = f'{SITE}/tools/'
    graph = [{'@type': 'WebPage', '@id': canonical + '#page', 'url': canonical, 'name': title, 'description': desc,
              'inLanguage': 'en', 'isPartOf': {'@id': SITE + '/#website'}}]
    crumbs = [{'@type': 'ListItem', 'position': 1, 'name': 'Home', 'item': SITE + '/'},
              {'@type': 'ListItem', 'position': 2, 'name': en(DATA['hub']['name']), 'item': hub_url}]
    if slug:
        t = BY_SLUG[slug]
        crumbs.append({'@type': 'ListItem', 'position': 3, 'name': en(t['name']), 'item': canonical})
        graph.append({'@type': 'WebApplication', '@id': canonical + '#app', 'name': en(t['name']), 'url': canonical, 'description': desc,
                      'applicationCategory': 'UtilitiesApplication', 'operatingSystem': 'Any (runs in a web browser)',
                      'isAccessibleForFree': True, 'inLanguage': ['en', 'uk', 'ru'], 'license': 'https://opensource.org/licenses/MIT'})
        graph.append({'@type': 'SoftwareSourceCode', 'codeRepository': DATA['repo'], 'license': 'https://opensource.org/licenses/MIT',
                      'targetProduct': {'@id': canonical + '#app'}})
    graph.append({'@type': 'BreadcrumbList', 'itemListElement': crumbs})
    data = json.dumps({'@context': 'https://schema.org', '@graph': graph}, ensure_ascii=False, separators=(',', ':'))
    return '<script type="application/ld+json">' + data.replace('</', '<\\/') + '</script>\n'


def head(title, desc, canonical, rel, versions, target, slug=''):
    icon = '/favicon.svg' if target == 'perunlight' else f'{rel}favicon.svg'
    full = f'{title} | Perunlight'
    extra = ('<meta name="robots" content="index, follow">\n' + ld_json(slug, full, desc, canonical)) if target == 'perunlight' else ''
    return f'''<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>{E(full)}</title>
<meta name="description" content="{E(desc)}">
<link rel="canonical" href="{canonical}">
<meta property="og:site_name" content="Perunlight">
<meta property="og:type" content="website">
<meta property="og:title" content="{E(full)}">
<meta property="og:description" content="{E(desc)}">
<meta property="og:url" content="{canonical}">
<meta name="theme-color" content="#f6f6f3">
<meta name="color-scheme" content="light">
<link rel="icon" href="{icon}" type="image/svg+xml">
<link rel="stylesheet" href="{rel}hub.css?v={versions['hub.css']}">
{extra}</head>'''


def header(site, rel, current):
    nav = [('store', f'{site}/store/'), ('guides', f'{site}/guides/'), ('recover', f'{site}/checkout/?recover=1'), ('support', f'{site}/support/')]
    items = ''.join(f'<li><a href="{href}" data-s="shell.{k}">{E(en(SHELL[k]))}</a></li>' for k, href in nav)
    # The site menu's Radio hub item (perunlight menu since 2026-12-12) sits after Guides.
    hub_cur = ' aria-current="page"' if current == '' else ''
    hub_item = f'<li><a href="{rel or "./"}"{hub_cur} data-s="hub.name">{E(en(DATA["hub"]["name"]))}</a></li>'
    items = items.replace('data-s="shell.guides">' + E(en(SHELL['guides'])) + '</a></li>', 'data-s="shell.guides">' + E(en(SHELL['guides'])) + '</a></li>' + hub_item, 1)
    home_cur = ' aria-current="page"' if current == '' else ''
    hub_items = [f'<li><a class="hub-home" href="{rel or './'}"{home_cur} data-s="hub.name">{E(en(DATA["hub"]["name"]))}</a></li>']
    for t in TOOLS:
        cur = ' aria-current="page"' if current == t['slug'] else ''
        hub_items.append(f'<li><a href="{rel}{t["slug"]}/"{cur} data-s="tools.{t["slug"]}.short">{E(en(t["short"]))}</a></li>')
    return f'''<body data-title="{'hub.title' if current == '' else 'tools.' + current + '.title'}" data-page="{current or 'index'}">
<a class="skip" href="#main" data-s="shell.skip">Skip to content</a>
<div class="topbar"><div class="wrap"><p><strong data-s="shell.top1">{E(en(SHELL['top1']))}</strong> <span data-s="shell.top2">{E(en(SHELL['top2']))}</span></p></div></div>
<header class="site-head"><div class="wrap head-row"><a class="mark" href="{site}/" {label('shell.home', SHELL['home'])}>{MARK_SVG}<span>Perunlight</span></a><nav class="nav" {label('shell.primary', SHELL['primary'])}><ul>{items}</ul></nav><details class="menu"><summary><svg viewBox="0 0 20 20" aria-hidden="true"><path class="menu-open" d="M3 6h14M3 10h14M3 14h14"/><path class="menu-close" d="m5 5 10 10M15 5 5 15"/></svg><span data-s="shell.menu">Menu</span></summary><nav class="menu-panel" {label('shell.primary', SHELL['primary'])}><ul>{items}</ul></nav></details></div></header>
<nav class="hub-bar" {label('hub.name', DATA['hub']['name'])}><div class="wrap hub-row"><ul>{''.join(hub_items)}</ul><div class="lang" role="group" aria-label="Language / Мова / Язык"><button id="l-en" type="button" data-lang="en" lang="en" aria-label="EN, English" aria-pressed="true">EN</button><button id="l-uk" type="button" data-lang="uk" lang="uk" aria-label="UA, Українська" aria-pressed="false">UA</button><button id="l-ru" type="button" data-lang="ru" lang="ru" aria-label="RU, Русский" aria-pressed="false">RU</button></div></div></nav>'''


def hero(site, slug):
    if slug == '':
        h = DATA['hub']
        crumbs = f'<li><a href="{site}/">Perunlight</a></li><li aria-current="page" data-s="hub.name">{E(en(h["name"]))}</li>'
        k, name, lede = 'hub', h['name'], h['lede']
        kicker = h['kicker']
    else:
        t = BY_SLUG[slug]
        crumbs = (f'<li><a href="{site}/">Perunlight</a></li><li><a href="../" data-s="hub.name">{E(en(DATA["hub"]["name"]))}</a></li>'
                  f'<li aria-current="page" data-s="tools.{slug}.name">{E(en(t["name"]))}</li>')
        k, name, lede, kicker = f'tools.{slug}', t['name'], t['lede'], t['kicker']
    return f'''<section class="doc-hero"><div class="wrap">
<nav class="crumbs" {label('shell.crumbs', SHELL['crumbs'])}><ol>{crumbs}</ol></nav>
<p class="eyebrow" data-s="{k}.kicker">{E(en(kicker))}</p>
<h1 data-s="{k}.name">{E(en(name))}</h1>
<p class="lede" data-s="{k}.lede">{E(en(lede))}</p>
</div></section>'''


def groups_html():
    out = []
    for g in DATA['groups']:
        cards = []
        for t in [t for t in TOOLS if t['group'] == g['id']]:
            cards.append(f'''<article class="card"><p class="eyebrow" data-s="tools.{t['slug']}.kicker">{E(en(t['kicker']))}</p>
<h3><a href="{t['slug']}/" data-s="tools.{t['slug']}.name">{E(en(t['name']))}</a></h3>
<p data-s="tools.{t['slug']}.card">{E(en(t['card']))}</p>
<a class="btn" href="{t['slug']}/"><span data-s="shell.open">Open</span> →</a></article>''')
        out.append(f'''<section aria-labelledby="g-{g['id']}"><div class="group-head"><h2 class="section-title" id="g-{g['id']}" data-s="groups.{g['id']}.name">{E(en(g['name']))}</h2><p class="fine" data-s="groups.{g['id']}.text">{E(en(g['text']))}</p></div>
<div class="cards">{''.join(cards)}</div></section>''')
    return '\n'.join(out)


def footer(site, rel, target, slug=None):
    tools = ''.join(f'<li><a href="{rel}{t["slug"]}/" data-s="tools.{t["slug"]}.name">{E(en(t["name"]))}</a></li>' for t in TOOLS)
    info = [('support', f'{site}/support/'), ('privacy', f'{site}/privacy/'), ('license', f'{site}/license/'), ('terms', f'{site}/terms/')]
    info_html = ''.join(f'<li><a href="{h}" data-s="shell.{k}">{E(en(SHELL[k]))}</a></li>' for k, h in info)
    if target == 'perunlight':
        info_html += f'<li><a href="mailto:{E(PERUNLIGHT["mail"])}">{E(PERUNLIGHT["mail"])}</a></li>'
        base = f'<p>{E(PERUNLIGHT["legal"])}</p>'
    else:
        base = f'<p data-s="shell.ghBase">{E(en(SHELL["ghBase"]))}</p>'
    # A tool whose data licence asks for a notice (the path profile's Copernicus terrain) gets it in its footer, verbatim.
    notice = next((t.get('notice') for t in TOOLS if t['slug'] == slug), None)
    if notice:
        base += f'<p class="fine" lang="en">{E(notice)}</p>'
    return f'''<footer class="site-foot"><div class="wrap foot-grid"><div class="foot-intro"><a class="mark" href="{site}/">{MARK_SVG}<span>Perunlight</span></a><p data-s="shell.footIntro">{E(en(SHELL['footIntro']))}</p></div>
<nav class="foot-nav" {label('hub.name', DATA['hub']['name'])}><h2 class="foot-h" data-s="hub.name">{E(en(DATA['hub']['name']))}</h2><ul>{tools}<li><a href="{DATA['repo']}" data-s="shell.source">{E(en(SHELL['source']))}</a></li></ul></nav>
<nav class="foot-nav" aria-label="Perunlight"><h2 class="foot-h">Perunlight</h2><ul>{info_html}</ul></nav></div>
<div class="wrap foot-base"><p data-s="shell.tm">{E(en(SHELL['tm']))}</p>{base}</div></footer>'''


def tool_js(slug):
    d = ROOT / 'pages' / slug
    if (d / 'src').is_dir():
        shared = (d / 'shared.txt').read_text().split() if (d / 'shared.txt').exists() else []
        parts = [(ROOT / 'shared' / n).read_text() for n in shared] + [p.read_text() for p in sorted((d / 'src').glob('*.js'))]
        return '"use strict";\n{\n' + '\n'.join(parts) + '\n}\n'
    if (d / 'app.js').exists():
        return (d / 'app.js').read_text()
    return None


def build(target, out=None):
    out = out or (ROOT / 'docs' if target == 'github' else ROOT / 'dist' / target)
    if out.exists():
        shutil.rmtree(out)
    out.mkdir(parents=True)
    site = '' if target == 'perunlight' else SITE
    hubjs = (ROOT / 'shell/hub.js').read_text().replace('/*HUB_DATA*/null', json.dumps(hub_data(), ensure_ascii=False, separators=(',', ':')))
    css = (ROOT / 'shell/hub.css').read_bytes()
    (out / 'hub.js').write_text(hubjs)
    (out / 'hub.css').write_bytes(css)
    if target == 'github':
        shutil.copy(ROOT / 'shell/favicon.svg', out / 'favicon.svg')
    versions = {'hub.css': sha(css), 'hub.js': sha(hubjs.encode())}
    pages = [''] + [t['slug'] for t in TOOLS]
    for slug in pages:
        rel = '' if slug == '' else '../'
        if slug == '':
            title, desc = en(DATA['hub']['title']), DATA['hub']['desc']
            body = (ROOT / 'pages/index/body.html').read_text().replace('{{GROUPS}}', groups_html())
            js = None
        else:
            t = BY_SLUG[slug]
            title, desc = en(t['title']), t['desc']
            src = ROOT / 'pages' / slug / 'body.html'
            if not src.exists():
                continue
            body = src.read_text()
            js = tool_js(slug)
        canonical = f'{SITE}/tools/{slug + "/" if slug else ""}'
        dest = out / slug if slug else out
        dest.mkdir(parents=True, exist_ok=True)
        scripts = f'<script src="{rel}hub.js?v={versions["hub.js"]}"></script>'
        if js:
            (dest / 'app.js').write_text(js)
            scripts += f'\n<script src="app.js?v={sha(js.encode())}"></script>'
        page = '\n'.join([head(title, desc, canonical, rel, versions, target, slug), header(site, rel, slug),
                          f'<main id="main" tabindex="-1">\n{hero(site, slug)}\n{body}\n</main>', footer(site, rel, target, slug), scripts, '</body>\n</html>\n'])
        (dest / 'index.html').write_text(page)
        static = ROOT / 'pages' / slug / 'static' if slug else None
        if static and static.is_dir():
            shutil.copytree(static, dest, dirs_exist_ok=True)
            copied = sum(1 for p in static.rglob('*') if p.is_file())
            print(f'{target}: {slug}/static: {copied} files copied')
    files = sorted(p.relative_to(out).as_posix() for p in out.rglob('*') if p.is_file())
    shown = [f for f in files if '/terrain/' not in f]
    terrain = len(files) - len(shown)
    print(target, len(files), 'files:', ', '.join(shown) + (f' (+{terrain} terrain files)' if terrain else ''))


if __name__ == '__main__':
    for t in ('perunlight', 'github'):
        if t == 'perunlight' and PERUNLIGHT is None:
            print('perunlight skipped: perunlight.local.json not found (only needed for the perunlight.com copy)')
            continue
        build(t)
