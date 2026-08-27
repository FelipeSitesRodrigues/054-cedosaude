/* CEDO Saúde · comportamento do site */
(function () {
  'use strict';

  var doc = document.documentElement;
  var reduz = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Marca que o JS está ativo. Sem isso, o conteúdo fica visível por padrão
  // e nada some se o script falhar.
  if (!reduz) doc.classList.add('js');

  /* ---------------------------------------------------------------- ano */
  var ano = document.getElementById('ano');
  if (ano) ano.textContent = new Date().getFullYear();

  /* ------------------------------------------------------------- header */
  var hdr = document.getElementById('hdr');
  var burger = document.getElementById('burger');
  var nav = document.getElementById('nav');

  function aoRolar() {
    if (hdr) hdr.classList.toggle('is-stuck', window.scrollY > 8);
  }
  aoRolar();
  window.addEventListener('scroll', aoRolar, { passive: true });

  function fecharMenu() {
    if (!nav || !burger) return;
    nav.classList.remove('is-open');
    burger.setAttribute('aria-expanded', 'false');
    burger.setAttribute('aria-label', 'Abrir menu');
  }

  if (burger && nav) {
    burger.addEventListener('click', function () {
      var aberto = nav.classList.toggle('is-open');
      burger.setAttribute('aria-expanded', String(aberto));
      burger.setAttribute('aria-label', aberto ? 'Fechar menu' : 'Abrir menu');
    });

    nav.addEventListener('click', function (e) {
      if (e.target.closest('a')) fecharMenu();
    });

    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && nav.classList.contains('is-open')) {
        fecharMenu();
        burger.focus();
      }
    });

    document.addEventListener('click', function (e) {
      if (!nav.classList.contains('is-open')) return;
      if (nav.contains(e.target) || burger.contains(e.target)) return;
      fecharMenu();
    });
  }

  /* ------------------------------------------------- arcos do CTA final */
  // Cada arco tem comprimento próprio, então o traço é medido no elemento.
  var arcos = document.querySelectorAll('.fim__p');
  Array.prototype.forEach.call(arcos, function (p) {
    var len = Math.ceil(p.getTotalLength());
    p.style.setProperty('--len', len);
    p.style.strokeDasharray = len;
    p.style.strokeDashoffset = reduz ? 0 : len;
  });

  /* ------------------------------------------------------------ reveal */
  var alvos = document.querySelectorAll('.js-r');

  if (reduz || !('IntersectionObserver' in window)) {
    Array.prototype.forEach.call(alvos, function (el) { el.classList.add('is-in'); });
    var fimEstatico = document.querySelector('.fim');
    if (fimEstatico) fimEstatico.classList.add('is-in');
  } else {
    var obs = new IntersectionObserver(function (ents) {
      ents.forEach(function (ent) {
        if (!ent.isIntersecting) return;
        ent.target.classList.add('is-in');
        obs.unobserve(ent.target);
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.12 });

    Array.prototype.forEach.call(alvos, function (el) { obs.observe(el); });

    // o desenho dos arcos e a contagem disparam junto com a seção
    var fim = document.querySelector('.fim');
    if (fim) {
      var obsFim = new IntersectionObserver(function (ents) {
        ents.forEach(function (ent) {
          if (!ent.isIntersecting) return;
          fim.classList.add('is-in');
          obsFim.disconnect();
        });
      }, { threshold: 0.25 });
      obsFim.observe(fim);
    }
  }

  /* ---------------------------------------------------------- contagem */
  var contadores = document.querySelectorAll('[data-count]');

  function contar(el) {
    var alvo = parseInt(el.getAttribute('data-count'), 10);
    if (isNaN(alvo)) return;
    if (reduz) { el.textContent = alvo; return; }

    var dur = 1100;
    var ini = null;

    function passo(t) {
      if (ini === null) ini = t;
      var p = Math.min((t - ini) / dur, 1);
      // ease-out exponencial, para desacelerar no fim
      var e = 1 - Math.pow(1 - p, 3);
      el.textContent = Math.round(alvo * e);
      if (p < 1) requestAnimationFrame(passo);
    }
    requestAnimationFrame(passo);
  }

  if (!('IntersectionObserver' in window)) {
    Array.prototype.forEach.call(contadores, function (el) {
      el.textContent = el.getAttribute('data-count');
    });
  } else {
    var obsN = new IntersectionObserver(function (ents) {
      ents.forEach(function (ent) {
        if (!ent.isIntersecting) return;
        contar(ent.target);
        obsN.unobserve(ent.target);
      });
    }, { threshold: 0.6 });
    Array.prototype.forEach.call(contadores, function (el) { obsN.observe(el); });
  }

  /* ------------------------------------------------- item ativo do menu */
  var secoes = [];
  Array.prototype.forEach.call(document.querySelectorAll('.nav a[href^="#"]'), function (a) {
    var alvo = document.querySelector(a.getAttribute('href'));
    if (alvo) secoes.push({ link: a, el: alvo });
  });

  if (secoes.length && 'IntersectionObserver' in window) {
    var obsMenu = new IntersectionObserver(function (ents) {
      ents.forEach(function (ent) {
        var achou = secoes.find(function (s) { return s.el === ent.target; });
        if (!achou) return;
        if (ent.isIntersecting) {
          secoes.forEach(function (s) { s.link.classList.remove('is-on'); });
          achou.link.classList.add('is-on');
        }
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    secoes.forEach(function (s) { obsMenu.observe(s.el); });
  }

  /* ------------------------------------------------- tracking dos zaps */
  // Cada botão de WhatsApp dispara um evento com o serviço no parâmetro.
  document.addEventListener('click', function (e) {
    var a = e.target.closest('[data-wa]');
    if (!a) return;
    var origem = a.getAttribute('data-wa');

    if (typeof window.gtag === 'function') {
      window.gtag('event', 'clique_whatsapp', { origem: origem });
    }
    if (typeof window.fbq === 'function') {
      window.fbq('trackCustom', 'CliqueWhatsApp', { origem: origem });
    }
  });
})();
