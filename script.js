(() => {
  'use strict';

  var doc = document;
  var root = doc.documentElement;
  root.classList.add('js');

  /* меню */
  var burger = doc.querySelector('.burger');
  var nav = doc.getElementById('site-nav');

  function setMenu(open) {
    if (!burger || !nav) return;
    nav.classList.toggle('is-open', open);
    burger.setAttribute('aria-expanded', open ? 'true' : 'false');
    burger.setAttribute('aria-label', open ? 'Закрыть меню' : 'Открыть меню');
  }

  if (burger && nav) {
    burger.addEventListener('click', function () {
      setMenu(burger.getAttribute('aria-expanded') !== 'true');
    });

    nav.addEventListener('click', function (e) {
      if (e.target.closest('a')) setMenu(false);
    });

    doc.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && burger.getAttribute('aria-expanded') === 'true') {
        setMenu(false);
        burger.focus();
      }
    });

    window.matchMedia('(min-width: 1024px)').addEventListener('change', function (e) {
      if (e.matches) setMenu(false);
    });
  }

  /* появление секций */
  var revealTargets = doc.querySelectorAll(
    '.about__photo, .thesis__item, .rep-card, .rep-fact, .menu__group, .services__cta, .spotlight, .faq__head, .faq__item, .contacts__info, .form, .section__sub'
  );
  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  if ('IntersectionObserver' in window && !reduceMotion) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12 });

    revealTargets.forEach(function (el, i) {
      el.classList.add('reveal');
      el.style.transitionDelay = (i % 3) * 70 + 'ms';
      io.observe(el);
    });
  }

  /* галерея */
  var stageImg = doc.getElementById('spotlight-img');
  var stageCaption = doc.getElementById('spotlight-caption');
  var thumbs = doc.querySelectorAll('.thumb');
  var swapTimer = null;

  function showPhoto(btn) {
    if (!stageImg || btn.classList.contains('is-active')) return;

    thumbs.forEach(function (t) {
      var active = t === btn;
      t.classList.toggle('is-active', active);
      t.setAttribute('aria-pressed', active ? 'true' : 'false');
    });

    var src = btn.getAttribute('data-src');
    var alt = btn.getAttribute('data-alt');
    var caption = btn.getAttribute('data-caption');

    stageImg.classList.add('is-swapping');
    window.clearTimeout(swapTimer);

    var preload = new Image();
    var applied = false;

    function apply() {
      if (applied) return;
      applied = true;
      stageImg.src = src;
      stageImg.alt = alt;
      if (stageCaption) stageCaption.textContent = caption;
      window.requestAnimationFrame(function () {
        stageImg.classList.remove('is-swapping');
      });
    }

    preload.onload = function () {
      swapTimer = window.setTimeout(apply, 120);
    };
    preload.onerror = apply;
    preload.src = src;
  }

  thumbs.forEach(function (btn) {
    btn.addEventListener('click', function () {
      showPhoto(btn);
    });
  });

  /* форма */
  var form = doc.getElementById('lead-form');
  var status = doc.getElementById('form-status');

  function setError(id, message) {
    var input = doc.getElementById(id);
    var holder = form.querySelector('[data-error-for="' + id + '"]');
    if (!input || !holder) return;
    holder.textContent = message;
    input.parentElement.classList.toggle('has-error', Boolean(message));
    input.setAttribute('aria-invalid', message ? 'true' : 'false');
  }

  if (form) {
    form.addEventListener('submit', function (e) {
      e.preventDefault();

      var name = doc.getElementById('f-name').value.trim();
      var phone = doc.getElementById('f-phone').value.trim();
      var car = doc.getElementById('f-car').value.trim();
      var msg = doc.getElementById('f-msg').value.trim();
      var digits = phone.replace(/\D/g, '');
      var valid = true;

      setError('f-name', name ? '' : 'Укажите, как к вам обращаться');
      if (!name) valid = false;

      if (digits.length < 10) {
        setError('f-phone', 'Введите телефон, чтобы мы могли перезвонить');
        valid = false;
      } else {
        setError('f-phone', '');
      }

      if (!valid) {
        if (status) status.textContent = '';
        var firstBad = form.querySelector('.has-error input');
        if (firstBad) firstBad.focus();
        return;
      }

      var lines = [
        'Имя: ' + name,
        'Телефон: ' + phone,
        'Автомобиль: ' + (car || 'не указан'),
        'Задача: ' + (msg || 'не указана')
      ];

      var href = 'mailto:procuzov@yandex.ru'
        + '?subject=' + encodeURIComponent('Заявка на расчёт стоимости с сайта ПроКузов')
        + '&body=' + encodeURIComponent(lines.join('\n'));

      if (status) {
        status.textContent = 'Открываем почтовую программу с готовым письмом. Если она не открылась, позвоните: 8 (351) 223-88-48.';
      }

      window.location.href = href;
    });

    form.addEventListener('input', function (e) {
      if (e.target && e.target.id && e.target.parentElement.classList.contains('has-error')) {
        setError(e.target.id, '');
      }
    });
  }
})();
