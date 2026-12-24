#!/usr/bin/env python3
"""Textes de la Bible (spec §19) : Darby (1885) et Louis Segond (1910), domaine public.

Source : https://github.com/midvash/bible-data (versions/fr/darby-fr et versions/fr/lsg).
Usage  : python3 -I scripts/textes-bibliques.py <dossier du dépôt bible-data>
Sortie : app/public/bible/<darby|lsg>/<0..65>.json = chapitres → versets ; verset absent de l'édition = "".
"""
import json
import pathlib
import re
import sys

SORTIE = pathlib.Path(__file__).resolve().parents[1] / 'app' / 'public' / 'bible'


def propre(version, texte):
    if version == 'lsg':
        texte = texte.replace("''", '’').replace("'", '’')
        if texte.count('"') % 2:  # guillemet isolé, reste de la conversion d'origine
            texte = texte.replace('"', '')
    else:
        texte = re.sub('[✝✶*]', '', texte)  # appels de note de Darby ; les [crochets] font partie du texte
    return ' '.join(texte.split(' ')).strip()


def convertir(source, slug, version):
    bible = json.loads((source / 'versions' / 'fr' / slug / f'{slug}.json').read_text(encoding='utf-8'))
    assert len(bible['books']) == 66, slug
    (SORTIE / version).mkdir(parents=True, exist_ok=True)
    total = 0
    for i, livre in enumerate(bible['books']):
        chapitres = []
        for chapitre in livre['chapters']:
            versets = {v['number']: propre(version, v['text']) for v in chapitre['verses']}
            chapitres.append([versets.get(n, '') for n in range(1, max(versets) + 1)])
            total += len(versets)
        (SORTIE / version / f'{i}.json').write_text(json.dumps(chapitres, ensure_ascii=False, separators=(',', ':')), encoding='utf-8')
    print(version, total, 'versets')


if __name__ == '__main__':
    depot = pathlib.Path(sys.argv[1])
    convertir(depot, 'darby-fr', 'darby')
    convertir(depot, 'lsg', 'lsg')
