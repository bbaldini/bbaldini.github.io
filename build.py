#!/usr/bin/env python3
"""Build the static site: python3 build.py

Pages are assembled from src/ partials and the data below; blog posts are
Markdown files in posts/ with a small front matter block:

    ---
    title: My post
    date: 2026-12-03
    tags: SHM, Gaussian processes
    summary: One line shown in the list.
    ---
    Text in Markdown (headings, **bold**, *italic*, [links](url), lists, images).

Output goes next to this script (index.html, about.html, ...), ready for
GitHub Pages. No dependencies beyond the standard library.
"""
import html, json, re, datetime
from pathlib import Path

ROOT = Path(__file__).parent
SRC = ROOT / 'src'

# ---------------------------------------------------------------- projects --
# kind: ifab | personal | research ; repo: public repository or None
PROJECTS = [
    dict(slug='protego', kind='personal', area='Railway', title='Protego', gif='protego.gif',
         repo='https://github.com/bbaldini/protego', featured=True,
         text='Remote diagnostics for railway points and level crossings, from sensor to remaining useful life, on a real Swiss line.',
         stack='Python · FastAPI · IoT · V&V'),
    dict(slug='aind', kind='ifab', area='Health', title='AIND · Health data lake', gif='aind.gif',
         link=('maqc.html', 'Poster'), featured=True,
         text='Early prediction of Alzheimer\'s disease on a secure, GDPR-compliant health data platform running on HPC.',
         stack='Python · MongoDB · MinIO · Slurm'),
    dict(slug='eurocc', kind='ifab', area='HPC', title='EuroCC Data Lake Ready to Use', gif='eurocc.gif',
         repo='https://github.com/Eurocc-Italy/Data-Lake-Ready-to-Use', featured=True,
         text='Open-source data lake that EuroCC Italy offers free of charge to small and medium-sized enterprises. Developed by the national HPC competence centre with CINECA and IFAB; I am one of its authors.',
         stack='REST API · S3 · MongoDB · HPC'),
    dict(slug='geostream', kind='personal', area='Territory', title='GeoStream', gif='geostream.gif',
         text='A predictive digital twin for rivers, levees and slopes.',
         stack='Python · HPC · three.js · LoRaWAN'),
    dict(slug='pylo', kind='personal', area='Healthcare', title='Pylo', gif='pylo.gif',
         text='A shift planner for a hospital ward, with a mobile app for doctors synced to it: secure device pairing, requests and approvals from the phone.',
         stack='Python · JavaScript · Ollama · Claude'),
    dict(slug='reparo', hidden=True, kind='personal', area='Railway', title='Reparo', gif='reparo.gif',
         text='H24 technical assistance for signalling maintenance: diagnostics, guided troubleshooting, upgrade campaigns, warranty KPIs.',
         stack='Python · FastAPI · 8D'),
    dict(slug='agcwt', kind='research', area='PhD', title='AG-CWT', gif='agcwt.gif',
         link=('https://doi.org/10.2139/ssrn.7537693', 'Preprint'),
         text='Material-agnostic acoustic-emission onset detection and source localisation.',
         stack='Python · Signal processing · Gaussian processes'),
    dict(slug='sonorus', kind='personal', area='Tool', title='Sonorus', gif='sonorus.gif',
         repo='https://github.com/bbaldini/sonorus',
         text='Live meeting transcription on your own PC, with speaker recognition and minutes by a local model.',
         stack='Python · Whisper · Ollama'),
    dict(slug='safe', kind='ifab', area='Industry', title='SAFE', gif='safe.gif',
         link=('https://www.ifabfoundation.org/project/safe-secure-anomaly-detection-edge-ai-system-for-critical-environments/', 'Project page'),
         text='Edge-AI anomaly detection for an industrial plant in an explosive atmosphere, with models small enough for a microcontroller.',
         stack='CNN · LSTM · VAE · TinyML'),
    dict(slug='adapt-ai', kind='ifab', area='Agritech', title='ADAPT-AI', gif='adapt.gif',
         text='A low-power multimodal edge-AI sensor node that learns on the device. Test case: reading the level of liquid and foam inside anaerobic digesters for biomethane, where manual checks are costly and risky. With SECO, SUPSI-IDSIA and Legacoop Bologna.',
         stack='Edge AI · ToF + camera · Self-supervised learning · TinyML'),
    dict(slug='si4', kind='ifab', area='Finance', title='SI4', gif='si4.gif',
         link=('https://plusvalue.org/si4/', 'Project page'),
         text='Data catalogue and pipelines for a SaaS index linking the social impact and financial returns of social-infrastructure investments.',
         stack='Python · Data pipelines'),
]
KIND_LABEL = {'ifab': 'IFAB', 'personal': 'Personal', 'research': 'Research'}

