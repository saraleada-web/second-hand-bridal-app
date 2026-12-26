"""Baut das Modell der Fotosuche neu (nur nötig, wenn Modell oder Wörter geändert werden).

Braucht: pip install numpy pillow safetensors "tokenizers<1"
Modell (MIT-Lizenz): https://huggingface.co/wkcn/TinyCLIP-ViT-40M-32-Text-19M-LAION400M
Aufruf: python3 werkzeuge/fotosuche_modell.py ORDNER_MIT_MODELL BEISPIELFOTOS.json
BEISPIELFOTOS.json: {"Brautkleid": ["foto.jpg", ...], "Brautschuhe": [...], ...}, nur um Mittelwerte zu berechnen.
Ergebnis: assets/fotosuche/modell-*.bin und src/fotosuche/texte.json.
Danach MODELL_VERSION in src/fotosuche/merkmale.ts erhöhen.
"""
import base64, json, os, struct, sys
import numpy as np
from fotosuche_clip import Clip, pad

HIER = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
TEILE = 5

KATEGORIEN = {
    'Brautkleid': ['a photo of a wedding dress', 'a photo of a bride in a wedding dress', 'a white dress on a hanger'],
    'Brautschuhe': ['a photo of bridal shoes', 'a photo of high heels', 'a photo of sandals'],
    'Schleier': ['a photo of a bridal veil', 'a close-up of a lace wedding veil'],
    'Schmuck': ['a photo of a necklace', 'a photo of earrings', 'a photo of a bracelet'],
    'Accessoires': ['a photo of a tiara', 'a photo of a hair comb with pearls', 'a photo of a clutch bag', 'a photo of a bridal bolero jacket'],
}
# Daran werden zwei Fotos derselben Kategorie zusätzlich verglichen
WOERTER = {
    'Brautkleid': ['an A-line wedding dress', 'a princess ball gown wedding dress with a big puffy tulle skirt', 'a tight mermaid wedding dress',
        'a straight sheath column wedding dress', 'a loose bohemian boho wedding dress', 'a short knee-length wedding dress', 'a vintage wedding dress',
        'a wedding dress with lace', 'a plain smooth satin wedding dress', 'a tulle wedding dress', 'a sparkling glitter wedding dress',
        'a wedding dress with long sleeves', 'a strapless wedding dress', 'a wedding dress with a v-neck', 'a wedding dress with a long train',
        'a backless wedding dress', 'a champagne colored wedding dress', 'a bright white wedding dress', 'a wedding dress with puffy sleeves',
        'an off-the-shoulder wedding dress'],
    'Brautschuhe': ['white shoes', 'silver glitter shoes', 'champagne colored satin shoes', 'gold shoes', 'colorful shoes', 'stiletto high heels',
        'block heel shoes', 'flat ballerina shoes', 'open toe sandals', 'pointed toe pumps', 'sneakers', 'ankle boots', 'lace shoes',
        'shoes with pearls and crystals', 'shoes with a bow', 'platform shoes', 'shoes with an ankle strap'],
    'Schleier': ['a long cathedral veil', 'a short veil', 'a veil with a lace edge', 'a plain tulle veil', 'a birdcage veil', 'a veil with pearls',
        'an ivory veil', 'a white veil', 'a mantilla veil', 'a veil with flowers'],
    'Schmuck': ['a necklace', 'earrings', 'a bracelet', 'a brooch', 'gold jewelry', 'silver jewelry', 'rose gold jewelry', 'pearl jewelry',
        'diamond crystal jewelry', 'colorful gemstone jewelry', 'minimalist jewelry', 'large statement jewelry', 'vintage jewelry', 'floral jewelry'],
    'Accessoires': ['a tiara', 'a hair comb', 'a headband', 'hair pins', 'a flower hair accessory', 'a clutch bag', 'a bridal jacket', 'lingerie',
        'gloves', 'a belt', 'gold', 'silver', 'pearls', 'crystals', 'lace', 'satin'],
}

