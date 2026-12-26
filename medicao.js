/* Medição dos anúncios (Pixel da Meta), com consentimento (LGPD).
   O Pixel só carrega para quem tocar em "Aceitar", só no site publicado e só nas telas públicas
   (quem já entrou no devocional não é medido). Sem coleta automática de botões e formulários:
   saem apenas PageView e Lead (cadastro novo na Roda VP). Checkout e compra são medidos pela Cakto. */
(function () {
  'use strict';
  var ID = '41799507772981559', CHAVE = 'dv:mkt';
  var ativo = false, carregado = false, fila = [];
  var fbclid = new URLSearchParams(location.search).get('fbclid');   // lido antes de o app limpar o endereço

  function ler(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function gravar(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
  function ok() { return ler(CHAVE) === 'sim'; }
  // endereço com chave de acesso ou convite nunca vai para a Meta
  function enderecoSeguro() { return !/token|convite|code=|email=/i.test(location.search + location.hash); }

  function carregar() {
    if (carregado || !ativo || !ok() || location.hostname !== 'devocional.terradoproposito.com.br' || !enderecoSeguro()) return;
    carregado = true;
    if (fbclid) {
      gravar('dv:fbclid', fbclid);
      document.cookie = '_fbc=fb.1.' + Date.now() + '.' + encodeURIComponent(fbclid) + '; path=/; max-age=7776000; SameSite=Lax';
    }
    /* eslint-disable */
    !function (f, b, e, v, n, t, s) { if (f.fbq) return; n = f.fbq = function () { n.callMethod ? n.callMethod.apply(n, arguments) : n.queue.push(arguments); };
      if (!f._fbq) f._fbq = n; n.push = n; n.loaded = !0; n.version = '2.0'; n.queue = []; t = b.createElement(e); t.async = !0;
      t.src = v; s = b.getElementsByTagName(e)[0]; s.parentNode.insertBefore(t, s); }(window, document, 'script', 'https://connect.facebook.net/en_US/fbevents.js');
    /* eslint-enable */
    window.fbq.disablePushState = true;
    window.fbq('set', 'autoConfig', false, ID);
    window.fbq('init', ID);
    window.fbq('track', 'PageView');
    fila.splice(0).forEach(function (ev) { window.fbq('track', ev); });
  }

  function aviso() {
    if (ler(CHAVE) !== null || document.getElementById('aviso-cookies')) return;
    var d = document.createElement('div');
    d.id = 'aviso-cookies'; d.setAttribute('role', 'dialog'); d.setAttribute('aria-label', 'Cookies de medição');
    d.innerHTML = '<p>Usamos cookies de medição da Meta para saber quais anúncios funcionam. Você pode recusar sem perder nada.</p>' +
      '<details><summary>Saiba mais</summary><p>Se aceitar, o Pixel da Meta (Facebook e Instagram) registra a sua visita e o seu cadastro, e pode usar isso para mostrar anúncios. ' +
      'As suas respostas, a sua Roda e as suas anotações não são enviadas.</p></details>' +
      '<div class="aviso-cookies-bt"><button type="button" data-v="nao">Recusar</button><button type="button" data-v="sim" class="sim">Aceitar</button></div>';
    var css = document.createElement('style');
    css.textContent = '#aviso-cookies{position:fixed;left:12px;right:12px;bottom:12px;z-index:9999;max-width:520px;margin:0 auto;background:#123D2B;color:#F5E8CF;' +
      'border:1px solid #D9A95F;border-radius:14px;padding:12px 14px;font-size:13.5px;line-height:1.45;box-shadow:0 10px 30px rgba(0,0,0,.4);text-align:left}' +
      '#aviso-cookies p{margin:0 0 8px}#aviso-cookies summary{color:#D9A95F;cursor:pointer;margin-bottom:8px}.aviso-cookies-bt{display:flex;gap:8px;justify-content:flex-end}' +
      '#aviso-cookies button{font:inherit;font-weight:700;border-radius:999px;padding:8px 18px;cursor:pointer;border:1px solid #D9A95F;background:transparent;color:#F5E8CF}' +
      '#aviso-cookies button.sim{background:#D9A95F;color:#351408}';
    d.appendChild(css);
    d.addEventListener('click', function (e) {
      var b = e.target.closest('button[data-v]'); if (!b) return;
      gravar(CHAVE, b.getAttribute('data-v')); gravar(CHAVE + '_em', new Date().toISOString()); d.remove();
      if (ok()) carregar(); else fila.length = 0;
    });
    document.body.appendChild(d);
  }

  window.Medicao = {
    iniciar: function () { ativo = true; if (ok()) carregar(); else aviso(); },
    lead: function () {
      if (carregado) window.fbq('track', 'Lead');
      else if (ativo && ler(CHAVE) === null) fila.push('Lead');
    },
    // leva o clique do anúncio até o checkout, só de quem aceitou
    checkout: function (url) {
      var c = ok() && (fbclid || ler('dv:fbclid'));
      if (!c || !url) return url;
      try { var u = new URL(url, location.href); u.searchParams.set('fbclid', c); return u.toString(); } catch (e) { return url; }
    },
    // "Cookies" no rodapé da capa: rever a escolha
    rever: function () {
      try { localStorage.removeItem(CHAVE); localStorage.removeItem('dv:fbclid'); } catch (e) {}
      if (carregado) window.fbq('consent', 'revoke');
      aviso();
    }
  };
})();