# ------------------------------------------------------------------ icons --
ICON = {
    'email': '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/></svg>',
    'linkedin': '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 0 1-2.063-2.065 2.064 2.064 0 1 1 2.063 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z"/></svg>',
    'github': '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 .297c-6.63 0-12 5.373-12 12 0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61C4.422 18.07 3.633 17.7 3.633 17.7c-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12"/></svg>',
    'orcid': '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="11" fill="currentColor"/><text x="12" y="16.2" text-anchor="middle" font-family="Inter, Arial, sans-serif" font-size="11" font-weight="700" fill="var(--icon-fg)">iD</text></svg>',
    'cv': '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5M9 13h6M9 17h6"/></svg>',
}
CONTACTS = [('email', 'mailto:benedetta.baldini98@gmail.com', 'Email'),
            ('linkedin', 'https://www.linkedin.com/in/benedetta-baldini/', 'LinkedIn'),
            ('github', 'https://github.com/bbaldini', 'GitHub'),
            ('orcid', 'https://orcid.org/0009-0000-9374-3062', 'ORCID'),
            ('cv', '/assets/Benedetta_Baldini_CV.pdf', 'CV (PDF)')]


def socials(extra=''):
    out = [f'<div class="socials {extra}">']
    for k, href, label in CONTACTS:
        ext = '' if href.startswith('mailto') else ' target="_blank" rel="noopener"'
        out.append(f'<a class="icon" href="{href}"{ext} aria-label="{label}" title="{label}">{ICON[k]}</a>')
    return '\n'.join(out + ['</div>'])


# ---------------------------------------------------------------- markdown --
def inline(t):
    t = html.escape(t, quote=False)
    t = re.sub(r'!\[([^\]]*)\]\(([^)]+)\)', r'<img src="\2" alt="\1" loading="lazy">', t)
    t = re.sub(r'\[([^\]]+)\]\(([^)]+)\)', r'<a href="\2">\1</a>', t)
    t = re.sub(r'\*\*([^*]+)\*\*', r'<strong>\1</strong>', t)
    t = re.sub(r'\*([^*]+)\*', r'<em>\1</em>', t)
    t = re.sub(r'`([^`]+)`', r'<code>\1</code>', t)
    return t


def markdown(md):
    out, para, lst = [], [], None
    def flush():
        nonlocal para, lst
        if para:
            out.append('<p>' + inline(' '.join(para)) + '</p>'); para = []
        if lst:
            tag = lst[0]; out.append(f'<{tag}>' + ''.join(f'<li>{inline(i)}</li>' for i in lst[1]) + f'</{tag}>'); lst = None
    for line in md.splitlines():
        s = line.strip()
        if not s:
            flush(); continue
        m = re.match(r'(#{1,3})\s+(.*)', s)
        if m:
            flush(); n = len(m.group(1)) + 1; out.append(f'<h{n}>{inline(m.group(2))}</h{n}>'); continue
        if s.startswith('> '):
            flush(); out.append(f'<blockquote>{inline(s[2:])}</blockquote>'); continue
        m = re.match(r'([-*]|\d+\.)\s+(.*)', s)
        if m:
            if para: flush()
            tag = 'ol' if m.group(1)[0].isdigit() else 'ul'
            if not lst or lst[0] != tag:
                flush(); lst = (tag, [])
            lst[1].append(m.group(2)); continue
        para.append(s)
    flush()
    return '\n'.join(out)


def load_posts():
    posts = []
    for f in sorted((ROOT / 'posts').glob('*.md')):
        raw = f.read_text(encoding='utf-8')
        meta, body = {}, raw
        m = re.match(r'---\n(.*?)\n---\n(.*)', raw, re.S)
        if m:
            for line in m.group(1).splitlines():
                k, _, v = line.partition(':'); meta[k.strip()] = v.strip()
            body = m.group(2)
        if meta.get('draft', '').lower() == 'true':
            continue
        words = len(re.findall(r'\w+', body))
        posts.append(dict(slug=f.stem, title=meta.get('title', f.stem), date=meta.get('date', ''),
                          tags=[t.strip() for t in meta.get('tags', '').split(',') if t.strip()],
                          summary=meta.get('summary', ''), body=markdown(body),
                          minutes=max(1, round(words / 220)), text=re.sub(r'\s+', ' ', body)))
    return sorted(posts, key=lambda p: p['date'], reverse=True)


def nice_date(d):
    try:
        return datetime.date.fromisoformat(d).strftime('%-d %B %Y')
    except ValueError:
        return d


# ------------------------------------------------------------------ layout --
NAV = [('about', 'About'), ('projects', 'Projects'), ('research', 'Research')]


