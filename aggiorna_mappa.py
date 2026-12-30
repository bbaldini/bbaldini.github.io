#!/usr/bin/env python3
"""Rifà mappa/ dalla TinyBologna più recente, per il riquadro della sezione About.

Uso: python3 aggiorna_mappa.py CARTELLA_REPO_TINYBOLOGNA UTENTE@SERVER [cartella del progetto sul server]

Prende pagina e dati dal repo e le tessere dal server. Il disegno nitido (livelli 0-2) si copia solo
intorno alle tappe del CV; altrove la mappa usa le tessere più sfocate, che ci sono tutte.
"""
import json, math, re, shutil, subprocess, sys, tarfile, tempfile
from pathlib import Path

from PIL import Image

QUI = Path(__file__).resolve().parent
C, ZK, LATO = 0.8660254, 0.82, 1024
# mezza larghezza e mezza altezza (in metri sullo schermo) da coprire a ogni livello intorno a una tappa
RAGGIO = {-3: (6000, 4000), -2: (4000, 2600), -1: (1500, 1000), 0: (800, 560), 1: (620, 430), 2: (380, 270)}
TUTTO = {'city': -2, 'province': -4}  # fino a questo livello si copia tutto


def xy(lon, lat):
    return (lon - 11.3467) * 79406.80185, -(lat - 44.4943) * 110574


def tappe():
    cv = (QUI / 'arcade' / 'cv.js').read_text(encoding='utf-8')
    return [xy(float(b), float(a)) for a, b in re.findall(r'lat: ([\d.]+), lon: ([\d.]+)', cv)]


def servono(indici, punti):
    file, ridotti = [], {}
    for quale, ind in indici.items():
        tes = {}
        for l, tt in ind['tessere'].items():
            l, passo = int(l), LATO / 2 ** int(l)
            tieni = {}
            for k, v in tt.items():
                X, Y = map(int, k.split('_'))
                if l > TUTTO[quale]:
                    if l not in RAGGIO:
                        continue
                    rx, ry = RAGGIO[l]
                    if not any(X * passo < C * (x - y) + rx and (X + 1) * passo > C * (x - y) - rx
                               and Y * passo < .5 * (x + y) - 12 + ry and (Y + 1) * passo > .5 * (x + y) - 12 - ry
                               for x, y in punti):
                        continue
                tieni[k] = v
                file += [f'{quale}/r0/{c}/{l}/{k}.webp' for c in 'gn']
            if tieni:
                tes[l] = tieni
        nuovo = {**ind, 'tessere': tes}
        if 'profondita' in ind:
            nuovo['profondita'] = [k for k in ind['profondita'] if k in tes.get(1, {})]
            file += [f'{quale}/r0/d/{k}.png' for k in nuovo['profondita']]
        ridotti[quale] = nuovo
    return file, ridotti


