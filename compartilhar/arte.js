/* Arte de compartilhar do devocional (Stories 1080x1920 e feed 1080x1350).
   Mesmo desenho do modelo aprovado: Montserrat leve, letras próximas, marrom, palavra-chave em itálico.
   Funciona no navegador (window.ArteDevocional) e no Node (para gerar prévias). */
(function (raiz) {
  'use strict';
  var INK = '#563a2a', SOFT = '#6e5240', ACC = '#8a6842', QRC = '#5c402f';
  var W = 1080, X0 = 104, TW = W - 2 * X0;
  var FONTES = { normal: 'Montserrat', italico: 'Montserrat' };   // no Node as prévias registram o itálico com outro nome
  // topo da paisagem e início da faixa verde de cada fundo (na escala 1080x1920)
  var FUNDO = {
    espiritualidade: [1252, 1760], familia: [959, 1720], amor: [1017, 1720], saude: [934, 1720],
    emocional: [889, 1720], financeiro: [1142, 1720], carreira: [1109, 1720], intelectual: [1103, 1720],
    vida_social: [900, 1720], social_contrib: [1015, 1720], diversao: [1046, 1720], felicidade: [1168, 1720]
  };

  function fonte(c, tam, peso, ital) { c.font = (ital ? 'italic ' : '') + (peso || 300) + ' ' + Math.round(tam) + 'px ' + (ital ? FONTES.italico : FONTES.normal); }
  function larg(c, t, tr) { return c.measureText(t).width + tr * Math.max(0, t.length - 1); }
  // letra a letra, mantendo o kerning da fonte (largura do prefixo) e aproximando as letras
  function escrever(c, x, y, t, tr) {
    if (!tr) { c.fillText(t, x, y); return; }
    for (var i = 0; i < t.length; i++) if (t[i] !== ' ') c.fillText(t[i], x + c.measureText(t.slice(0, i)).width + tr * i, y);
  }
  // palavras = [[{t, peso, ital}], ...]  (uma palavra pode ter pedaços, para a pontuação colar no itálico)
  function quebrar(c, palavras, tam, largura, tr) {
    var linhas = [], cur = [], cw = 0;
    palavras.forEach(function (w) {
      var ww = 0; w.forEach(function (p) { fonte(c, tam, p.peso, p.ital); ww += larg(c, p.t, tr) + tr; }); ww -= tr;
      fonte(c, tam, w[0].peso, w[0].ital); var sp = cur.length ? c.measureText(' ').width + tr : 0;
      if (cur.length && cw + sp + ww > largura) { linhas.push(cur); cur = [w]; cw = ww; }
      else { cur.push(w); cw += sp + ww; }
    });
    if (cur.length) linhas.push(cur);
    return linhas;
  }
  function desenharLinhas(c, x, y, linhas, tam, lh, cor, tr) {
    c.fillStyle = cor;
    linhas.forEach(function (ln, i) {
      var cx = x;
      ln.forEach(function (w, j) {
        if (j) { fonte(c, tam, w[0].peso, w[0].ital); cx += c.measureText(' ').width + tr; }
        w.forEach(function (p) { fonte(c, tam, p.peso, p.ital); escrever(c, cx, y + i * lh, p.t, tr); cx += larg(c, p.t, tr) + tr; });
      });
    });
  }
  function palavrasCom(texto, destaque, peso) {
    var partes = [[texto, false]];
    if (destaque && texto.indexOf(destaque) >= 0) {
      var i = texto.indexOf(destaque);
      partes = [[texto.slice(0, i), false], [destaque, true], [texto.slice(i + destaque.length), false]];
    }
    var out = [], ant = '';
    partes.forEach(function (pt) {
      var seg = pt[0];
      if (!seg) return;
      var colar = out.length && !/^\s/.test(seg) && ant && !/\s$/.test(ant);
      ant = seg;
      if (colar) { var m = seg.match(/^(\S+)\s*([\s\S]*)$/); out[out.length - 1].push({ t: m[1], peso: peso, ital: pt[1] }); seg = m[2]; }
      seg.split(/\s+/).filter(Boolean).forEach(function (w) { out.push([{ t: w, peso: peso, ital: pt[1] }]); });
    });
    return out;
  }
  function simples(texto, peso, ital) { return texto.split(/\s+/).filter(Boolean).map(function (w) { return [{ t: w, peso: peso, ital: ital }]; }); }

  function folha(c, x, y, s, cor) {
    c.save(); c.translate(x + s / 2, y + s / 2); c.rotate(38 * Math.PI / 180);
    c.strokeStyle = cor; c.lineWidth = s * 0.075;
    c.beginPath(); c.ellipse(0, -s * 0.06, s * 0.18, s * 0.4, 0, 0, Math.PI * 2); c.stroke();
    c.beginPath(); c.moveTo(0, -s * 0.3); c.lineTo(0, s * 0.5); c.stroke();
    c.restore();
  }
  function insta(c, x, y, s, cor) {
    c.strokeStyle = cor; c.fillStyle = cor; c.lineWidth = Math.max(2, s * 0.09);
    arred(c, x, y, s, s, s * 0.3); c.stroke();
    c.beginPath(); c.arc(x + s / 2, y + s / 2, s * 0.22, 0, Math.PI * 2); c.stroke();
    c.beginPath(); c.arc(x + s * 0.765, y + s * 0.225, s * 0.055, 0, Math.PI * 2); c.fill();
  }
  function arred(c, x, y, w, h, r) { c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); }
  function qr(c, matriz, x, y, cel) {
    var n = matriz.length; c.fillStyle = QRC;
    for (var r = 0; r < n; r++) for (var k = 0; k < n; k++) if (matriz[r][k]) c.fillRect(x + (k + 1) * cel, y + (r + 1) * cel, cel, cel);
    return (n + 2) * cel;
  }

  // Desenha (c != null) ou só mede (c de medição) o bloco de texto. Devolve a altura.
  function bloco(c, d, s, matrizQR, desenhar, y) {
    var y0 = y, TR = -1.2 * s;
    var ph = 92 * s;
    fonte(c, 34 * s, 400);
    var bb = 34 * s * 0.36;                       // meio da altura das minúsculas
    if (desenhar) {
      c.strokeStyle = INK; c.lineWidth = Math.max(2, 2.2 * s); arred(c, X0, y, TW, ph, ph / 2); c.stroke();
      folha(c, X0 + 30 * s, y + ph / 2 - 21 * s, 42 * s, INK);
      c.fillStyle = INK; c.textBaseline = 'alphabetic';
      escrever(c, X0 + 88 * s, y + ph / 2 + bb, 'Dia ' + d.dia + ' vivendo para o propósito', TR * 0.6);
      fonte(c, 34 * s, 400, true);
      var t2 = 'E você?';
      escrever(c, X0 + TW - 42 * s - larg(c, t2, TR * 0.6), y + ph / 2 + bb, t2, TR * 0.6);
    }
    y += ph + 66 * s;
    fonte(c, 23 * s, 600);
    if (desenhar) { c.fillStyle = ACC; escrever(c, X0, y + 23 * s * 0.75, 'RESUMO DO DIA  ·  ' + d.areaNome.toUpperCase(), 3.6 * s); }
    y += 23 * s + 30 * s;
    var tam = 56 * s, lh = tam * 1.3;
    var linhas = quebrar(c, palavrasCom(d.frase || d.titulo || '', d.destaque, 300), tam, TW, TR * 1.4);
    if (desenhar) desenharLinhas(c, X0, y + tam * 0.78, linhas, tam, lh, INK, TR * 1.4);
    y += lh * linhas.length + 30 * s;
    if (d.exercicio) {
      tam = 29 * s; lh = tam * 1.45;
      linhas = quebrar(c, [[{ t: 'Exercício:', peso: 500 }]].concat(simples(d.exercicio, 300)), tam, TW, TR * 0.6);
      if (desenhar) desenharLinhas(c, X0, y + tam * 0.78, linhas, tam, lh, SOFT, TR * 0.6);
      y += lh * linhas.length + 44 * s;
    } else y += 14 * s;
    if (d.versiculo) {
      if (desenhar) { c.strokeStyle = ACC; c.lineWidth = Math.max(2, 2 * s); c.beginPath(); c.moveTo(X0, y); c.lineTo(X0 + 60 * s, y); c.stroke(); }
      y += 32 * s;
      tam = 32 * s; lh = tam * 1.42;
      linhas = quebrar(c, simples('“' + d.versiculo + '”', 300, true), tam, TW, TR * 0.7);
      if (desenhar) desenharLinhas(c, X0, y + tam * 0.78, linhas, tam, lh, INK, TR * 0.7);
      y += lh * linhas.length + 12 * s;
      fonte(c, 21 * s, 600);
      if (desenhar && d.referencia) { c.fillStyle = ACC; escrever(c, X0, y + 21 * s * 0.75, d.referencia.toUpperCase(), 3 * s); }
      y += 21 * s + 50 * s;
    }
    var qh = matrizQR ? (matrizQR.length + 2) * 4 : 0;
    if (desenhar) {
      var ty = matrizQR ? y + (qh - 72 * s) / 2 : y;
      fonte(c, 24 * s, 500); c.fillStyle = INK; escrever(c, X0, ty + 24 * s * 0.78, 'Devocional Vida para o Propósito', TR * 0.5);
      insta(c, X0 + 2 * s, ty + 42 * s, 25 * s, SOFT);
      fonte(c, 25 * s, 300); c.fillStyle = SOFT; escrever(c, X0 + 37 * s, ty + 40 * s + 25 * s * 0.8, 'terradoproposito', TR * 0.5);
      if (matrizQR) qr(c, matrizQR, W - X0 - qh + 4, y, 4);
    }
    y += Math.max(qh, 72 * s);
    return y - y0;
  }

  function veu(c, H, yFim) {
    yFim = Math.round(yFim);
    var g = c.createLinearGradient(0, yFim, 0, yFim + 240), creme = 'rgba(251,236,212,';
    [0, .2, .4, .6, .8, 1].forEach(function (t) { var a = 0.85 * (1 - (3 * t * t - 2 * t * t * t)); g.addColorStop(t, creme + a.toFixed(3) + ')'); });
    c.fillStyle = creme + '0.85)'; c.fillRect(0, 0, W, yFim);
    c.fillStyle = g; c.fillRect(0, yFim, W, 240);
  }

  /* opcoes: { formato: 'stories'|'feed', fundo: imagem 1080x1920 (ou do tamanho do fundo original),
               d: { area, areaNome, dia, frase, destaque, exercicio, versiculo, referencia },
               qr: matriz de módulos (array de arrays de booleanos) ou null } */
  function desenhar(canvas, op) {
    var stories = op.formato !== 'feed', H = stories ? 1920 : 1350;
    canvas.width = W; canvas.height = H;
    var c = canvas.getContext('2d'), f = FUNDO[op.d.area] || [1000, 1720];
    var y0 = stories ? 0 : f[1] - H, topo = stories ? 190 : 74, s = stories ? 1 : 0.88, st = f[0] - y0;
    while (topo + bloco(c, op.d, s, op.qr, false, 0) > st + 230 && s > 0.7) s -= 0.02;
    var T = bloco(c, op.d, s, op.qr, false, 0);
    var img = op.fundo, k = img.width / W;            // o fundo é desenhado na escala 1080x1920 e recortado
    c.drawImage(img, 0, y0 * k, img.width, H * k, 0, 0, W, H);
    if (topo + T + 26 > st - 60) veu(c, H, topo + T + 26);
    bloco(c, op.d, s, op.qr, true, topo);
    return s;
  }

  var api = { desenhar: desenhar, FUNDO: FUNDO, FONTES: FONTES };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else raiz.ArteDevocional = api;
})(this);
