/* =========================================================
   HAIR SALON LINO  Landing Page  main.js
   ========================================================= */
(function () {
  'use strict';

  var header = document.getElementById('siteHeader');
  var hamburger = document.getElementById('hamburger');
  var nav = document.getElementById('globalNav');

  /* ---------- Hamburger menu ---------- */
  function openMenu() {
    nav.classList.add('is-open');
    hamburger.classList.add('is-open');
    hamburger.setAttribute('aria-expanded', 'true');
    hamburger.setAttribute('aria-label', 'メニューを閉じる');
  }
  function closeMenu() {
    nav.classList.remove('is-open');
    hamburger.classList.remove('is-open');
    hamburger.setAttribute('aria-expanded', 'false');
    hamburger.setAttribute('aria-label', 'メニューを開く');
  }

  hamburger.addEventListener('click', function () {
    if (nav.classList.contains('is-open')) {
      closeMenu();
    } else {
      openMenu();
    }
  });

  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') closeMenu();
  });

  // Close menu when returning to desktop width
  window.addEventListener('resize', function () {
    if (window.innerWidth > 768) closeMenu();
  });

  /* ---------- Smooth scroll (anchor links) ---------- */
  var prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  document.querySelectorAll('a[href^="#"]').forEach(function (link) {
    link.addEventListener('click', function (e) {
      var href = link.getAttribute('href');
      if (!href || href === '#') return; // placeholder links (LINE / Instagram)

      var target = document.querySelector(href);
      if (!target) return;

      e.preventDefault();
      closeMenu();

      var headerH = header ? header.offsetHeight : 0;
      var top = href === '#top'
        ? 0
        : target.getBoundingClientRect().top + window.pageYOffset - headerH;

      window.scrollTo({ top: top, behavior: prefersReduced ? 'auto' : 'smooth' });

      if (history.pushState) {
        history.pushState(null, '', href);
      }
    });
  });

  /* ---------- Header shadow on scroll ---------- */
  function onScroll() {
    if (window.pageYOffset > 8) {
      header.classList.add('is-scrolled');
    } else {
      header.classList.remove('is-scrolled');
    }
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* ---------- Fade-in on scroll ---------- */
  var fadeTargets = document.querySelectorAll('.fade-in');

  if ('IntersectionObserver' in window && !prefersReduced) {
    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });

    fadeTargets.forEach(function (el) { observer.observe(el); });
  } else {
    fadeTargets.forEach(function (el) { el.classList.add('is-visible'); });
  }

  /* ---------- Reservation form (dummy submit) ---------- */
  var form = document.getElementById('reserveForm');
  var complete = document.getElementById('formComplete');
  var resetBtn = document.getElementById('formReset');

  if (form) {
    // Set min date for desired date fields (now, local time)
    var now = new Date();
    now.setMinutes(now.getMinutes() - now.getTimezoneOffset());
    var minValue = now.toISOString().slice(0, 16);
    ['date1', 'date2'].forEach(function (id) {
      var el = document.getElementById(id);
      if (el) el.min = minValue;
    });

    var rules = {
      name: function (v) { return v.trim() ? '' : 'お名前を入力してください。'; },
      email: function (v) {
        if (!v.trim()) return 'メールアドレスを入力してください。';
        return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v) ? '' : 'メールアドレスの形式をご確認ください。';
      },
      tel: function (v) {
        if (!v.trim()) return '電話番号を入力してください。';
        var digits = v.replace(/[-\s()+]/g, '');
        return /^\d{10,11}$/.test(digits) ? '' : '電話番号の形式をご確認ください。';
      },
      menuSelect: function (v) { return v ? '' : 'ご希望メニューを選択してください。'; },
      date1: function (v) { return v ? '' : '第1希望日時を選択してください。'; }
    };

    function showError(id, message) {
      var input = document.getElementById(id);
      var msg = form.querySelector('.error-msg[data-for="' + id + '"]');
      if (!input || !msg) return;
      msg.textContent = message;
      if (message) {
        input.classList.add('is-invalid');
        input.setAttribute('aria-invalid', 'true');
      } else {
        input.classList.remove('is-invalid');
        input.removeAttribute('aria-invalid');
      }
    }

    function validateField(id) {
      var input = document.getElementById(id);
      var message = rules[id](input.value);
      showError(id, message);
      return !message;
    }

    Object.keys(rules).forEach(function (id) {
      var el = document.getElementById(id);
      if (!el) return;
      el.addEventListener('blur', function () { validateField(id); });
      el.addEventListener('input', function () {
        if (el.classList.contains('is-invalid')) validateField(id);
      });
    });

    form.addEventListener('submit', function (e) {
      e.preventDefault();

      var firstInvalid = null;
      Object.keys(rules).forEach(function (id) {
        if (!validateField(id) && !firstInvalid) {
          firstInvalid = document.getElementById(id);
        }
      });

      if (firstInvalid) {
        firstInvalid.focus();
        return;
      }

      // ---- Dummy submit (static site) ----
      // 本番運用時は、ここをフォーム送信サービスやサーバー側APIへの送信処理に置き換えてください。
      form.hidden = true;
      form.style.display = 'none';
      complete.hidden = false;

      var headerH = header ? header.offsetHeight : 0;
      var top = complete.getBoundingClientRect().top + window.pageYOffset - headerH - 24;
      window.scrollTo({ top: top, behavior: prefersReduced ? 'auto' : 'smooth' });
    });

    if (resetBtn) {
      resetBtn.addEventListener('click', function () {
        form.reset();
        form.querySelectorAll('.is-invalid').forEach(function (el) {
          el.classList.remove('is-invalid');
          el.removeAttribute('aria-invalid');
        });
        form.querySelectorAll('.error-msg').forEach(function (el) { el.textContent = ''; });
        complete.hidden = true;
        form.hidden = false;
        form.style.display = '';
        form.querySelector('input').focus({ preventScroll: true });
      });
    }
  }
})();
