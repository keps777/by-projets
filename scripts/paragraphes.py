#!/usr/bin/env python3
"""Paragraphes de la Bible (spec §38) : quels versets ouvrent un paragraphe. Aucun texte n'est repris.

Source : https://github.com/icfmp/Bible-Resources (textes du domaine public) :
  Louis Segond 1910 d'eBible (USFM) et Darby de Bibles et Publications Chrétiennes, révision 2024 (OSIS).
Usage  : python3 -I scripts/paragraphes.py <dossier du dépôt Bible-Resources>
Sortie : app/public/bible/<lsg|darby>/paragraphes.json = 66 livres → chapitres → numéros de versets.
"""
import io
import json
import pathlib
import re
import sys
import unicodedata
import xml.etree.ElementTree as ET
import zipfile

SORTIE = pathlib.Path(__file__).resolve().parents[1] / 'app' / 'public' / 'bible'
# Marqueurs USFM qui coupent le fil : paragraphes, poésie (une ligne par vers), titres, listes, tableaux.
COUPE = re.compile(r'\\(p|m|pi\d?|pm|pc|q\d?|qm\d?|li\d?|b|d|s\d?|ms\d?|mr|r|sp|tr)(?![a-z0-9])')
ENTETE = re.compile(r'\\(s\d?|ms\d?|mr|r|sp|d|c)(?![a-z0-9])')


def versets(version, livre):
    return json.loads((SORTIE / version / f'{livre}.json').read_text(encoding='utf-8'))


def lettres(texte):
    """Les seules lettres, sans accents : de quoi reconnaître un même verset dans deux transcriptions."""
    return re.sub('[^a-z]', '', unicodedata.normalize('NFKD', texte.lower()))


def nu(usfm):
    """Le texte d'un morceau USFM : sans notes, renvois ni marqueurs, sans les numéros de Strong."""
    usfm = re.sub(r'\\(f|x|fe)\s.*?\\\1\*', '', usfm)
    usfm = re.sub(r'\|[^\\]*(?=\\\+?w\*)', '', usfm)
    return re.sub(r'\\\+?[a-z]+\d?\*?', ' ', usfm)


def segond_source(depot):
    """USFM d'eBible : par livre, les versets [texte, ouvre un paragraphe ?]. Un paragraphe s'ouvre si un marqueur précède le verset sans texte entre les deux."""
    archive = zipfile.ZipFile(depot / 'sources/original/bibles/fr/lsg-1910/fraLSG_usfm.zip')
    fichiers = {}
    for nom in archive.namelist():
        m = re.fullmatch(r'(\d\d)-\w{3}fraLSG\.usfm', nom)
        if m and 2 <= int(m[1]) <= 96:
            fichiers[int(m[1])] = nom
    for _, nom in sorted(fichiers.items()):
        livre, attente = [], True
        for ligne in io.TextIOWrapper(archive.open(nom), encoding='utf-8-sig'):
            ligne = ligne.strip()
            if ligne.startswith('\\c ') or ENTETE.match(ligne):
                attente = True
                continue
            for morceau in re.split(r'(?=\\v \d)', ligne):
                v = re.match(r'\\v (\d+)\s*', morceau)
                coupe = None if v else COUPE.match(morceau)
                if v:
                    livre.append([nu(morceau[v.end():]), attente])
                    attente = False
                    continue
                reste = nu(morceau[coupe.end():] if coupe else morceau)
                if coupe:
                    attente = True
                if lettres(reste) and livre:
                    livre[-1][0] += reste
                    attente = False
        yield livre


