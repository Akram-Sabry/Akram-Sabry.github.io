#!/usr/bin/env python3
"""Build an English standards guide page from its Arabic original.

Usage:
  python3 tools_build_en.py --ar standards/iso-22000-2018.html \
      --dict /tmp/tr/iso22000_1.json ... \
      --title "..." --desc "..." --headline "..." [--write]

Every Arabic string in the source must be covered by the merged dictionaries
(translation memory + page batches). Anything left untranslated is reported and
the run fails, so a half-translated page can never be written.
"""
import argparse, json, re, sys
from bs4 import BeautifulSoup, NavigableString

AR = re.compile(r'[\u0600-\u06FF]')
LIT = re.compile(r'"((?:[^"\\]|\\.)*)"|\'((?:[^\'\\]|\\.)*)\'', re.S)
BASE = 'https://akram-sabry.github.io'
REF_EN = 'en/standards/iso-19011-2026.html'   # source of the English nav/footer


def load_dicts(paths):
    d = {}
    for p in paths:
        with open(p, encoding='utf-8') as f:
            d.update(json.load(f))
    return d


def sub_attrs(soup, tr):
    left = []
    for el in soup.find_all(True):
        for k, v in list(el.attrs.items()):
            if isinstance(v, str):
                if AR.search(v):
                    s = v.strip()
                    if s in tr:
                        el.attrs[k] = v.replace(s, tr[s])
                    else:
                        left.append(('attr', el.name, k, s))
            elif isinstance(v, list):
                new = []
                for x in v:
                    if isinstance(x, str) and AR.search(x):
                        s = x.strip()
                        if s in tr:
                            new.append(x.replace(s, tr[s]))
                        else:
                            new.append(x)
                            left.append(('attr', el.name, k, s))
                    else:
                        new.append(x)
                el.attrs[k] = new
    return left


def sub_text(soup, tr):
    left = []
    for t in soup.find_all(string=True):
        if t.parent.name in ('script', 'style'):
            continue
        raw = str(t)
        s = raw.strip()
        if not s or not AR.search(s):
            continue
        if s in tr:
            lead = raw[:len(raw) - len(raw.lstrip())]
            trail = raw[len(raw.rstrip()):]
            t.replace_with(NavigableString(lead + tr[s] + trail))
        else:
            left.append(('text', t.parent.name, '', s))
    return left


def sub_scripts(soup, tr):
    left = []
    for sc in soup.find_all('script'):
        if (sc.get('type') or '') == 'application/ld+json':
            continue
        txt = sc.string
        if not txt or not AR.search(txt):
            continue

        def repl(m):
            v = m.group(1) if m.group(1) is not None else m.group(2)
            if AR.search(v):
                s = v.strip()
                if s in tr:
                    return m.group(0).replace(s, tr[s])
            return m.group(0)

        new = LIT.sub(repl, txt)
        sc.string = new
        if AR.search(new):
            for m in LIT.finditer(new):
                v = m.group(1) if m.group(1) is not None else m.group(2)
                if AR.search(v):
                    left.append(('script', v.strip()[:120], '', v.strip()[:160]))
    return left


def splice_nav(soup, ar_path, en_path):
    """Replace the Arabic header/footer with the English ones, pointed at this page."""
    ref = BeautifulSoup(open(REF_EN, encoding='utf-8').read(), 'html.parser')
    for tag in ('header', 'footer'):
        old = soup.find(tag)
        new = ref.find(tag)
        if old is None or new is None:
            raise SystemExit('missing %s block' % tag)
        new = BeautifulSoup(str(new), 'html.parser').find(tag)
        lang = new.find(class_='khnav-lang')
        if lang:
            links = lang.find_all('a')
            for a in links:
                a.attrs.pop('aria-current', None)
            for a in links:
                if a.get('hreflang') == 'ar':
                    a['href'] = ar_path
                elif a.get('hreflang') == 'en':
                    a['href'] = en_path
                    a['aria-current'] = 'true'
        old.replace_with(new)


def rewrite_head(soup, ar_path, en_path, title, desc, headline):
    html = soup.find('html')
    html['lang'] = 'en'
    html['dir'] = 'ltr'
    t = soup.find('title')
    t.string = title
    for m in soup.find_all('meta'):
        if m.get('name') == 'description':
            m['content'] = desc
    for l in soup.find_all('link'):
        rel = l.get('rel') or []
        if 'canonical' in rel:
            l['href'] = BASE + en_path
        elif 'alternate' in rel:
            hl = l.get('hreflang')
            if hl == 'ar':
                l['href'] = BASE + ar_path
            elif hl == 'en':
                l['href'] = BASE + en_path
            elif hl == 'x-default':
                l['href'] = BASE + ar_path
    for sc in soup.find_all('script'):
        if (sc.get('type') or '') == 'application/ld+json':
            try:
                d = json.loads(sc.string)
            except Exception:
                continue
            d['headline'] = headline
            d['inLanguage'] = 'en'
            if d.get('mainEntityOfPage'):
                d['mainEntityOfPage'] = BASE + en_path
            sc.string = json.dumps(d, ensure_ascii=False)


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--ar', required=True)
    ap.add_argument('--dict', nargs='+', required=True)
    ap.add_argument('--title', required=True)
    ap.add_argument('--desc', required=True)
    ap.add_argument('--headline', required=True)
    ap.add_argument('--write', action='store_true')
    a = ap.parse_args()

    ar_path = '/' + a.ar.lstrip('/')
    en_path = '/en/' + a.ar.lstrip('/')
    tr = load_dicts(a.dict)

    soup = BeautifulSoup(open(a.ar, encoding='utf-8').read(), 'html.parser')
    left = sub_text(soup, tr) + sub_attrs(soup, tr) + sub_scripts(soup, tr)
    splice_nav(soup, ar_path, en_path)
    rewrite_head(soup, ar_path, en_path, a.title, a.desc, a.headline)

    out = a.ar.replace('standards/', 'en/standards/', 1)
    html_out = soup.prettify(formatter='html5') if False else str(soup)

    # leftovers: Arabic anywhere except the author JSON-LD
    body_check = re.sub(r'<script type="application/ld\+json">.*?</script>', '', html_out, flags=re.S)
    remain = AR.findall(body_check)
    if left or remain:
        seen = set()
        print('LEFT %d items (%d arabic chars in output)' % (len(left), len(remain)))
        for item in left:
            if item[3] in seen:
                continue
            seen.add(item[3])
            print('  %-6s %-8s %-10s %s' % (item[0], item[1], item[2], item[3][:150]))
        if remain and not left:
            for m in re.finditer(r'.{40}[\u0600-\u06FF].{40}', body_check):
                print('  RAW:', m.group(0).replace('\n', ' ')[:140])
        if a.write:
            print('NOT WRITTEN')
        return 1
    if a.write:
        with open(out, 'w', encoding='utf-8') as f:
            f.write(html_out)
        print('WROTE', out, len(html_out), 'bytes')
    else:
        print('OK (dry run, no leftovers)')
    return 0


if __name__ == '__main__':
    sys.exit(main())