def modell_schreiben(c):
    w, v = c.w, c.c['vision_config']
    D, P = v['hidden_size'], v['patch_size']
    teile, daten = [], b''
    def dazu(name, a, art):
        nonlocal daten
        daten += b'\0' * (-len(daten) % 4)
        teile.append({'n': name, 't': art, 'o': len(daten), 'l': int(a.size)})
        daten += a.astype(np.int8 if art == 'i8' else '<f4').tobytes()
    def linear(name, W, b=None):
        s = np.abs(W).max(1) / 127
        dazu(name + '.w', np.round(W / s[:, None]), 'i8')
        dazu(name + '.s', s, 'f4')
        if b is not None: dazu(name + '.b', b, 'f4')
    def norm(name, q):
        dazu(name + '.g', w[q + '.weight'], 'f4'); dazu(name + '.b', w[q + '.bias'], 'f4')
    e = 'vision_model.embeddings.'
    linear('kachel', w[e + 'patch_embedding.weight'].reshape(D, -1))
    dazu('klasse', w[e + 'class_embedding'], 'f4'); dazu('pos', w[e + 'position_embedding.weight'], 'f4')
    norm('vor', 'vision_model.pre_layrnorm'); norm('nach', 'vision_model.post_layernorm')
    linear('ende', w['visual_projection.weight'])
    for l in range(v['num_hidden_layers']):
        p = f'vision_model.encoder.layers.{l}.'
        norm(f'{l}.n1', p + 'layer_norm1'); norm(f'{l}.n2', p + 'layer_norm2')
        for kurz, lang in dict(q='self_attn.q_proj', k='self_attn.k_proj', v='self_attn.v_proj', o='self_attn.out_proj', f1='mlp.fc1', f2='mlp.fc2').items():
            linear(f'{l}.{kurz}', w[p + lang + '.weight'], w[p + lang + '.bias'])
    k = dict(seite=224, kachel=P, breite=D, schichten=v['num_hidden_layers'], koepfe=v['num_attention_heads'], innen=v['intermediate_size'], aus=v['projection_dim'] if 'projection_dim' in v else 512)
    kopf = json.dumps({'k': k, 'teile': teile}).encode()
    kopf += b' ' * (-len(kopf) % 4)
    alles = struct.pack('<I', len(kopf)) + kopf + daten
    stueck = -(-len(alles) // TEILE)
    for i in range(TEILE):
        open(f'{HIER}/assets/fotosuche/modell-{i + 1}.bin', 'wb').write(alles[i * stueck:(i + 1) * stueck])
    print('Modell', round(len(alles) / 1e6, 1), 'MB')

def kurz(a):  # wie fotoZuMerkmalen in rechnerCode.ts
    return base64.b64encode((np.clip(np.round(a * 400), -127, 127) + 128).astype(np.uint8).tobytes()).decode()

if __name__ == '__main__':
    c = Clip(sys.argv[1]); fotos = json.load(open(sys.argv[2]))
    modell_schreiben(c)
    aus = {'kategorien': [{'name': n, 'm': [kurz(t) for t in c.text(p)]} for n, p in KATEGORIEN.items()], 'gruppen': {}}
    for n, p in WOERTER.items():
        E = np.concatenate([c.image(np.stack([pad(f) for f in fotos[n][i:i + 16]])) for i in range(0, len(fotos[n]), 16)])
        T = c.text(['a photo of ' + x for x in p]); W = E @ T.T
        aus['gruppen'][n] = {'mitte': kurz(E.mean(0)), 'woerter': [{'m': kurz(t), 'schnitt': round(float(a), 4), 'streuung': round(float(b), 4)} for t, a, b in zip(T, W.mean(0), W.std(0))]}
    json.dump(aus, open(f'{HIER}/src/fotosuche/texte.json', 'w'))