def pagina(s):
    def cambia(a, b):
        nonlocal s
        assert s.count(a) == 1, f'la pagina è cambiata, controlla: {a[:70]!r} ({s.count(a)} volte)'
        s = s.replace(a, b)
    s = re.sub(r'(<html[^>]*?) data-tiles="[^"]*"', r'\1', s, count=1)
    s = re.sub(r'<link rel="canonical"[^>]*>', '', s)
    s = re.sub(r'<script type="application/ld\+json">.*?</script>', '', s, flags=re.S)
    s = re.sub(r'<meta (?:property|name)="(?:og:|twitter:|claude:)[^>]*>\n?', '', s)
    s = re.sub(r'<img src="images/(?:autori|logo|tortellino)\.webp"', '<img', s)
    s = s.replace('</head>', '<meta name="robots" content="noindex">\n<style>#top,#nav,#tools,#imp,#sch,#stoc,#attr,#dona,#info{display:none!important}</style>\n</head>', 1)
    # se manca la tessera nitida si usa quella del livello sotto
    for f, D, m in (('prvInfo', 'PRV', 1), ('disInfo', 'DIS', 3)):
        resto = '{D,sl,f,X,Y,k,v:v>>1}' if m == 1 else '{D,sl,f,X,Y,k,parz:v&1,v:v>>1}'
        cambia(f"function {f}(l,x,y){{const D={D}[rot];if(!D)return null;const sl=Math.min({m},l),f=2**(l-sl)*(LT/T),X=Math.floor(x/f),Y=Math.floor(y/f),k=`${{X}}_${{Y}}`,v=D.tessere[sl]?.[k];return v===undefined?null:{resto}}}",
               f"function {f}(l,x,y){{const D={D}[rot];if(!D)return null;for(let sl=Math.min({m},l);sl>=-7;sl--){{const f=2**(l-sl)*(LT/T),X=Math.floor(x/f),Y=Math.floor(y/f),k=`${{X}}_${{Y}}`,v=D.tessere[sl]?.[k];if(v!==undefined)return {resto}}}return null}}")
    # niente dati dal vivo del server della mappa, niente posizione salvata, sempre la vista da sud-est
    cambia('heartbeat();setInterval(heartbeat,30000);', '')
    cambia('if(!document.hidden){heartbeat();loadTreni();loadVoli()}', '')
    cambia('setTimeout(loadTreni,8000);setInterval(loadTreni,60000);', '')
    cambia('setInterval(loadVoli,5000);', '')
    cambia('function save(){if(!ready)return;', 'function save(){return;')
    cambia("try{st=JSON.parse(localStorage.getItem('bo-iso')||'{}')}catch(e){}", '')
    cambia('loadSeason();loadEventi();', 'loadSeason();')
    cambia('if(!document.hidden)loadEventi()', '')
    cambia("get('live/meteo.json').catch(()=>RELEASE?null:get(OM))", 'get(OM)')
    s, n = re.subn(r"\n  // meteo per zona.*?catch\(\(\)=>\{MZ=null\}\)\}", '}', s, flags=re.S)
    assert n == 1
    cambia('/d/${X}_${Y}.png?v=', '/d/${X}_${Y}.webp?v=')
    cambia("else if(k==='r'||k==='R')rotate();", '')
    cambia('  if(pin)drawPin();\n', '  if(pin)drawPin();\n  drawSwiss();\n')
    cambia('requestAnimationFrame(frame);\n}\n</script>', 'requestAnimationFrame(frame);\n' + (QUI / 'arcade' / 'mappa-tappe.js').read_text(encoding='utf-8') + '}\n</script>')
    return s


def main():
    repo, server = Path(sys.argv[1]).resolve(), sys.argv[2]
    tiles = (sys.argv[3] if len(sys.argv) > 3 else 'isometricBolo') + '/site/public/tiles'
    pub = repo / 'site' / 'public'
    ssh = lambda cmd, **k: subprocess.run(['ssh', '-o', 'BatchMode=yes', server, cmd], check=True, **k)
    indici = {q: json.loads(ssh(f'cat {tiles}/{q}/r0/indice.json', stdout=subprocess.PIPE).stdout) for q in ('city', 'province')}
    file, ridotti = servono(indici, tappe())
    html = pagina((pub / 'index.html').read_text(encoding='utf-8'))
    tmp = Path(tempfile.mkdtemp(dir=QUI, prefix='.mappa-'))
    try:
        (tmp / 'tiles').mkdir()
        with tempfile.TemporaryFile() as t:
            ssh(f'tar -C {tiles} -cf - -T -', input='\n'.join(file).encode(), stdout=t)
            t.seek(0)
            with tarfile.open(fileobj=t) as a:
                a.extractall(tmp / 'tiles', filter='data')
        assert all((tmp / 'tiles' / f).stat().st_size for f in file)
        # profondità: stessi valori, ma in WebP senza perdita pesa meno del PNG
        for f in (tmp / 'tiles').glob('*/r0/d/*.png'):
            with Image.open(f) as im:
                im = im.convert('RGB')
                im.save(f.with_suffix('.webp'), lossless=True, quality=60, method=4)
                with Image.open(f.with_suffix('.webp')) as w:
                    assert w.convert('RGB').tobytes() == im.tobytes()
            f.unlink()
        for q, j in ridotti.items():
            (tmp / 'tiles' / q / 'r0' / 'indice.json').write_text(json.dumps(j, separators=(',', ':')))
        for d in ('fonts', 'images/natale', 'images/pianeti', 'images/vecchione'):
            shutil.copytree(pub / d, tmp / d)
        (tmp / 'data').mkdir()
        for f in ('comune', 'tper', 'marconi', 'provincia_nomi', 'stagione'):
            shutil.copy(pub / 'data' / f'{f}.json', tmp / 'data')
        (tmp / 'index.html').write_text(html, encoding='utf-8')
        tmp.chmod(0o755)
        if (QUI / 'mappa').exists():
            shutil.rmtree(QUI / 'mappa')
        tmp.rename(QUI / 'mappa')
    finally:
        shutil.rmtree(tmp, ignore_errors=True)
    print(f'{len(file)} tessere')


if __name__ == '__main__':
    main()