def page(name, title, body, depth=0, waves=False, extra_js=''):
    up = '../' * depth
    on = ' class="on"'
    nav = '\n'.join(f'<a href="{up}{k}.html"{on if k == name else ""}>{label}</a>' for k, label in NAV)
    canvas = '<canvas id="waves" aria-hidden="true"></canvas>' if waves else ''
    wjs = f'<script src="{up}waves.js"></script>' if waves else ''
    body = body.replace('href="/', f'href="{up}').replace('src="/', f'src="{up}')
    return f'''<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>{html.escape(title)}</title>
  <meta name="description" content="Benedetta Baldini: electronic engineer bridging research and industry: structural health monitoring, HPC data platforms, edge AI and digital twins.">
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,300;9..144,500&family=Inter:wght@300;400;500;600&display=swap" rel="stylesheet">
  <link rel="stylesheet" href="{up}style.css">
  <script>(function(){{var t=localStorage.getItem("theme");if(!t)t=matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light";document.documentElement.dataset.theme=t;}})();</script>
</head>
<body class="page-{name}">
{canvas}
<header class="nav">
  <a class="mark" href="{up}index.html">bb<span>.</span></a>
  <nav>
    {nav}
    <button class="tool" id="search-open" aria-label="Search (Ctrl+K)" title="Search (Ctrl+K)"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg></button>
    <button class="tool" id="theme-toggle" aria-label="Toggle dark mode" title="Day / night"><svg class="moon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/></svg><svg class="sun" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg></button>
  </nav>
</header>
<main>
{body}
</main>
<footer>
  {socials('center small')}
  <p>© {datetime.date.today().year} Benedetta Baldini. All rights reserved.</p>
</footer>
<div class="search-modal" id="search-modal" hidden>
  <div class="search-box" role="dialog" aria-label="Search">
    <div class="search-input"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg><input id="search-input" type="search" placeholder="Search projects, papers, posts…" autocomplete="off"><kbd>Esc</kbd></div>
    <ul id="search-results"></ul>
  </div>
</div>
<script>window.SITE_ROOT = "{up}";</script>
<script src="{up}search-index.js"></script>
<script src="{up}site.js"></script>
{wjs}
{extra_js}
</body>
</html>
'''


def card(p, up=''):
    img = (f'<img src="{up}assets/{p["gif"]}" alt="{html.escape(p["title"])} animation" loading="lazy">' if p.get('gif')
           else f'<div class="ph"><span>{html.escape(p["title"])}</span></div>')
    logo = (f'<span class="logo-badge"><img src="{up}assets/{p["logo"]}" alt="{html.escape(p["title"])} logo"></span>' if p.get('logo') else '')
    links = []
    if p.get('repo'):
        links.append(f'<a class="pill" href="{p["repo"]}" target="_blank" rel="noopener">{ICON["github"]} Code</a>')
    if p.get('link'):
        href, label = p['link']
        ext = ' target="_blank" rel="noopener"' if href.startswith('http') else ''
        links.append(f'<a class="pill" href="{href}"{ext}>{html.escape(label)} →</a>')
    if not links:
        links.append('<span class="pill muted">Private</span>')
    return f'''<article class="card" id="{p['slug']}" data-kind="{p['kind']}">
  {img}{logo}
  <div class="card-body">
    <p class="tag">{KIND_LABEL[p['kind']]} · {p['area']}</p>
    <h3>{html.escape(p['title'])}</h3>
    <p>{html.escape(p['text'])}</p>
    <p class="stack">{html.escape(p['stack'])}</p>
    <div class="pills">{''.join(links)}</div>
  </div>
</article>'''


def post_row(p, up=''):
    tags = ''.join(f'<span class="chip">{html.escape(t)}</span>' for t in p['tags'])
    return f'''<li class="post-row"><a href="{up}posts/{p['slug']}.html">
  <span class="post-date">{nice_date(p['date'])} · {p['minutes']} min read</span>
  <span class="post-title">{html.escape(p['title'])}</span>
  <span class="post-summary">{html.escape(p['summary'])}</span>
  <span class="chips">{tags}</span></a></li>'''


