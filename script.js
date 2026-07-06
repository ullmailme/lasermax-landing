/* ============================================================
   ЛАЗЕРМАКС — интерактив лендинга
   ============================================================ */
(function () {
  'use strict';

  /* ---- Navbar: фон при скролле ---- */
  var nav = document.getElementById('nav');
  function onScroll() {
    if (window.scrollY > 20) nav.classList.add('scrolled');
    else nav.classList.remove('scrolled');
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* ---- Мобильное меню ---- */
  var menu = document.getElementById('mobileMenu');
  var toggle = document.getElementById('navToggle');
  var close = document.getElementById('mmClose');
  function openMenu() { menu.classList.add('open'); document.body.style.overflow = 'hidden'; }
  function closeMenu() { menu.classList.remove('open'); document.body.style.overflow = ''; }
  if (toggle) toggle.addEventListener('click', openMenu);
  if (close) close.addEventListener('click', closeMenu);
  menu.querySelectorAll('a').forEach(function (a) { a.addEventListener('click', closeMenu); });

  /* ---- Табы результатов ---- */
  var tabBtns = document.querySelectorAll('.tab-btn');
  var panels = document.querySelectorAll('.tab-panel');
  tabBtns.forEach(function (btn) {
    btn.addEventListener('click', function () {
      var i = +btn.getAttribute('data-tab');
      tabBtns.forEach(function (b) { b.classList.remove('active'); });
      panels.forEach(function (p) { p.classList.remove('active'); });
      btn.classList.add('active');
      if (panels[i]) panels[i].classList.add('active');
    });
  });

  /* ---- Слайдер До / После ---- */
  var slider = document.getElementById('baSlider');
  if (slider) {
    var after = document.getElementById('baAfter');
    var handle = document.getElementById('baHandle');
    var dragging = false;

    function setPos(clientX) {
      var rect = slider.getBoundingClientRect();
      var pct = ((clientX - rect.left) / rect.width) * 100;
      pct = Math.max(0, Math.min(100, pct));
      after.style.clipPath = 'inset(0 0 0 ' + pct + '%)';
      handle.style.left = pct + '%';
    }
    function start(e) { dragging = true; setPos(getX(e)); }
    function move(e) { if (dragging) { setPos(getX(e)); if (e.cancelable) e.preventDefault(); } }
    function end() { dragging = false; }
    function getX(e) { return e.touches ? e.touches[0].clientX : e.clientX; }

    slider.addEventListener('mousedown', start);
    window.addEventListener('mousemove', move);
    window.addEventListener('mouseup', end);
    slider.addEventListener('touchstart', start, { passive: true });
    window.addEventListener('touchmove', move, { passive: false });
    window.addEventListener('touchend', end);
    // плавный заход на hover/move без зажатия
    slider.addEventListener('mousemove', function (e) { if (!('ontouchstart' in window)) setPos(getX(e)); });
  }

  /* ---- Карусель вертикальных видео ---- */
  var vcTrack = document.getElementById('vcTrack');
  if (vcTrack) {
    var vcPrev = document.getElementById('vcPrev');
    var vcNext = document.getElementById('vcNext');
    var vcItems = vcTrack.querySelectorAll('.vc-item');
    var vcVideos = vcTrack.querySelectorAll('video');

    // прокрутка стрелками на ширину одной карточки
    function vcStep() {
      var item = vcTrack.querySelector('.vc-item');
      return item ? item.offsetWidth + 18 : 300;
    }
    function vcUpdateArrows() {
      var max = vcTrack.scrollWidth - vcTrack.clientWidth - 1;
      vcPrev.toggleAttribute('disabled', vcTrack.scrollLeft <= 0);
      vcNext.toggleAttribute('disabled', vcTrack.scrollLeft >= max);
    }
    vcPrev.addEventListener('click', function () { vcTrack.scrollBy({ left: -vcStep(), behavior: 'smooth' }); });
    vcNext.addEventListener('click', function () { vcTrack.scrollBy({ left: vcStep(), behavior: 'smooth' }); });
    vcTrack.addEventListener('scroll', vcUpdateArrows, { passive: true });
    window.addEventListener('resize', vcUpdateArrows);
    vcUpdateArrows();

    // воспроизведение: играет только одно видео за раз
    vcItems.forEach(function (item) {
      var video = item.querySelector('video');
      var btn = item.querySelector('.vc-play');
      btn.addEventListener('click', function () {
        vcVideos.forEach(function (v) { if (v !== video) v.pause(); });
        video.play();
      });
      video.addEventListener('play', function () {
        vcVideos.forEach(function (v) { if (v !== video) v.pause(); });
        item.classList.add('playing');
        video.setAttribute('controls', '');
      });
      video.addEventListener('pause', function () { item.classList.remove('playing'); });
      video.addEventListener('ended', function () {
        item.classList.remove('playing');
        video.removeAttribute('controls');
      });
    });
  }

  /* ---- Форма заявки: отправка в WhatsApp ---- */
  var leadForm = document.getElementById('leadForm');
  if (leadForm) {
    leadForm.addEventListener('submit', function (e) {
      e.preventDefault();
      var service = leadForm.querySelector('input[name="service"]:checked');
      var name = leadForm.querySelector('input[name="name"]').value.trim();
      var phone = leadForm.querySelector('input[name="phone"]').value.trim();
      var car = leadForm.querySelector('input[name="car"]').value.trim();

      var text = 'Здравствуйте! Хочу записаться: ' + (service ? service.value : 'осмотр автомобиля') + '.\n'
        + 'Имя: ' + name + '\n'
        + 'Телефон: ' + phone
        + (car ? '\nАвтомобиль: ' + car : '');

      window.open('https://wa.me/79218885553?text=' + encodeURIComponent(text), '_blank', 'noopener');
    });
  }

  /* ---- Кнопка «Записаться на экскурсию» предвыбирает услугу в форме ---- */
  var tourRadio = document.getElementById('svcTour');
  if (tourRadio) {
    document.querySelectorAll('a[data-service="tour"]').forEach(function (a) {
      a.addEventListener('click', function () { tourRadio.checked = true; });
    });
  }

  /* ---- Появление секций при скролле ---- */
  if ('IntersectionObserver' in window && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) {
          en.target.style.opacity = '1';
          en.target.style.transform = 'none';
          io.unobserve(en.target);
        }
      });
    }, { threshold: 0.12 });

    document.querySelectorAll('.service-card, .step, .ba-grid > *, .section-head, .review-card, .promo-grid > *, .faq-item, .ci-item').forEach(function (el, i) {
      el.style.opacity = '0';
      el.style.transform = 'translateY(22px)';
      el.style.transition = 'opacity .6s cubic-bezier(.22,1,.36,1) ' + (i % 4) * 0.06 + 's, transform .6s cubic-bezier(.22,1,.36,1) ' + (i % 4) * 0.06 + 's';
      io.observe(el);
    });
  }
})();
