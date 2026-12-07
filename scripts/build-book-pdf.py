#!/usr/bin/env python3
"""Reproducible v42 PDF: Python stdlib + Pandoc 3.7.0.2 + Typst 0.15.1.

Usage: TMPDIR=/path/to/scratch TYPST=/path/to/typst python3 scripts/build-book-pdf.py
No manuscript edits, remote assets, network packages, or working files in the repo.
"""
import hashlib
import json
import os
from pathlib import Path
import re
import subprocess
import tempfile

ROOT = Path(__file__).resolve().parents[1]
SOURCE = ROOT / 'content/en/books/the-open-system'
OUTPUT = ROOT / 'public/book-pdfs/the-open-system-v42.pdf'


def run(args, **kwargs):
    result = subprocess.run(args, capture_output=True, text=True, **kwargs)
    if result.stderr:
        print(result.stderr)
    result.check_returncode()
    assert '[WARNING]' not in result.stderr and 'warning:' not in result.stderr, 'Typesetting warning'
    return result.stdout


def modern_tex(tex):
    r"""Equivalent notation for texmath: legacy \rm and grouped \over."""
    tex = re.sub(r'\\rm\s+([A-Za-z]+)', lambda m: r'\mathrm{' + m[1] + '}', tex)

    def groups(value):
        out = ''
        i = 0
        while i < len(value):
            if value[i] != '{':
                out += value[i]
                i += 1
                continue
            start = i + 1
            depth = 1
            i += 1
            while depth:
                depth += (value[i] == '{') - (value[i] == '}')
                i += 1
            inner = groups(value[start:i - 1])
            # Find an infix fraction at the outer level of this group.
            depth = 0
            split = None
            for n, char in enumerate(inner):
                depth += (char == '{') - (char == '}')
                if depth == 0 and inner[n:].startswith(r'\over'):
                    split = n
                    break
            if split is None:
                out += '{' + inner + '}'
            else:
                out += r'\frac{' + inner[:split] + '}{' + inner[split + 5:].strip() + '}'
        return out

    return groups(tex)


def sections():
    index = (SOURCE / 'index.md').read_text()
    order = re.search(r'chapterOrder:\n((?:- [^\n]+\n)+)', index)[1]
    return [line[2:] for line in order.strip().splitlines()]


def manuscript():
    """Strip only YAML; retain all manuscript words, headings, links and TeX."""
    return '\n\n'.join((SOURCE / f'{slug}.md').read_text().split('---', 2)[2].strip()
                       for slug in sections()) + '\n'


def main():
    typst = os.environ.get('TYPST', 'typst')
    assert run(['pandoc', '--version']).splitlines()[0] == 'pandoc 3.7.0.2'
    assert run([typst, '--version']).startswith('typst 0.15.1 ')
    with tempfile.TemporaryDirectory(prefix='open-system-v42-') as tmp:
        tmp = Path(tmp)
        ast = json.loads(run(['pandoc', '-f', 'markdown-smart', '-t', 'json'], input=manuscript()))
        headers = [b for b in ast['blocks'] if b['t'] == 'Header' and b['c'][0] == 1]
        assert len(headers) == 17
        targets = dict(zip(sections(), [h['c'][1][0] for h in headers]))
        math = []

        def links(node):
            if isinstance(node, dict):
                if node.get('t') == 'Math':
                    math.append(node['c'][0]['t'])
                    node['c'][1] = modern_tex(node['c'][1])
                # Keep Appendix B pointers clickable inside the downloadable edition.
                if node.get('t') == 'Link':
                    target = node['c'][2][0]
                    prefix = '/en/books/the-open-system/chapter/'
                    if target.startswith(prefix):
                        slug, _, anchor = target[len(prefix):].partition('#')
                        node['c'][2][0] = '#' + (anchor or targets[slug])
                    elif target.startswith('/'):
                        node['c'][2][0] = 'https://fractalresonance.com' + target
                for value in node.values():
                    links(value)
            elif isinstance(node, list):
                for value in node:
                    links(value)

        links(ast)
        assert len(math) == 55 and math.count('DisplayMath') == 9
        body = run(['pandoc', '-f', 'json', '-t', 'typst', '--wrap=none'], input=json.dumps(ast))
        # A missing Pandoc TeX conversion must fail, never silently print raw TeX.
        assert '#raw(' not in body and '\\frac' not in body
        source = tmp / 'book.typ'
        source.write_text((ROOT / 'scripts/book-pdf/template.typ').read_text() + '\n' + body)
        built = tmp / 'book.pdf'
        run([typst, 'compile', '--ignore-system-fonts', '--creation-timestamp', '1796601600', str(source), str(built)])
        # Verify the candidate before replacing a previously verified edition.
        receipt = run(['node', str(ROOT / 'scripts/verify-book-pdf.mjs'), str(built)])
        OUTPUT.parent.mkdir(exist_ok=True)
        OUTPUT.write_bytes(built.read_bytes())
    # The same verifier is invoked by Vitest on CI; no typesetting toolchain there.
    print(receipt)
    print(f'SHA-256 {hashlib.sha256(OUTPUT.read_bytes()).hexdigest()}')


if __name__ == '__main__':
    main()
