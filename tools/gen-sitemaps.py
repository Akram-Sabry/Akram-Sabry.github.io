#!/usr/bin/env python3
"""Refresh <lastmod> in the site's sitemap files from the real git history.

The URL list is never touched: the script reads the existing sitemap files and
only rewrites the <lastmod> value of each entry (adding it where it is missing).
Order is preserved, nothing is added or removed.

  python3 tools/gen-sitemaps.py          # sitemap.xml + sitemap_index.xml
  python3 tools/gen-sitemaps.py --all    # also sitemaps/sitemap-*.xml

Run it right before publishing; each <lastmod> then carries the date the file
was actually last committed (= the date it actually changed on the site).
"""
import pathlib
import re
import subprocess
import sys

BASE = "https://akram-sabry.github.io/"
ROOT = pathlib.Path(__file__).resolve().parent.parent

URL_ENTRY = re.compile(r"<url><loc>(?P<loc>[^<]*)</loc>(?:<lastmod>[^<]*</lastmod>)?</url>")
SITEMAP_ENTRY = re.compile(r"<sitemap><loc>(?P<loc>[^<]*)</loc>(?:<lastmod>[^<]*</lastmod>)?</sitemap>")


def git_dates():
    """{path: ISO commit date of the last commit that touched that path}"""
    out = subprocess.run(
        ["git", "-C", str(ROOT), "log", "--format=%x00%cI", "--name-only"],
        capture_output=True, text=True, check=True,
    ).stdout
    dates, cur = {}, None
    for line in out.splitlines():
        if line.startswith("\x00"):
            cur = line[1:].strip()
        elif line.strip() and cur:
            dates.setdefault(line.strip(), cur)
    return dates


def file_for(url):
    if not url.startswith(BASE):
        return None
    rel = url[len(BASE):]
    if rel == "" or rel.endswith("/"):
        rel += "index.html"
    return rel


def refresh_urlset(text, dates, missing):
    def repl(m):
        loc = m.group("loc")
        rel = file_for(loc)
        when = dates.get(rel) if rel else None
        if when is None:
            missing.append(loc)
            return m.group(0)
        return "<url><loc>%s</loc><lastmod>%s</lastmod></url>" % (loc, when)
    return URL_ENTRY.sub(repl, text)


def refresh_index(text, dates, missing):
    def repl(m):
        loc = m.group("loc")
        rel = file_for(loc)
        when = dates.get(rel) if rel else None
        if when is None:
            missing.append(loc)
            return m.group(0)
        return "<sitemap><loc>%s</loc><lastmod>%s</lastmod></sitemap>" % (loc, when)
    return SITEMAP_ENTRY.sub(repl, text)


def main():
    do_all = "--all" in sys.argv[1:]
    dates = git_dates()
    targets = [ROOT / "sitemap.xml"]
    if do_all:
        targets += sorted((ROOT / "sitemaps").glob("sitemap-*.xml"))
    targets.append(ROOT / "sitemap_index.xml")

    missing = []
    for path in targets:
        text = path.read_text(encoding="utf-8")
        new = refresh_index(text, dates, missing) if path.name == "sitemap_index.xml" \
            else refresh_urlset(text, dates, missing)
        if new != text:
            path.write_text(new, encoding="utf-8")
        print("%-34s %s" % (path.relative_to(ROOT), "updated" if new != text else "unchanged"))

    if missing:
        print("WARNING: no git history for %d entr(y/ies):" % len(missing))
        for loc in missing:
            print("  " + loc)
        return 1
    return 0


if __name__ == "__main__":
    sys.exit(main())
