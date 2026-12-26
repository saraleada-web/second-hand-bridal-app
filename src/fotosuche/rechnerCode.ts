// Dieser Code läuft NICHT in React Native, sondern in einer unsichtbaren Mini-Webseite (BildRechner.tsx).
// Dort rechnet JavaScript viel schneller. Darum steht er hier als Text. Alles passiert auf dem Handy,
// es wird nichts ins Internet geschickt.
// Modell: TinyCLIP (Microsoft, MIT-Lizenz), auf 8 Bit verkleinert, liegt in assets/fotosuche (gebaut mit werkzeuge/fotosuche_modell.py).
export const RECHNER_CODE = String.raw`
// Kleines neuronales Netz (Vision Transformer, Bildteil von TinyCLIP) in reinem JavaScript.
// Eingabe: ein Foto. Ausgabe: 512 Zahlen, die beschreiben, wie das Foto aussieht. Ähnliche Fotos → ähnliche Zahlen.
function modellLesen(puffer) {
  var kopfLaenge = new DataView(puffer).getUint32(0, true);
  var kopf = JSON.parse(new TextDecoder().decode(new Uint8Array(puffer, 4, kopfLaenge)));
  var start = 4 + kopfLaenge, t = {};
  kopf.teile.forEach(function (e) {
    t[e.n] = e.t === 'i8' ? new Int8Array(puffer, start + e.o, e.l) : new Float32Array(puffer, start + e.o, e.l);
  });
  return { k: kopf.k, t: t };
}
// y = x · W + b. W ist auf 8 Bit gerundet, je Ausgabe mit einem Faktor s. Vier Zeilen auf einmal (schneller).
function linear(x, zeilen, ein, aus, m, name) {
  var W = m.t[name + '.w'], s = m.t[name + '.s'], b = m.t[name + '.b'], y = new Float32Array(zeilen * aus);
  for (var o = 0; o < aus; o++) {
    var w = o * ein, so = s[o], bo = b ? b[o] : 0, z = 0;
    for (; z + 3 < zeilen; z += 4) {
      var p0 = z * ein, p1 = p0 + ein, p2 = p1 + ein, p3 = p2 + ein, a0 = 0, a1 = 0, a2 = 0, a3 = 0;
      for (var i = 0; i < ein; i++) {
        var g = W[w + i];
        a0 += x[p0 + i] * g; a1 += x[p1 + i] * g; a2 += x[p2 + i] * g; a3 += x[p3 + i] * g;
      }
      y[z * aus + o] = a0 * so + bo; y[(z + 1) * aus + o] = a1 * so + bo;
      y[(z + 2) * aus + o] = a2 * so + bo; y[(z + 3) * aus + o] = a3 * so + bo;
    }
    for (; z < zeilen; z++) {
      var p = z * ein, a = 0;
      for (var j = 0; j < ein; j++) a += x[p + j] * W[w + j];
      y[z * aus + o] = a * so + bo;
    }
  }
  return y;
}
function norm(x, zeilen, d, m, name) {
  var g = m.t[name + '.g'], b = m.t[name + '.b'], y = new Float32Array(x.length);
  for (var z = 0; z < zeilen; z++) {
    var p = z * d, mittel = 0, v = 0, i;
    for (i = 0; i < d; i++) mittel += x[p + i];
    mittel /= d;
    for (i = 0; i < d; i++) { var q = x[p + i] - mittel; v += q * q; }
    var f = 1 / Math.sqrt(v / d + 1e-5);
    for (i = 0; i < d; i++) y[p + i] = (x[p + i] - mittel) * f * g[i] + b[i];
  }
  return y;
}
// GELU über eine Tabelle (genau genug und viel schneller)
var GELU = (function () {
  var t = new Float32Array(16001);
  for (var i = 0; i <= 16000; i++) {
    var x = (i - 8000) / 1000, u = Math.abs(x) / Math.SQRT2, k = 1 / (1 + 0.3275911 * u);
    var erf = 1 - (((((1.061405429 * k - 1.453152027) * k) + 1.421413741) * k - 0.284496736) * k + 0.254829592) * k * Math.exp(-u * u);
    t[i] = x * 0.5 * (1 + (x < 0 ? -erf : erf));
  }
  return t;
})();
function gelu(x) {
  for (var i = 0; i < x.length; i++) { var v = x[i]; x[i] = v >= 8 ? v : v <= -8 ? 0 : GELU[Math.round(v * 1000) + 8000]; }
}
function aufmerksamkeit(q, k, v, n, d, koepfe) {
  var y = new Float32Array(n * d), h = d / koepfe, f = 1 / Math.sqrt(h), r = new Float64Array(n);
  for (var c = 0; c < koepfe; c++) for (var a = 0; a < n; a++) {
    var pa = a * d + c * h, max = -Infinity, b, i;
    for (b = 0; b < n; b++) {
      var pb = b * d + c * h, s = 0;
      for (i = 0; i < h; i++) s += q[pa + i] * k[pb + i];
      s *= f; r[b] = s; if (s > max) max = s;
    }
    var summe = 0;
    for (b = 0; b < n; b++) summe += (r[b] = Math.exp(r[b] - max));
    for (b = 0; b < n; b++) {
      var g = r[b] / summe, pv = b * d + c * h;
      for (i = 0; i < h; i++) y[pa + i] += g * v[pv + i];
    }
  }
  return y;
}
// pixel: RGBA, seite × seite
function fotoBeschreiben(m, pixel) {
  var S = m.k.seite, P = m.k.kachel, D = m.k.breite, R = S / P, N = R * R + 1, x, i;
  var M = [122.7709, 116.7460, 104.0937], A = [68.5005, 66.6322, 70.3232]; // Mittelwerte und Streuung von CLIP
  var kacheln = new Float32Array(R * R * 3 * P * P);
  for (var ky = 0; ky < R; ky++) for (var kx = 0; kx < R; kx++) for (var c = 0; c < 3; c++)
    for (var py = 0; py < P; py++) for (var px = 0; px < P; px++)
      kacheln[(ky * R + kx) * 3 * P * P + c * P * P + py * P + px] = (pixel[((ky * P + py) * S + kx * P + px) * 4 + c] - M[c]) / A[c];
  var e = linear(kacheln, R * R, 3 * P * P, D, m, 'kachel');
  x = new Float32Array(N * D);
  x.set(m.t['klasse'], 0); x.set(e, D);
  var pos = m.t['pos'];
  for (i = 0; i < x.length; i++) x[i] += pos[i];
  x = norm(x, N, D, m, 'vor');
  for (var l = 0; l < m.k.schichten; l++) {
    var n1 = norm(x, N, D, m, l + '.n1');
    var y = linear(aufmerksamkeit(linear(n1, N, D, D, m, l + '.q'), linear(n1, N, D, D, m, l + '.k'), linear(n1, N, D, D, m, l + '.v'), N, D, m.k.koepfe), N, D, D, m, l + '.o');
    for (i = 0; i < x.length; i++) x[i] += y[i];
    var f1 = linear(norm(x, N, D, m, l + '.n2'), N, D, m.k.innen, m, l + '.f1');
    gelu(f1);
    y = linear(f1, N, m.k.innen, D, m, l + '.f2');
    for (i = 0; i < x.length; i++) x[i] += y[i];
  }
  var aus = linear(norm(x.subarray(0, D), 1, D, m, 'nach'), 1, D, m.k.aus, m, 'ende'), laenge = 0;
  for (i = 0; i < aus.length; i++) laenge += aus[i] * aus[i];
  laenge = Math.sqrt(laenge);
  for (i = 0; i < aus.length; i++) aus[i] /= laenge;
  return aus;
}

// ---- Schnittstelle zur App ----
var modell = null, stuecke = [];
function modellStueck(base64) {
  var roh = atob(base64), a = new Uint8Array(roh.length);
  for (var i = 0; i < roh.length; i++) a[i] = roh.charCodeAt(i);
  stuecke.push(a);
}
function modellFertig() {
  var l = 0, p = 0;
  stuecke.forEach(function (s) { l += s.length; });
  var alles = new Uint8Array(l);
  stuecke.forEach(function (s) { alles.set(s, p); p += s.length; });
  stuecke = [];
  modell = modellLesen(alles.buffer);
}
function fotoLaden(url) {
  return new Promise(function (ok, fehler) {
    var bild = new Image();
    if (url.indexOf('data:') !== 0) bild.crossOrigin = 'anonymous';
    bild.onload = function () { ok(bild); };
    bild.onerror = function () { fehler(new Error('foto')); };
    bild.src = url;
  });
}
// Foto ganz (nicht abgeschnitten) auf ein weißes Quadrat setzen und beschreiben. Ergebnis: 512 Bytes als Base64.
async function fotoZuMerkmalen(url) {
  var bild = await fotoLaden(url), S = modell.k.seite, c = document.createElement('canvas');
  c.width = c.height = S;
  var x = c.getContext('2d', { willReadFrequently: true }), f = S / Math.max(bild.naturalWidth, bild.naturalHeight);
  var b = bild.naturalWidth * f, h = bild.naturalHeight * f;
  x.fillStyle = '#fff'; x.fillRect(0, 0, S, S);
  x.imageSmoothingQuality = 'high';
  x.drawImage(bild, (S - b) / 2, (S - h) / 2, b, h);
  var aus = fotoBeschreiben(modell, x.getImageData(0, 0, S, S).data), text = '';
  for (var i = 0; i < aus.length; i++) text += String.fromCharCode(Math.max(-127, Math.min(127, Math.round(aus[i] * 400))) + 128);
  return btoa(text);
}
`;
