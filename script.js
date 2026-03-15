// ========================================
// IDR - Institute of Digital Risk
// script.js — Premium interaction layer
// ========================================

(function () {
  'use strict';

  var doc = document;
  var win = window;

  var prefersReducedMotion = win.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var navbar = doc.getElementById('navbar');
  var navToggle = doc.getElementById('navToggle');
  var navLinks = doc.getElementById('navLinks');
  var scrollTopBtn = doc.getElementById('scrollTopBtn');
  var preloader = doc.getElementById('preloader');
  var hero = doc.querySelector('.hero');
  var cubes = doc.querySelectorAll('.cube-layer');

  var form = doc.getElementById('contactForm');
  var formStatus = doc.getElementById('formStatus');
  var successPanel = doc.getElementById('successPanel');
  var confettiCanvas = doc.getElementById('confettiCanvas');
  var charCounter = doc.getElementById('charCounter');

  function throttle(fn, wait) {
    var ready = true;
    return function () {
      if (!ready) return;
      ready = false;
      fn.apply(null, arguments);
      setTimeout(function () {
        ready = true;
      }, wait);
    };
  }

  function debounce(fn, wait) {
    var timeout;
    return function () {
      clearTimeout(timeout);
      var args = arguments;
      timeout = setTimeout(function () {
        fn.apply(null, args);
      }, wait);
    };
  }

  function initPreloader() {
    if (!preloader) return;
    win.addEventListener('load', function () {
      setTimeout(function () {
        preloader.classList.add('is-hidden');
      }, prefersReducedMotion ? 100 : 650);
      setTimeout(function () {
        preloader.remove();
      }, 1300);
    });
  }

  function initThemePalette() {
    var themeDots = doc.querySelectorAll('.theme-dot');
    if (!themeDots.length) return;

    var themes = ['theme-warm', 'theme-executive', 'theme-vibrant'];
    var stored = win.localStorage.getItem('idr-theme') || 'default';

    function applyTheme(theme) {
      doc.documentElement.classList.remove('theme-warm', 'theme-executive', 'theme-vibrant');
      if (themes.indexOf(theme) !== -1) {
        doc.documentElement.classList.add(theme);
      }
      themeDots.forEach(function (dot) {
        dot.classList.toggle('active', dot.getAttribute('data-theme') === theme || (theme === 'default' && dot.getAttribute('data-theme') === 'default'));
      });
      win.localStorage.setItem('idr-theme', theme);
    }

    applyTheme(stored);

    themeDots.forEach(function (dot) {
      dot.addEventListener('click', function () {
        var theme = dot.getAttribute('data-theme') || 'default';
        applyTheme(theme);
      });
    });
  }

  function initNavbar() {
    function handleScroll() {
      if (navbar) {
        navbar.classList.toggle('scrolled', win.scrollY > 10);
      }
      if (scrollTopBtn) {
        scrollTopBtn.classList.toggle('show', win.scrollY > 300);
      }
    }

    win.addEventListener('scroll', throttle(handleScroll, 60), { passive: true });
    handleScroll();

    if (scrollTopBtn) {
      scrollTopBtn.addEventListener('click', function (e) {
        e.preventDefault();
        win.scrollTo({ top: 0, behavior: 'smooth' });
      });
    }

    if (navToggle && navLinks) {
      navToggle.addEventListener('click', function () {
        var open = navLinks.classList.toggle('open');
        navToggle.classList.toggle('active', open);
        navToggle.setAttribute('aria-expanded', String(open));
      });

      navLinks.querySelectorAll('a').forEach(function (a) {
        a.addEventListener('click', function () {
          navLinks.classList.remove('open');
          navToggle.classList.remove('active');
          navToggle.setAttribute('aria-expanded', 'false');
        });
      });

      doc.addEventListener('keydown', function (e) {
        if (e.key === 'Escape') {
          navLinks.classList.remove('open');
          navToggle.classList.remove('active');
          navToggle.setAttribute('aria-expanded', 'false');
        }
      });
    }
  }

  function initSmoothScrollAndActiveNav() {
    var anchors = doc.querySelectorAll('a[href^="#"]');
    anchors.forEach(function (anchor) {
      anchor.addEventListener('click', function (e) {
        var id = anchor.getAttribute('href');
        if (!id || id === '#') return;
        var target = doc.querySelector(id);
        if (!target) return;
        e.preventDefault();
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      });
    });

    if (!navLinks) return;

    var map = [];
    navLinks.querySelectorAll('a[href^="#"]').forEach(function (a) {
      var section = doc.querySelector(a.getAttribute('href'));
      if (section) {
        map.push({ a: a, section: section });
      }
    });

    var underline = doc.createElement('span');
    underline.className = 'nav-underline-tracker';
    navLinks.appendChild(underline);

    function moveUnderline(anchor) {
      if (!anchor) return;
      var rect = anchor.getBoundingClientRect();
      var parentRect = navLinks.getBoundingClientRect();
      underline.style.width = rect.width + 'px';
      underline.style.transform = 'translateX(' + (rect.left - parentRect.left) + 'px)';
      underline.style.opacity = '1';
    }

    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        map.forEach(function (item) {
          item.a.classList.remove('active');
        });
        var found = map.find(function (item) {
          return item.section === entry.target;
        });
        if (found) {
          found.a.classList.add('active');
          moveUnderline(found.a);
        }
      });
    }, { threshold: 0.45, rootMargin: '-20% 0px -35% 0px' });

    map.forEach(function (item) {
      observer.observe(item.section);
      item.a.addEventListener('mouseenter', function () {
        moveUnderline(item.a);
      });
    });

    win.addEventListener('resize', debounce(function () {
      var active = navLinks.querySelector('a.active');
      moveUnderline(active);
    }, 120));
  }

  function initSplitTextAndRotator() {
    var splitH1 = doc.querySelector('.split-text');
    if (splitH1 && !splitH1.dataset.splitDone) {
      var words = splitH1.innerHTML.split(' ');
      splitH1.innerHTML = words.map(function (word, i) {
        return '<span class="word" style="--word-delay:' + (i * 70) + 'ms">' + word + '</span>';
      }).join(' ');
      splitH1.dataset.splitDone = 'true';
    }

    var lines = doc.querySelectorAll('.rotator-line');
    if (!lines.length || prefersReducedMotion) return;

    var current = 0;
    setInterval(function () {
      lines[current].classList.remove('is-active');
      current = (current + 1) % lines.length;
      lines[current].classList.add('is-active');
    }, 2800);
  }

  function initRevealAndStats() {
    var revealTargets = doc.querySelectorAll('.reveal-target, .section-container, .pillar-card, .community-card, .pipeline-step');
    revealTargets.forEach(function (el, idx) {
      el.classList.add('reveal-target');
      el.style.setProperty('--reveal-delay', (idx % 8) * 60 + 'ms');
    });

    if (prefersReducedMotion) {
      revealTargets.forEach(function (el) { el.classList.add('is-visible'); });
      return;
    }

    var revealObserver = new IntersectionObserver(function (entries, observer) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('is-visible');
        observer.unobserve(entry.target);
      });
    }, { threshold: 0.16, rootMargin: '0px 0px -45px 0px' });

    revealTargets.forEach(function (el) { revealObserver.observe(el); });

    var counters = doc.querySelectorAll('.count-up');
    var counterObserver = new IntersectionObserver(function (entries, observer) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        var el = entry.target;
        var target = parseInt(el.getAttribute('data-count') || '0', 10);
        var duration = 1200;
        var startTime = null;

        function run(ts) {
          if (!startTime) startTime = ts;
          var p = Math.min((ts - startTime) / duration, 1);
          el.textContent = String(Math.floor(target * p));
          if (p < 1) win.requestAnimationFrame(run);
        }

        win.requestAnimationFrame(run);
        observer.unobserve(el);
      });
    }, { threshold: 0.55 });

    counters.forEach(function (el) { counterObserver.observe(el); });

    doc.querySelectorAll('.progress').forEach(function (bar) {
      var value = parseInt(bar.getAttribute('data-progress') || '0', 10);
      var fill = bar.querySelector('span');
      if (fill) {
        fill.style.width = value + '%';
      }
    });
  }

  function initExpandableCards() {
    doc.querySelectorAll('.expandable').forEach(function (card) {
      var btn = card.querySelector('.expand-btn');
      var panel = card.querySelector('.expand-panel');
      if (!btn || !panel) return;

      btn.addEventListener('click', function () {
        var isOpen = btn.getAttribute('aria-expanded') === 'true';
        btn.setAttribute('aria-expanded', String(!isOpen));
        btn.textContent = isOpen ? 'View details' : 'Hide details';
        panel.hidden = isOpen;
        card.classList.toggle('is-open', !isOpen);
      });
    });
  }

  function initHeroParallaxAndTilt() {
    if (prefersReducedMotion) return;

    if (hero && cubes.length) {
      var mx = 0;
      var my = 0;
      var raf = null;

      function paint() {
        cubes.forEach(function (cube, i) {
          var depth = 0.8 + i * 0.35;
          cube.style.transform = 'translate3d(' + (mx * depth).toFixed(2) + 'px, ' + (my * depth).toFixed(2) + 'px, 0)';
        });
        raf = null;
      }

      hero.addEventListener('mousemove', function (e) {
        var r = hero.getBoundingClientRect();
        mx = ((e.clientX - r.left) / r.width - 0.5) * 26;
        my = ((e.clientY - r.top) / r.height - 0.5) * 26;
        if (!raf) raf = win.requestAnimationFrame(paint);
      });

      hero.addEventListener('mouseleave', function () {
        cubes.forEach(function (cube) { cube.style.transform = ''; });
      });
    }

    doc.querySelectorAll('.pillar-card, .community-card').forEach(function (card) {
      card.addEventListener('mousemove', function (e) {
        var r = card.getBoundingClientRect();
        var px = (e.clientX - r.left) / r.width;
        var py = (e.clientY - r.top) / r.height;
        var rx = (0.5 - py) * 8;
        var ry = (px - 0.5) * 8;
        card.style.transform = 'perspective(1000px) rotateX(' + rx.toFixed(2) + 'deg) rotateY(' + ry.toFixed(2) + 'deg) translateY(-6px)';
        card.style.setProperty('--mx', Math.round(px * 100) + '%');
        card.style.setProperty('--my', Math.round(py * 100) + '%');
      });

      card.addEventListener('mouseleave', function () {
        card.style.transform = '';
      });
    });

    doc.querySelectorAll('.magnetic').forEach(function (btn) {
      btn.addEventListener('mousemove', function (e) {
        var r = btn.getBoundingClientRect();
        var x = (e.clientX - r.left - r.width / 2) * 0.12;
        var y = (e.clientY - r.top - r.height / 2) * 0.12;
        btn.style.transform = 'translate(' + x.toFixed(2) + 'px, ' + y.toFixed(2) + 'px)';
      });
      btn.addEventListener('mouseleave', function () {
        btn.style.transform = '';
      });
    });
  }

  function initFloatingAndValidation() {
    var inputs = doc.querySelectorAll('.floating-input');
    inputs.forEach(function (input) {
      var group = input.parentNode;
      if (input.value.trim()) group.classList.add('focused');
      input.addEventListener('focus', function () { group.classList.add('focused'); });
      input.addEventListener('blur', function () {
        if (!input.value.trim()) group.classList.remove('focused');
      });
    });

    if (!form) return;

    var nameInput = doc.getElementById('name');
    var emailInput = doc.getElementById('email');
    var messageInput = doc.getElementById('message');
    var submitBtn = form.querySelector('.btn-primary');

    function setHint(id, message, type) {
      var el = doc.getElementById(id);
      if (!el) return;
      el.textContent = message;
      el.classList.remove('ok', 'error');
      if (type) el.classList.add(type);
    }

    function updateCounter() {
      if (!messageInput || !charCounter) return;
      charCounter.textContent = messageInput.value.length + '/320';
    }

    if (messageInput) {
      messageInput.addEventListener('input', updateCounter);
      updateCounter();
    }

    function validateForm() {
      var valid = true;
      var emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

      if (!nameInput || nameInput.value.trim().length < 2) {
        setHint('nameHint', 'Please enter at least 2 characters.', 'error');
        valid = false;
      } else {
        setHint('nameHint', 'Looks good.', 'ok');
      }

      if (!emailInput || !emailPattern.test(emailInput.value.trim())) {
        setHint('emailHint', 'Please enter a valid email address.', 'error');
        valid = false;
      } else {
        setHint('emailHint', 'Email format is valid.', 'ok');
      }

      if (!messageInput || messageInput.value.trim().length < 20) {
        setHint('messageHint', 'Please enter at least 20 characters.', 'error');
        valid = false;
      } else {
        setHint('messageHint', 'Great detail level.', 'ok');
      }

      return valid;
    }

    [nameInput, emailInput, messageInput].forEach(function (input) {
      if (!input) return;
      input.addEventListener('input', debounce(validateForm, 120));
    });

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      if (!validateForm()) {
        if (formStatus) {
          formStatus.textContent = 'Please correct the highlighted fields and try again.';
          formStatus.className = 'form-status error';
        }
        return;
      }

      if (!submitBtn) return;

      submitBtn.classList.add('loading');
      submitBtn.disabled = true;
      submitBtn.textContent = 'Sending...';
      if (formStatus) {
        formStatus.textContent = 'Submitting your request...';
        formStatus.className = 'form-status info';
      }

      setTimeout(function () {
        submitBtn.classList.remove('loading');
        submitBtn.disabled = false;
        submitBtn.textContent = 'Register Interest';
        if (formStatus) {
          formStatus.textContent = 'Thank you. Your request has been submitted successfully.';
          formStatus.className = 'form-status success';
        }
        if (successPanel) {
          successPanel.hidden = false;
          successPanel.classList.add('show');
        }
        runConfetti();
        form.reset();
        updateCounter();
        setHint('nameHint', 'Minimum 2 characters.', '');
        setHint('emailHint', 'Use a valid business or personal email.', '');
        setHint('messageHint', 'Tell us your objective in 320 characters or less.', '');
      }, 1100);
    });
  }

  function runConfetti() {
    if (!confettiCanvas || prefersReducedMotion) return;
    var ctx = confettiCanvas.getContext('2d');
    if (!ctx) return;

    var width = confettiCanvas.clientWidth || 560;
    var height = confettiCanvas.clientHeight || 180;
    confettiCanvas.width = width;
    confettiCanvas.height = height;

    var pieces = Array.from({ length: 80 }).map(function () {
      return {
        x: Math.random() * width,
        y: -10 - Math.random() * height,
        r: 2 + Math.random() * 4,
        vx: -1 + Math.random() * 2,
        vy: 2 + Math.random() * 3,
        c: ['#ff6a00', '#0f766e', '#2563eb', '#be123c'][Math.floor(Math.random() * 4)]
      };
    });

    var start = performance.now();
    function frame(now) {
      var elapsed = now - start;
      ctx.clearRect(0, 0, width, height);
      pieces.forEach(function (p) {
        p.x += p.vx;
        p.y += p.vy;
        ctx.fillStyle = p.c;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fill();
      });
      if (elapsed < 1800) {
        requestAnimationFrame(frame);
      } else {
        ctx.clearRect(0, 0, width, height);
      }
    }

    requestAnimationFrame(frame);
  }

  function init() {
    initPreloader();
    initThemePalette();
    initNavbar();
    initSmoothScrollAndActiveNav();
    initSplitTextAndRotator();
    initRevealAndStats();
    initExpandableCards();
    initHeroParallaxAndTilt();
    initFloatingAndValidation();
  }

  if (doc.readyState === 'loading') {
    doc.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