def segond(depot):
    """Les deux transcriptions ne coupent pas toujours les chapitres au même endroit : on retrouve chaque verset par son texte."""
    livres, perdus, voulus = [], 0, 0
    for i, source in enumerate(segond_source(depot)):
        texte = versets('lsg', i)
        chapitres = [set() for _ in texte]
        reperes, tout = [], ''
        for c, chapitre in enumerate(texte):
            for v, t in enumerate(chapitre):
                reperes.append((len(tout), c, v + 1))
                tout += lettres(t)
        long_source = sum(len(lettres(t)) for t, _ in source) or 1
        fait = 0
        for brut, ouvre in source:
            t = lettres(brut)
            if ouvre and t:
                voulus += 1
                attendu, trouve = fait * len(tout) // long_source, None
                for decalage, longueur in ((0, 40), (0, 16), (12, 30), (30, 30)):
                    cle = t[decalage:decalage + longueur]
                    if len(cle) < 8:
                        continue
                    places = [m.start() - decalage for m in re.finditer(cle, tout)]
                    if places:
                        place = min(places, key=lambda x: abs(x - attendu))
                        if abs(place - attendu) < 4000:
                            trouve = place
                            break
                proche = None if trouve is None else min(reperes, key=lambda r: abs(r[0] - trouve))
                if proche and abs(proche[0] - trouve) <= 20:
                    chapitres[proche[1]].add(proche[2])
                else:
                    perdus += 1
            fait += len(t)
        livres.append(chapitres)
    print('lsg : paragraphes non retrouvés', perdus, 'sur', voulus)
    return livres


def darby(depot):
    """OSIS de BPC : <p>, <lg> et <l> coupent ; le verset est un repère <verse sID>."""
    racine = ET.parse(depot / 'sources/cleaned/bibles/fr/darby-jnd-2024/bible_jnd_2_0.osis.xml').getroot()
    nom = lambda e: e.tag.rsplit('}', 1)[-1]
    livres, etat = [], {'attente': True}

    def lire(e, chapitres):
        t = nom(e)
        if t in ('note', 'title', 'reference'):
            etat['attente'] = etat['attente'] or t == 'title'
            return
        if t in ('p', 'l', 'lg', 'div', 'chapter', 'list', 'item', 'table', 'row'):
            etat['attente'] = True
        if t == 'verse' and e.get('sID'):
            _, c, v = e.get('osisID', e.get('sID')).split()[0].split('.')[:3]
            while len(chapitres) < int(c):
                chapitres.append(set())
            if etat['attente']:
                chapitres[int(c) - 1].add(int(v))
            etat['attente'] = False
        if (e.text or '').strip():
            etat['attente'] = False
        for f in e:
            lire(f, chapitres)
            if (f.tail or '').strip():
                etat['attente'] = False
        if t in ('p', 'l', 'lg'):
            etat['attente'] = True

    for div in racine.iter():
        if nom(div) == 'div' and div.get('type') == 'book':
            chapitres = []
            lire(div, chapitres)
            livres.append(chapitres)
    return livres


def ecrire(version, livres):
    assert len(livres) == 66, (version, len(livres))
    sortie, ecarts, blocs, total = [], [], 0, 0
    for i, chapitres in enumerate(livres):
        texte = versets(version, i)
        if len(chapitres) != len(texte):
            raise SystemExit(f'{version} livre {i} : {len(chapitres)} chapitres au lieu de {len(texte)}')
        livre = []
        for c, debuts in enumerate(chapitres):
            hors = [v for v in debuts if v > len(texte[c])]
            if hors:
                ecarts.append((i, c + 1, hors))
            liste = sorted({1} | {v for v in debuts if v <= len(texte[c])})
            blocs += len(liste)
            total += len(texte[c])
            livre.append(liste)
        sortie.append(livre)
    (SORTIE / version / 'paragraphes.json').write_text(json.dumps(sortie, separators=(',', ':')), encoding='utf-8')
    print(version, blocs, 'paragraphes pour', total, 'versets ; hors texte :', len(ecarts), ecarts[:5])


if __name__ == '__main__':
    depot = pathlib.Path(sys.argv[1])
    ecrire('lsg', segond(depot))
    ecrire('darby', darby(depot))