def main():
    posts = load_posts()
    write = lambda name, s: (ROOT / name).write_text(s, encoding='utf-8')

    # home
    featured = '\n'.join(card(p) for p in PROJECTS if p.get('featured'))
    recent = '\n'.join(post_row(p) for p in posts[:3]) or '<li class="empty">First posts coming soon.</li>'
    home = f'''<section class="hero">
  <h1>Bridging research<br><em>and industry.</em></h1>
  <p class="lead">I'm Benedetta, an electronic engineer and PhD candidate. I turn research in guided waves, data platforms and edge AI into things people actually use. <a href="about.html">More about me →</a></p>
  <div class="cta"><a class="btn" href="assets/Benedetta_Baldini_CV.pdf" download>Download CV (PDF)</a></div>
  {socials()}
  <p class="hint">Move or click: guided waves.</p>
</section>
<section class="section">
  <div class="section-head"><h2>Selected work</h2><a href="projects.html">All projects →</a></div>
  <div class="grid">{featured}</div>
</section>'''
    write('index.html', page('home', 'Benedetta Baldini · Bridging research and industry', home, waves=True))

    # about
    write('about.html', page('about', 'About · Benedetta Baldini', (SRC / 'about.html').read_text(encoding='utf-8')))

    # projects
    cards = '\n'.join(card(p) for p in PROJECTS if not p.get('hidden'))
    proj = f'''<section class="section">
  <h1 class="page-title">Projects</h1>
  <p class="section-lead">What I build at IFAB, in my research and on my own time. Most of it lives in private repositories; where the code is open, the card links to it.</p>
  <div class="filters" role="tablist">
    <button class="chip-btn on" data-f="all">All</button>
    <button class="chip-btn" data-f="ifab">IFAB</button>
    <button class="chip-btn" data-f="personal">Personal</button>
    <button class="chip-btn" data-f="research">Research</button>
  </div>
  <div class="grid">{cards}</div>
</section>'''
    filt = '''<script>
document.querySelectorAll('.chip-btn').forEach((b) => b.addEventListener('click', () => {
  document.querySelectorAll('.chip-btn').forEach((x) => x.classList.toggle('on', x === b));
  document.querySelectorAll('.grid .card').forEach((c) => c.hidden = b.dataset.f !== 'all' && c.dataset.kind !== b.dataset.f);
}));
</script>'''
    write('projects.html', page('projects', 'Projects · Benedetta Baldini', proj, extra_js=filt))

    # research
    write('research.html', page('research', 'Research · Benedetta Baldini', (SRC / 'research.html').read_text(encoding='utf-8')))

    # posts (blog off for now: pages are built only if posts/ holds published posts)
    if posts:
        rows = '\n'.join(post_row(p) for p in posts) or '<li class="empty">First posts coming soon.</li>'
        write('posts.html', page('posts', 'Posts · Benedetta Baldini', f'''<section class="section">
      <h1 class="page-title">Posts</h1>
      <p class="section-lead">Notes on research, technology transfer and the things I build.</p>
      <ul class="post-list">{rows}</ul>
    </section>'''))
        for p in posts:
            tags = ''.join(f'<span class="chip">{html.escape(t)}</span>' for t in p['tags'])
            body = f'''<article class="section post">
      <p class="post-date">{nice_date(p['date'])} · {p['minutes']} min read</p>
      <h1 class="page-title">{html.escape(p['title'])}</h1>
      <div class="chips">{tags}</div>
      <div class="prose">{p['body']}</div>
      <p><a href="../posts.html">← All posts</a></p>
    </article>'''
            write(f'posts/{p["slug"]}.html', page('posts', f'{p["title"]} · Benedetta Baldini', body, depth=1))


    # MAQC viewer
    write('maqc.html', page('research', 'MAQC 2026 poster and manuscript · Benedetta Baldini',
                            (SRC / 'maqc.html').read_text(encoding='utf-8'),
                            extra_js=(SRC / 'maqc.js.html').read_text(encoding='utf-8')))

    # search index
    idx = [dict(kind='Project', title=p['title'], url=f'projects.html#{p["slug"]}', text=f'{p["text"]} {p["stack"]} {p["area"]} {KIND_LABEL[p["kind"]]}') for p in PROJECTS if not p.get('hidden')]
    idx += [dict(kind='Post', title=p['title'], url=f'posts/{p["slug"]}.html', text=p['summary'] + ' ' + ' '.join(p['tags']) + ' ' + p['text'][:2000]) for p in posts]
    for name, kind in (('about', 'About'), ('research', 'Research')):
        raw = (SRC / f'{name}.html').read_text(encoding='utf-8')
        for m in re.finditer(r'<(li|p|div class="theme")[^>]*>(.*?)</(li|p|div)>', raw, re.S):
            text = re.sub(r'\s+', ' ', html.unescape(re.sub(r'<[^>]+>', ' ', m.group(2)))).strip()
            if len(text) > 30:
                idx.append(dict(kind=kind, title=text[:80] + ('…' if len(text) > 80 else ''), url=f'{name}.html', text=text))
    write('search-index.js', 'window.SEARCH_INDEX = ' + json.dumps(idx, ensure_ascii=False) + ';\n')
    print(f'built: {len(PROJECTS)} projects, {len(posts)} posts, {len(idx)} search entries')


if __name__ == '__main__':
    main()
