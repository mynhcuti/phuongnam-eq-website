/* ============================================================
   PHUONG NAM — Main JavaScript
   ============================================================ */
document.addEventListener('DOMContentLoaded', function () {

  // ── Lenis Smooth Scroll Integration (Way 1)
  let lenis = null;
  if (typeof Lenis !== 'undefined') {
    lenis = new Lenis({
      duration: 1.2,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)), // smooth natural deceleration
      direction: 'vertical',
      gestureDirection: 'vertical',
      smooth: true,
      mouseMultiplier: 1.0,
      smoothTouch: false,
      touchMultiplier: 2,
    });

    // Synchronize Lenis with GSAP ScrollTrigger if available
    if (typeof gsap !== 'undefined' && typeof ScrollTrigger !== 'undefined') {
      gsap.registerPlugin(ScrollTrigger);
      lenis.on('scroll', ScrollTrigger.update);
      gsap.ticker.add((time) => {
        lenis.raf(time * 1000);
      });
      gsap.ticker.lagSmoothing(0);
    } else {
      function raf(time) {
        lenis.raf(time);
        requestAnimationFrame(raf);
      }
      requestAnimationFrame(raf);
    }
  }

  // ── GSAP Micro-Interactions & Hover Polish (Way 2)
  if (typeof gsap !== 'undefined') {
    // 3D Magnetic Tilt & Floating for Cards (Overview, Service, Stat, Customer)
    const interactiveCards = document.querySelectorAll('.overview-card, .service-card, .stat-card, .customer-logo-wrapper, .customer-profile-card');
    interactiveCards.forEach(card => {
      card.addEventListener('mouseenter', () => {
        gsap.to(card, {
          y: -8,
          duration: 0.45,
          ease: 'power2.out',
          boxShadow: '0 16px 36px rgba(10, 22, 40, 0.16)'
        });
      });
      card.addEventListener('mouseleave', () => {
        gsap.to(card, {
          y: 0,
          rotationX: 0,
          rotationY: 0,
          duration: 0.6,
          ease: 'power3.out',
          boxShadow: ''
        });
      });
      card.addEventListener('mousemove', (e) => {
        const rect = card.getBoundingClientRect();
        const x = e.clientX - rect.left - rect.width / 2;
        const y = e.clientY - rect.top - rect.height / 2;
        // Subtle tilt for high-end tactile feel
        gsap.to(card, {
          rotationY: x * 0.035,
          rotationX: -y * 0.035,
          transformPerspective: 800,
          duration: 0.2,
          ease: 'power1.out'
        });
      });
    });

    // Magnetic pull effect on primary gold buttons
    const magneticBtns = document.querySelectorAll('.btn-primary-gold, .btn-outline-white, .btn-outline-zalo');
    magneticBtns.forEach(btn => {
      btn.addEventListener('mousemove', (e) => {
        const rect = btn.getBoundingClientRect();
        const x = e.clientX - rect.left - rect.width / 2;
        const y = e.clientY - rect.top - rect.height / 2;
        gsap.to(btn, {
          x: x * 0.16,
          y: y * 0.16,
          duration: 0.25,
          ease: 'power1.out'
        });
      });
      btn.addEventListener('mouseleave', () => {
        gsap.to(btn, {
          x: 0,
          y: 0,
          duration: 0.5,
          ease: 'elastic.out(1, 0.4)'
        });
      });
    });
  }

  // ── Active nav link
  const page = window.location.pathname.split('/').pop() || 'index.html';
  document.querySelectorAll('.nav-link').forEach(link => {
    if ((link.getAttribute('href') || '') === page) link.classList.add('active');
  });

  // ── Scroll reveal fallback (only runs when GSAP is not loaded; GSAP ScrollTrigger.batch handles .fade-in-up otherwise)
  if (typeof gsap === 'undefined') {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          const delay = parseInt(entry.target.dataset.delay || 0, 10);
          if (delay > 0) {
            setTimeout(() => entry.target.classList.add('visible'), delay);
          } else {
            entry.target.classList.add('visible');
          }
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -36px 0px' });
    document.querySelectorAll('.fade-in-up').forEach((el, i) => {
      el.dataset.delay = (i % 4) * 85;
      observer.observe(el);
    });
  }

  // ── Counter animation
  function animateCounter(el) {
    const target = parseInt(el.dataset.target, 10);
    const suffix = el.dataset.suffix || '';
    const start = performance.now();
    const duration = 1600;
    (function update(now) {
      const p = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - p, 3);
      el.textContent = Math.round(eased * target) + suffix;
      if (p < 1) requestAnimationFrame(update);
    })(performance.now());
  }
  const cObserver = new IntersectionObserver((entries) => {
    entries.forEach(e => {
      if (e.isIntersecting && !e.target.dataset.counted) {
        e.target.dataset.counted = '1';
        animateCounter(e.target);
      }
    });
  }, { threshold: 0.5 });
  // Only numeric targets are counters. Product filter buttons also use
  // data-target values such as "gear-couplings", which must not be animated.
  document.querySelectorAll('[data-target]').forEach(el => {
    if (Number.isFinite(Number(el.dataset.target))) {
      cObserver.observe(el);
    }
  });

  // ── Contact form (#295 Adaptive UI + FormSubmit AJAX)
  const form = document.getElementById('contactForm');
  const u295Root = document.getElementById('u295Contact');
  if (form) {
    // Set form action dynamically to avoid exposing personal email in HTML source
    form.setAttribute('action', 'https://formsubmit.co/ajax/' + atob('bmd1eWVucXVhbmdtaW5oZ2F5bGdidDI2MDhAZ21haWwuY29t'));

    // Lucian #295 adaptive tabs, chips, file upload & character ring
    let curTab = 0;
    const reqTypeInput = form.querySelector('input[name="request_type"]');
    const reqDetailInput = form.querySelector('input[name="request_detail"]');
    const tx = form.querySelector('.u295-tx');
    const rgf = u295Root ? u295Root.querySelector('.u295-rg .f') : null;
    const updateCharRing = () => {
      if (!tx || !rgf) return;
      const max = parseInt(tx.getAttribute('maxlength') || '1000', 10);
      const k = Math.min(tx.value.length / max, 1);
      rgf.style.strokeDashoffset = (56.5 * (1 - k)).toFixed(1);
      rgf.style.stroke = k > 0.9 ? '#F59E0B' : '';
    };

    if (u295Root) {
      const sg = u295Root.querySelector('.u295-sg');
      const pl = u295Root.querySelector('.u295-pl');
      const DY = u295Root.querySelectorAll('.u295-dy');
      const at = u295Root.querySelector('.u295-at');
      const fl = u295Root.querySelector('.u295-fl');
      const fileInput = document.getElementById('u295FileInput');
      const rmMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      const TP = ['Quotation', 'Support', 'Partnership'];
      let activeIdx = -1;

      const tabBtns = TP.map((label, i) => {
        const b = document.createElement('button');
        b.type = 'button';
        b.className = 'u295-tp';
        b.setAttribute('role', 'radio');
        b.textContent = label;
        b.addEventListener('click', () => pickTab(i));
        sg.appendChild(b);
        return b;
      });

      function pickTab(i) {
        if (i === activeIdx) return;
        activeIdx = i;
        curTab = i;
        if (reqTypeInput) reqTypeInput.value = TP[i];
        tabBtns.forEach((b, k) => b.setAttribute('aria-checked', k === i));
        if (pl) pl.style.transform = `translateX(${i * 100}%)`;
        DY.forEach((d, k) => {
          d.classList.toggle('is-on', k === i);
          d.setAttribute('aria-hidden', k !== i);
          d.inert = k !== i;
        });
      }

      // Chip selection + optional sync with Product <select>
      u295Root.querySelectorAll('.u295-ch').forEach(group => {
        const syncSelectId = group.dataset.syncSelect;
        const syncSelect = syncSelectId ? document.getElementById(syncSelectId) : null;
        Array.from(group.children).forEach(btn => {
          btn.addEventListener('click', () => {
            Array.from(group.children).forEach(other => other.setAttribute('aria-pressed', other === btn));
            if (syncSelect && btn.dataset.val) {
              syncSelect.value = btn.dataset.val;
            } else if (reqDetailInput) {
              reqDetailInput.value = btn.textContent.trim();
            }
          });
        });
        if (syncSelect) {
          syncSelect.addEventListener('change', () => {
            Array.from(group.children).forEach(btn => {
              btn.setAttribute('aria-pressed', btn.dataset.val === syncSelect.value);
            });
          });
        }
      });

      // Real file picker + animated upload progress bar
      if (at && fl && fileInput) {
        const flb = fl.querySelector('em b');
        const flName = fl.querySelector('div span');
        const flSize = fl.querySelector('small');
        at.addEventListener('click', () => fileInput.click());
        fileInput.addEventListener('change', () => {
          const file = fileInput.files && fileInput.files[0];
          if (!file) return;
          const kb = Math.max(1, Math.round(file.size / 1024));
          if (flName) flName.textContent = file.name;
          u295Root.classList.add('is-file');
          fl.classList.add('is-on');
          if (flb) flb.style.width = '0';
          const t0 = performance.now();
          const ms = rmMotion ? 1 : 900;
          requestAnimationFrame(() => { if (flb) flb.style.width = '100%'; });
          (function tick(now) {
            const k = Math.min(1, (now - t0) / ms);
            if (flSize) flSize.textContent = `${Math.round(kb * k)} / ${kb} KB`;
            if (k < 1) requestAnimationFrame(tick);
          })(t0);
        });
        fl.querySelector('button').addEventListener('click', () => {
          fileInput.value = '';
          u295Root.classList.remove('is-file');
          fl.classList.remove('is-on');
          at.focus({ preventScroll: true });
        });
      }

      if (tx) {
        tx.addEventListener('input', updateCharRing);
      }

      const resetBtn = u295Root.querySelector('.u295-reset');
      if (resetBtn) {
        resetBtn.addEventListener('click', () => {
          u295Root.classList.remove('is-sent');
        });
      }

      pickTab(0);
    }

    // Auto-fill product from URL query parameter (e.g. contact.html?product=Universal%20Shafts)
    const urlParams = new URLSearchParams(window.location.search);
    const productParam = urlParams.get('product');
    if (productParam) {
      const select = form.querySelector('select[name="interest"]');
      if (select) {
        for (let i = 0; i < select.options.length; i++) {
          const optVal = select.options[i].value.toLowerCase();
          const pVal = productParam.toLowerCase();
          if (optVal.includes(pVal) || pVal.includes(optVal)) {
            select.selectedIndex = i;
            select.dispatchEvent(new Event('change'));
            break;
          }
        }
      }
      const messageArea = form.querySelector('textarea[name="message"]');
      if (messageArea && !messageArea.value) {
        messageArea.value = `Xin chào Phương Nam, tôi muốn nhận báo giá và tài liệu kỹ thuật chi tiết cho dòng sản phẩm: ${productParam}.`;
        updateCharRing();
      }
      setTimeout(() => {
        form.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }, 350);
    }

    // Real-time validation: validate each required field on blur/input
    form.querySelectorAll('.form-control[required], .form-select[required]').forEach(input => {
      // Validate on blur (when user leaves field)
      input.addEventListener('blur', function () {
        validateField(this);
      });
      // Validate email format live while typing
      if (input.type === 'email') {
        input.addEventListener('input', function () {
          if (this.value.length > 3) validateField(this);
        });
      }
      // Clear invalid state once user starts fixing
      input.addEventListener('input', function () {
        if (this.classList.contains('is-invalid') && this.value.trim()) {
          // Re-check immediately
          validateField(this);
        }
      });
    });

    function validateField(field) {
      const val = field.value.trim();
      let valid = true;

      if (!val) {
        valid = false;
      } else if (field.type === 'email') {
        valid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val);
      } else if (field.type === 'tel') {
        valid = /^[0-9\s\+\-\(\)]{7,15}$/.test(val);
      }

      if (valid) {
        field.classList.remove('is-invalid');
        field.classList.add('is-valid');
      } else {
        field.classList.remove('is-valid');
        field.classList.add('is-invalid');
      }
      return valid;
    }

    form.addEventListener('submit', function (e) {
      e.preventDefault();

      const formAlert = document.getElementById('formAlert');

      // Reset alert status
      if (formAlert) {
        formAlert.className = 'alert d-none mb-4';
        formAlert.innerHTML = '';
      }

      // Validate all required fields
      let allValid = true;
      form.querySelectorAll('.form-control[required], .form-select[required]').forEach(input => {
        if (!validateField(input)) allValid = false;
      });

      if (!allValid) {
        this.classList.add('was-validated');
        if (formAlert) {
          formAlert.className = 'alert alert-danger mb-4';
          formAlert.innerHTML = 'Please fill out all required fields correctly.';
        }
        // Scroll to first invalid field
        const firstInvalid = form.querySelector('.is-invalid');
        if (firstInvalid) firstInvalid.scrollIntoView({ behavior: 'smooth', block: 'center' });
        return;
      }

      this.classList.add('was-validated');

      const btn = this.querySelector('[type="submit"]');
      const orig = btn.innerHTML;
      btn.innerHTML = '<span class="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>Sending...';
      btn.disabled = true;

      // Prepare data
      const formData = new FormData(this);

      fetch(this.getAttribute('action'), {
        method: 'POST',
        body: formData,
        headers: {
          'Accept': 'application/json'
        }
      })
        .then(response => {
          if (response.ok) {
            return response.json().then(data => {
              if (data.success === 'true' || data.success === true) {
                // Success UI
                btn.innerHTML = 'Message Sent!';
                btn.style.background = '#28a745';
                btn.style.color = '#fff';

                if (formAlert) {
                  formAlert.className = 'alert alert-success mb-4';
                  formAlert.innerHTML = 'Thank you! Your message has been received. Our team will get back to you shortly.';
                }

                this.reset();
                this.classList.remove('was-validated');
                // Clear validation states after reset
                form.querySelectorAll('.is-valid, .is-invalid').forEach(el => {
                  el.classList.remove('is-valid', 'is-invalid');
                });
                updateCharRing();

                if (u295Root) {
                  const ticketEl = u295Root.querySelector('.u295-no');
                  if (ticketEl) {
                    const prefix = ['Q', 'S', 'P'][curTab] || 'Q';
                    ticketEl.textContent = `#${prefix}-${2040 + Math.floor(Math.random() * 60)}`;
                  }
                  u295Root.classList.remove('is-file');
                  const fl = u295Root.querySelector('.u295-fl');
                  if (fl) fl.classList.remove('is-on');
                  u295Root.querySelectorAll('.u295-ch button').forEach(b => b.setAttribute('aria-pressed', 'false'));
                  u295Root.classList.add('is-sent');
                }

                setTimeout(() => {
                  btn.innerHTML = orig;
                  btn.style.background = '';
                  btn.style.color = '';
                  btn.disabled = false;
                }, 1200);
              } else {
                throw new Error(data.message || 'Form submission failed.');
              }
            });
          } else {
            throw new Error('Server returned an error status.');
          }
        })
        .catch(error => {
          // Error UI
          btn.innerHTML = orig;
          btn.disabled = false;

          if (formAlert) {
            formAlert.className = 'alert alert-danger mb-4';
            formAlert.innerHTML = `Oops! There was a problem: ${error.message || 'Please try again later.'}`;
          }
        });
    });
  }

  // ── Document filter
  const filterBtns = document.querySelectorAll('.filter-btn');
  const docItems = document.querySelectorAll('.doc-filter-item');
  filterBtns.forEach(btn => {
    btn.addEventListener('click', function () {
      filterBtns.forEach(b => b.classList.remove('active'));
      this.classList.add('active');
      const f = this.dataset.filter;
      docItems.forEach(item => {
        item.style.display = (f === 'all' || item.dataset.category === f) ? '' : 'none';
      });
    });
  });

  // ── Document search
  const docSearch = document.getElementById('docSearch');
  if (docSearch) {
    docSearch.addEventListener('input', function () {
      const q = this.value.toLowerCase();
      docItems.forEach(item => { item.style.display = item.textContent.toLowerCase().includes(q) ? '' : 'none'; });
    });
  }

  // ── Smooth scroll (integrated with Lenis when active)
  document.querySelectorAll('a[href^="#"]').forEach(a => {
    a.addEventListener('click', function (e) {
      const targetId = this.getAttribute('href');
      if (targetId && targetId !== '#') {
        const t = document.querySelector(targetId);
        if (t) {
          e.preventDefault();
          if (lenis) {
            lenis.scrollTo(t, { offset: -70, duration: 1.2 });
          } else {
            t.scrollIntoView({ behavior: 'smooth', block: 'start' });
          }
        }
      }
    });
  });

  // ── Unified Scroll Listener (rAF-throttled & passive for 60fps scrolling)
  const btt = document.getElementById('backToTop');
  const mainNav = document.getElementById('mainNav');
  if (btt) {
    btt.addEventListener('click', () => {
      if (lenis) {
        lenis.scrollTo(0, { duration: 1.4 });
      } else {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    });
  }
  if (btt || mainNav) {
    let scrollTicking = false;
    const onScrollUpdate = () => {
      const y = window.scrollY;
      if (mainNav) {
        mainNav.classList.toggle('scrolled', y > 10);
      }
      if (btt) {
        const showBtt = y > 400;
        btt.classList.toggle('is-visible', showBtt);
        btt.style.opacity = showBtt ? '1' : '0';
        btt.style.pointerEvents = showBtt ? 'auto' : 'none';
      }
      scrollTicking = false;
    };
    window.addEventListener('scroll', () => {
      if (!scrollTicking) {
        requestAnimationFrame(onScrollUpdate);
        scrollTicking = true;
      }
    }, { passive: true });
    onScrollUpdate();
  }

  // ── Hero Slideshow (108.supply Parallax + Thumbnail Progress Style)
  const heroSlider = document.getElementById('heroSlider');
  const slideshowWrap = heroSlider ? heroSlider.querySelector('[data-slideshow="wrap"]') : null;
  if (heroSlider && slideshowWrap) {
    const slides = Array.from(slideshowWrap.querySelectorAll('[data-slideshow="slide"]'));
    const thumbs = Array.from(slideshowWrap.querySelectorAll('[data-slideshow="thumb"]'));
    const duration = parseFloat(slideshowWrap.dataset.slideDuration || '5');
    const captionLine = heroSlider.querySelector('[data-caption-line]');
    const captionSub = heroSlider.querySelector('[data-caption-sub]');
    const eyebrowEl = heroSlider.querySelector('[data-hero-eyebrow]');
    const descEl = heroSlider.querySelector('[data-hero-desc]');
    const ctaEl = heroSlider.querySelector('[data-hero-cta]');

    let current = 0;
    let isAnimating = false;
    let progressTween = null;
    let fallbackTimer = null;
    const TOTAL = slides.length;
    const hasGSAP = typeof gsap !== 'undefined';

    // Initialize slide positions
    slides.forEach((slide, i) => {
      const inner = slide.querySelector('[data-slideshow="parallax"]');
      if (i === 0) {
        slide.classList.add('is--current');
        if (hasGSAP) {
          gsap.set(slide, { xPercent: 0 });
          if (inner) gsap.set(inner, { xPercent: 0 });
        }
      } else {
        slide.classList.remove('is--current');
        if (hasGSAP) {
          gsap.set(slide, { xPercent: 100 });
          if (inner) gsap.set(inner, { xPercent: -50 });
        }
      }
    });

    let heroTextTl = null;
    const headingH1 = heroSlider.querySelector('.heading-h1');

    if (hasGSAP) {
      const heroTextPlugins = [];
      if (typeof SplitText !== 'undefined') heroTextPlugins.push(SplitText);
      if (typeof ScrambleTextPlugin !== 'undefined') heroTextPlugins.push(ScrambleTextPlugin);
      if (typeof TextPlugin !== 'undefined') heroTextPlugins.push(TextPlugin);
      if (heroTextPlugins.length) gsap.registerPlugin(...heroTextPlugins);
    }

    function setCaretTarget(activeEl, isActivelyTyping) {
      [eyebrowEl, captionLine, captionSub].forEach(el => {
        if (!el) return;
        if (el === activeEl) {
          el.classList.add('is-typing');
          el.classList.toggle('is-typing-active', Boolean(isActivelyTyping));
        } else {
          el.classList.remove('is-typing', 'is-typing-active');
        }
      });
    }

    function addBackspaceTween(tl, el, duration, position) {
      if (!el) return;
      const startStr = el.textContent || '';
      if (!startStr.length) return;
      const proxy = { n: startStr.length };
      tl.to(proxy, {
        n: 0,
        duration: duration,
        ease: 'none',
        onStart: () => setCaretTarget(el, true),
        onUpdate: () => {
          el.textContent = startStr.slice(0, Math.max(0, Math.round(proxy.n)));
        },
        onComplete: () => {
          el.textContent = '';
        }
      }, position);
    }

    function addTypewriterTween(tl, el, targetStr, duration, position, keepBlinkingAtEnd) {
      if (!el) return;
      if (typeof TextPlugin !== 'undefined') {
        tl.to(el, {
          duration: duration,
          text: { value: targetStr, delimiter: '' },
          ease: 'none',
          onStart: () => {
            setCaretTarget(el, true);
          },
          onComplete: () => {
            if (keepBlinkingAtEnd) setCaretTarget(el, false);
          }
        }, position);
      } else {
        const chars = Array.from(targetStr);
        const proxy = { n: 0 };
        tl.to(proxy, {
          n: chars.length,
          duration: duration,
          ease: 'none',
          onStart: () => {
            el.textContent = '';
            setCaretTarget(el, true);
          },
          onUpdate: () => {
            el.textContent = chars.slice(0, Math.round(proxy.n)).join('');
          },
          onComplete: () => {
            if (keepBlinkingAtEnd) setCaretTarget(el, false);
          }
        }, position);
      }
    }

    function runHeroTyping(slideEl, isInitial) {
      const title = slideEl.dataset.title || '';
      const sub = slideEl.dataset.sub || '';
      const eyebrow = slideEl.dataset.eyebrow || '';
      const desc = slideEl.dataset.desc || '';
      const href = slideEl.dataset.href || 'products.html';
      const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

      if (ctaEl) ctaEl.setAttribute('href', href);
      if (headingH1) headingH1.setAttribute('aria-label', `${title} ${sub}`.trim());

      if (heroTextTl) {
        heroTextTl.kill();
        heroTextTl = null;
      }

      if (!hasGSAP || reduceMotion || !captionLine || !captionSub) {
        setCaretTarget(null, false);
        if (captionLine) captionLine.textContent = title;
        if (captionSub) captionSub.textContent = sub;
        if (eyebrowEl) eyebrowEl.textContent = eyebrow;
        if (descEl) descEl.textContent = desc;
        return;
      }

      gsap.set([captionLine, captionSub], { yPercent: 0 });
      heroTextTl = gsap.timeline();

      if (isInitial) {
        captionLine.textContent = '';
        captionSub.textContent = '';
        if (eyebrowEl) eyebrowEl.textContent = '';
        if (descEl) descEl.textContent = '';

        // 1. Type eyebrow
        if (eyebrowEl) {
          addTypewriterTween(heroTextTl, eyebrowEl, eyebrow, 0.48, 0.05, false);
        }

        // 2. Type main title, then hop caret to subtitle and type subtitle
        addTypewriterTween(heroTextTl, captionLine, title, 0.62, 0.22, false);
        addTypewriterTween(heroTextTl, captionSub, sub, 0.52, '>', true);

        // 3. Stream description words smoothly
        if (descEl) {
          if (typeof TextPlugin !== 'undefined') {
            heroTextTl.fromTo(descEl,
              { opacity: 0.6, text: '' },
              {
                opacity: 1,
                duration: 0.85,
                text: { value: desc, delimiter: ' ' },
                ease: 'none'
              },
              0.42
            );
          } else {
            descEl.textContent = desc;
            heroTextTl.fromTo(descEl, { opacity: 0, y: 8 }, { opacity: 1, y: 0, duration: 0.5 }, 0.42);
          }
        }
      } else {
        // Slide transition: crisp backspace erase -> type new slide title & subtitle
        addBackspaceTween(heroTextTl, captionSub, 0.15, 0);
        addBackspaceTween(heroTextTl, captionLine, 0.17, '>');

        if (eyebrowEl) {
          if (typeof TextPlugin !== 'undefined') {
            heroTextTl.to(eyebrowEl, {
              duration: 0.55,
              text: { value: eyebrow, type: 'diff' },
              ease: 'none'
            }, 0.08);
          } else {
            heroTextTl.call(() => { eyebrowEl.textContent = eyebrow; }, null, 0.15);
          }
        }

        addTypewriterTween(heroTextTl, captionLine, title, 0.56, '+=0.04', false);
        addTypewriterTween(heroTextTl, captionSub, sub, 0.48, '>', true);

        if (descEl) {
          if (typeof TextPlugin !== 'undefined') {
            heroTextTl.to(descEl, {
              opacity: 0,
              duration: 0.16,
              ease: 'power1.in',
              onComplete: () => { descEl.textContent = ''; }
            }, 0);
            heroTextTl.to(descEl, {
              opacity: 1,
              duration: 0.78,
              text: { value: desc, delimiter: ' ' },
              ease: 'none'
            }, 0.34);
          } else {
            heroTextTl.to(descEl, {
              opacity: 0,
              duration: 0.18,
              onComplete: () => { descEl.textContent = desc; }
            }, 0);
            heroTextTl.to(descEl, { opacity: 1, duration: 0.45 }, 0.32);
          }
        }
      }
    }

    function runInitialHeroTextEntrance() {
      if (slides[0]) runHeroTyping(slides[0], true);
    }

    function updateHeroText(slideEl) {
      runHeroTyping(slideEl, false);
    }

    function startProgress() {
      thumbs.forEach(t => {
        const bar = t.querySelector('.thumb-progress');
        if (bar) {
          if (hasGSAP) gsap.killTweensOf(bar);
          bar.style.transform = 'scale(0, 1)';
        }
      });
      if (fallbackTimer) clearTimeout(fallbackTimer);

      const activeBar = thumbs[current] ? thumbs[current].querySelector('.thumb-progress') : null;
      if (hasGSAP && activeBar) {
        progressTween = gsap.fromTo(activeBar,
          { scaleX: 0, scaleY: 1 },
          {
            scaleX: 1,
            scaleY: 1,
            duration: duration,
            ease: 'none',
            onComplete: () => goTo(current + 1, 1)
          }
        );
      } else {
        fallbackTimer = setTimeout(() => goTo(current + 1, 1), duration * 1000);
      }
    }

    function pauseProgress() {
      if (progressTween) progressTween.pause();
      if (fallbackTimer) clearTimeout(fallbackTimer);
    }

    function resumeProgress() {
      if (progressTween) progressTween.resume();
    }

    function goTo(targetIdx, forcedDir) {
      const nextIdx = (targetIdx + TOTAL) % TOTAL;
      if (nextIdx === current || isAnimating) return;

      const dir = forcedDir || (nextIdx > current ? 1 : -1);
      const outSlide = slides[current];
      const inSlide = slides[nextIdx];
      const outInner = outSlide.querySelector('[data-slideshow="parallax"]');
      const inInner = inSlide.querySelector('[data-slideshow="parallax"]');

      thumbs[current].classList.remove('is--current');
      thumbs[nextIdx].classList.add('is--current');
      updateHeroText(inSlide);

      if (hasGSAP) {
        isAnimating = true;
        outSlide.classList.remove('is--current');
        outSlide.classList.add('is--animating');
        inSlide.classList.add('is--current', 'is--animating');

        gsap.set(inSlide, { xPercent: 100 * dir });
        if (inInner) gsap.set(inInner, { xPercent: -50 * dir });

        const tl = gsap.timeline({
          defaults: { duration: 1.05, ease: 'expo.inOut' },
          onComplete: () => {
            outSlide.classList.remove('is--animating');
            inSlide.classList.remove('is--animating');
            current = nextIdx;
            isAnimating = false;
            startProgress();
          }
        });

        tl.to(outSlide, { xPercent: -100 * dir }, 0);
        if (outInner) tl.to(outInner, { xPercent: 50 * dir }, 0);
        tl.to(inSlide, { xPercent: 0 }, 0);
        if (inInner) tl.to(inInner, { xPercent: 0 }, 0);
      } else {
        outSlide.classList.remove('is--current');
        inSlide.classList.add('is--current');
        current = nextIdx;
        startProgress();
      }
    }

    // Thumbnail clicks
    thumbs.forEach((thumb, i) => {
      thumb.addEventListener('click', () => {
        if (i !== current) goTo(i);
      });
    });

    // Keyboard navigation
    document.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowLeft') goTo(current - 1, -1);
      if (e.key === 'ArrowRight') goTo(current + 1, 1);
    });

    // Touch swipe support
    let touchStartX = 0;
    let touchStartY = 0;
    heroSlider.addEventListener('touchstart', (e) => {
      pauseProgress();
      touchStartX = e.touches[0].clientX;
      touchStartY = e.touches[0].clientY;
    }, { passive: true });
    heroSlider.addEventListener('touchend', (e) => {
      const dx = e.changedTouches[0].clientX - touchStartX;
      const dy = e.changedTouches[0].clientY - touchStartY;
      if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy)) {
        goTo(dx < 0 ? current + 1 : current - 1, dx < 0 ? 1 : -1);
      } else {
        resumeProgress();
      }
    }, { passive: true });

    // Pause on hover & when tab is hidden
    heroSlider.addEventListener('mouseenter', pauseProgress);
    heroSlider.addEventListener('mouseleave', resumeProgress);
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) pauseProgress();
      else if (!heroSlider.matches(':hover')) resumeProgress();
    });

    // Start initial Hero text reveal & timer
    runInitialHeroTextEntrance();
    startProgress();
  }

  // ── Lightbox (Phóng to ảnh bằng JS thuần)
  let overlay = document.querySelector('.lightbox-overlay');
  if (!overlay) {
    overlay = document.createElement('div');
    overlay.className = 'lightbox-overlay';
    overlay.innerHTML = `
      <div class="lightbox-content">
        <button class="lightbox-close" aria-label="Close lightbox">&times;</button>
        <img class="lightbox-img" src="" alt="Enlarged view">
      </div>
    `;
    document.body.appendChild(overlay);
  }

  const lightboxImg = overlay.querySelector('.lightbox-img');
  const closeBtn = overlay.querySelector('.lightbox-close');

  const openLightbox = (src, alt) => {
    lightboxImg.src = src;
    lightboxImg.alt = alt || 'Enlarged view';
    overlay.classList.add('active');
    document.body.style.overflow = 'hidden';
  };

  const closeLightbox = () => {
    overlay.classList.remove('active');
    document.body.style.overflow = '';
    setTimeout(() => {
      if (!overlay.classList.contains('active')) {
        lightboxImg.src = '';
      }
    }, 300);
  };

  document.querySelectorAll('.product-main-img').forEach(img => {
    img.style.cursor = 'zoom-in';
    img.addEventListener('click', () => {
      openLightbox(img.src, img.alt);
    });
  });

  closeBtn.addEventListener('click', closeLightbox);
  overlay.addEventListener('click', (e) => {
    if (e.target === overlay || e.target.classList.contains('lightbox-content')) {
      closeLightbox();
    }
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && overlay.classList.contains('active')) {
      closeLightbox();
    }
  });

  // ── Thumbnail Carousel for Products (slide 4 items max with simultaneous crossfade)
  window.changeMainImg = (mainImgId, newSrc, thumbWrapEl) => {
    const mainImg = document.getElementById(mainImgId);
    if (mainImg && mainImg.getAttribute('src') !== newSrc) {
      const wrap = mainImg.parentElement;
      if (wrap) {
        // Remove any previous clone
        wrap.querySelectorAll('.product-main-img-clone').forEach(c => c.remove());
        // Create overlay clone of outgoing image for seamless crossfade
        const clone = document.createElement('img');
        clone.src = mainImg.src;
        clone.alt = '';
        clone.className = 'product-main-img-clone';
        wrap.appendChild(clone);
        requestAnimationFrame(() => {
          clone.classList.add('fade-out');
        });
        setTimeout(() => {
          clone.remove();
        }, 400);
      }
      mainImg.src = newSrc;
    }
    if (thumbWrapEl) {
      const track = thumbWrapEl.closest('.thumb-carousel-track') || thumbWrapEl.closest('.row');
      if (track) {
        track.querySelectorAll('.thumb-wrap').forEach(t => t.classList.remove('active'));
      }
      thumbWrapEl.classList.add('active');
    }
  };

  window.thumbPositions = {};
  window.slideThumbs = (id, direction) => {
    const track = document.getElementById('thumb-track-' + id);
    if (!track) return;
    const items = track.querySelectorAll('.thumb-carousel-item');
    if (items.length <= 4) return;

    if (window.thumbPositions[id] === undefined) {
      window.thumbPositions[id] = 0;
    }

    const maxIdx = items.length - 4;
    let newIdx = window.thumbPositions[id] + direction;
    if (newIdx < 0) newIdx = 0;
    if (newIdx > maxIdx) newIdx = maxIdx;

    window.thumbPositions[id] = newIdx;

    const shift = getThumbShift(track, newIdx);
    track.style.transform = `translate3d(-${shift}px, 0, 0)`;

    const wrap = track.closest('.thumb-carousel-wrap');
    if (wrap) {
      const prevBtn = wrap.querySelector('.thumb-carousel-prev');
      const nextBtn = wrap.querySelector('.thumb-carousel-next');
      if (prevBtn) prevBtn.disabled = (newIdx === 0);
      if (nextBtn) nextBtn.disabled = (newIdx === maxIdx);
    }
  };

  function getThumbShift(track, idx) {
    const containerWidth = track.parentElement.getBoundingClientRect().width;
    const itemWidth = (containerWidth - 24) / 4;
    return idx * (itemWidth + 8);
  }

  // Initialize carousel button states + swipe/drag on thumbnail strips
  document.querySelectorAll('.thumb-carousel-track').forEach(track => {
    const id = track.id.replace('thumb-track-', '');
    window.slideThumbs(id, 0);

    const container = track.parentElement;
    let startX = 0, startY = 0, dx = 0, axis = null, moved = false;
    container.addEventListener('touchstart', (e) => {
      startX = e.touches[0].clientX;
      startY = e.touches[0].clientY;
      dx = 0; axis = null; moved = false;
    }, { passive: true });
    container.addEventListener('touchmove', (e) => {
      const mx = e.touches[0].clientX - startX;
      const my = e.touches[0].clientY - startY;
      if (!axis && (Math.abs(mx) > 6 || Math.abs(my) > 6)) {
        axis = Math.abs(mx) > Math.abs(my) ? 'x' : 'y';
        if (axis === 'x') track.classList.add('is-dragging');
      }
      if (axis !== 'x') return;
      dx = mx;
      moved = true;
      const base = getThumbShift(track, window.thumbPositions[id] || 0);
      track.style.transform = `translate3d(${-base + dx * 0.9}px, 0, 0)`;
    }, { passive: true });
    const end = () => {
      track.classList.remove('is-dragging');
      if (axis === 'x' && moved) {
        const itemW = getThumbShift(track, 1) || 1;
        const steps = Math.round(-dx / itemW) || (Math.abs(dx) > 30 ? (dx < 0 ? 1 : -1) : 0);
        window.slideThumbs(id, steps);
      }
      axis = null;
    };
    container.addEventListener('touchend', end, { passive: true });
    container.addEventListener('touchcancel', end, { passive: true });
  });

  // Re-align thumbnail strips on resize (rAF-throttled)
  let thumbResizeTick = false;
  window.addEventListener('resize', () => {
    if (thumbResizeTick) return;
    thumbResizeTick = true;
    requestAnimationFrame(() => {
      document.querySelectorAll('.thumb-carousel-track').forEach(track => {
        window.slideThumbs(track.id.replace('thumb-track-', ''), 0);
      });
      thumbResizeTick = false;
    });
  });

  // Swipe on main product image to change photo (mobile, legacy galleries only)
  document.querySelectorAll('.product-gallery-wrap:not([data-shadcn-gallery]) .product-main-img-wrap').forEach(wrap => {
    const gallery = wrap.closest('.product-gallery-wrap');
    let sx = 0, sy = 0;
    wrap.addEventListener('touchstart', (e) => {
      sx = e.touches[0].clientX;
      sy = e.touches[0].clientY;
    }, { passive: true });
    wrap.addEventListener('touchend', (e) => {
      const ddx = e.changedTouches[0].clientX - sx;
      const ddy = e.changedTouches[0].clientY - sy;
      if (Math.abs(ddx) > 45 && Math.abs(ddx) > Math.abs(ddy)) {
        navigateGallery(gallery, ddx < 0 ? 1 : -1);
      }
    }, { passive: true });
  });

  // ── Product Gallery Prev/Next Button & Keyboard Navigation ──
  function navigateGallery(gallery, direction) {
    const thumbs = gallery.querySelectorAll('.thumb-wrap');
    if (thumbs.length <= 1) return;

    let activeIdx = -1;
    thumbs.forEach((thumb, idx) => {
      if (thumb.classList.contains('active')) {
        activeIdx = idx;
      }
    });

    if (activeIdx === -1) return;

    const newIdx = (activeIdx + direction + thumbs.length) % thumbs.length;
    const newThumb = thumbs[newIdx];

    newThumb.click();

    // If lightbox overlay is active, update the lightbox image source to match the new image
    const lightboxActive = document.querySelector('.lightbox-overlay.active');
    if (lightboxActive) {
      const mainImg = gallery.querySelector('.product-main-img');
      if (mainImg) {
        lightboxImg.src = mainImg.src;
        lightboxImg.alt = mainImg.alt;
      }
    }

    // Slide carousel to make sure the active thumb is visible
    const track = newThumb.closest('.thumb-carousel-track');
    if (track) {
      const id = track.id.replace('thumb-track-', '');
      if (window.thumbPositions && window.thumbPositions[id] !== undefined) {
        const pos = window.thumbPositions[id];
        if (newIdx < pos) {
          window.slideThumbs(id, newIdx - pos);
        } else if (newIdx >= pos + 4) {
          window.slideThumbs(id, newIdx - (pos + 3));
        }
      }
    }
  }

  const productGalleries = document.querySelectorAll('.product-gallery-wrap:not([data-shadcn-gallery])');
  productGalleries.forEach(gallery => {
    const mainImgWrap = gallery.querySelector('.product-main-img-wrap');
    if (!mainImgWrap) return;

    // Ensure relative positioning
    mainImgWrap.style.position = 'relative';

    // Create prev button
    const prevBtn = document.createElement('button');
    prevBtn.className = 'product-gallery-btn prev';
    prevBtn.innerHTML = '<svg class="ic" viewBox="0 0 24 24" width="1em" height="1em" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M15 18l-6-6 6-6"/></svg>';
    prevBtn.setAttribute('aria-label', 'Previous image');
    prevBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      navigateGallery(gallery, -1);
    });

    // Create next button
    const nextBtn = document.createElement('button');
    nextBtn.className = 'product-gallery-btn next';
    nextBtn.innerHTML = '<svg class="ic" viewBox="0 0 24 24" width="1em" height="1em" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M9 18l6-6-6-6"/></svg>';
    nextBtn.setAttribute('aria-label', 'Next image');
    nextBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      navigateGallery(gallery, 1);
    });

    mainImgWrap.appendChild(prevBtn);
    mainImgWrap.appendChild(nextBtn);
  });

  // Keyboard arrow keys navigation
  document.addEventListener('keydown', (e) => {
    if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;

    // Check if hero slider keyboard navigation is dominant (only if heroSlider is present on the page and active)
    const heroSlider = document.getElementById('heroSlider');
    if (heroSlider && document.body.contains(heroSlider)) {
      // If we are on homepage with hero slider, let homepage logic handle it, unless a specific gallery is focused or active
      return;
    }

    // Find the gallery that is most visible in the viewport
    let activeGallery = null;
    let maxVisibleHeight = 0;

    productGalleries.forEach(gallery => {
      const rect = gallery.getBoundingClientRect();
      const visibleHeight = Math.min(rect.bottom, window.innerHeight) - Math.max(rect.top, 0);
      if (visibleHeight > maxVisibleHeight) {
        maxVisibleHeight = visibleHeight;
        activeGallery = gallery;
      }
    });

    if (activeGallery && maxVisibleHeight > 100) {
      navigateGallery(activeGallery, e.key === 'ArrowLeft' ? -1 : 1);
    }
  });

  // ── Quick Product Search & Filter (Hick's Law Implementation)
  const productSearchInput = document.getElementById('productSearchInput');
  const productSearchClear = document.getElementById('productSearchClear');
  const productTags = document.querySelectorAll('.product-tag-btn');
  const productSections = document.querySelectorAll('section[id="universal-shafts"], section[id="gear-couplings"], section[id="gear-spindles"], section[id="safety-devices"], section[id="spare-parts"]');

  if (productSearchInput) {
    function filterProducts(query) {
      const q = query.trim().toLowerCase();

      if (productSearchClear) {
        productSearchClear.style.display = q ? 'block' : 'none';
      }

      productSections.forEach(section => {
        if (!q) {
          section.style.display = '';
          return;
        }
        const text = section.innerText.toLowerCase();
        if (text.includes(q)) {
          section.style.display = '';
        } else {
          section.style.display = 'none';
        }
      });
    }

    productSearchInput.addEventListener('input', function () {
      // Remove active from tags when typing custom search
      productTags.forEach(t => t.classList.remove('active'));
      filterProducts(this.value);
    });

    if (productSearchClear) {
      productSearchClear.addEventListener('click', function () {
        productSearchInput.value = '';
        filterProducts('');
        productSearchInput.focus();
        productTags.forEach(t => {
          if (t.dataset.target === 'all') t.classList.add('active');
          else t.classList.remove('active');
        });
      });
    }

    productTags.forEach(tag => {
      tag.addEventListener('click', function () {
        productTags.forEach(t => t.classList.remove('active'));
        this.classList.add('active');
        const target = this.dataset.target;

        if (target === 'all') {
          productSearchInput.value = '';
          filterProducts('');
        } else {
          const targetSection = document.getElementById(target);
          if (targetSection) {
            productSections.forEach(s => s.style.display = '');
            targetSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
          }
        }
      });
    });
  }

  // ── Language Switcher UI Interaction
  const langButtons = document.querySelectorAll('.lang-btn');
  if (langButtons.length > 0) {
    const savedLang = localStorage.getItem('pn_lang') || 'vi';
    langButtons.forEach(btn => {
      if (btn.dataset.lang === savedLang) {
        btn.classList.add('active');
      } else {
        btn.classList.remove('active');
      }

      btn.addEventListener('click', function () {
        const lang = this.dataset.lang;
        localStorage.setItem('pn_lang', lang);
        langButtons.forEach(b => b.classList.toggle('active', b.dataset.lang === lang));
      });
    });
  }
});

/* ============================================================
   Card Split Hover — Lightweight Splitting & Touch Handler
   ============================================================ */
document.addEventListener('DOMContentLoaded', function () {
  const splitCards = document.querySelectorAll('.card-split-hover');
  if (!splitCards.length) return;

  function splitCharsInNode(el) {
    const rawText = el.textContent.trim();
    if (rawText && !el.getAttribute('aria-label')) {
      el.setAttribute('aria-label', rawText);
    }
    let charIdx = 0;
    const walk = (node) => {
      if (node.nodeType === Node.TEXT_NODE) {
        const text = node.textContent.replace(/\s+/g, ' ');
        if (!text.trim() && text !== ' ') return;
        const frag = document.createDocumentFragment();
        for (const ch of text) {
          const span = document.createElement('span');
          span.className = ch === ' ' ? 'split-char is-space' : 'split-char';
          span.setAttribute('aria-hidden', 'true');
          span.style.setProperty('--char-index', charIdx++);
          span.textContent = ch === ' ' ? '\u00A0' : ch;
          frag.appendChild(span);
        }
        node.parentNode.replaceChild(frag, node);
      } else if (node.nodeType === Node.ELEMENT_NODE && !node.classList.contains('ic')) {
        Array.from(node.childNodes).forEach(walk);
      }
    };
    Array.from(el.childNodes).forEach(walk);
  }

  function splitWordsInNode(el) {
    const rawText = el.textContent.trim();
    if (rawText && !el.getAttribute('aria-label')) {
      el.setAttribute('aria-label', rawText);
    }
    let wordIdx = 0;
    const walk = (node) => {
      if (node.nodeType === Node.TEXT_NODE) {
        const parts = node.textContent.replace(/\s+/g, ' ').split(' ');
        const frag = document.createDocumentFragment();
        parts.forEach((word, idx) => {
          if (word) {
            const span = document.createElement('span');
            span.className = 'split-word';
            span.setAttribute('aria-hidden', 'true');
            span.style.setProperty('--word-index', wordIdx++);
            span.textContent = word;
            frag.appendChild(span);
          }
          if (idx < parts.length - 1) {
            frag.appendChild(document.createTextNode(' '));
          }
        });
        node.parentNode.replaceChild(frag, node);
      } else if (node.nodeType === Node.ELEMENT_NODE && !node.classList.contains('ic')) {
        Array.from(node.childNodes).forEach(walk);
      }
    };
    Array.from(el.childNodes).forEach(walk);
  }

  splitCards.forEach(card => {
    card.querySelectorAll('[data-split="chars"]').forEach(splitCharsInNode);
    card.querySelectorAll('[data-split="words"]').forEach(splitWordsInNode);

    // Touch tap-to-reveal (first tap reveals split hover, second tap follows link)
    card.addEventListener('click', function (e) {
      const isTouch = window.matchMedia('(hover: none)').matches;
      if (isTouch && !this.classList.contains('is-revealed')) {
        e.preventDefault();
        splitCards.forEach(c => {
          if (c !== this) c.classList.remove('is-revealed');
        });
        this.classList.add('is-revealed');
      }
    });
  });

  // Tap outside to dismiss revealed card on touch devices
  document.addEventListener('click', function (e) {
    if (!e.target.closest('.card-split-hover')) {
      splitCards.forEach(c => c.classList.remove('is-revealed'));
    }
  });
});

/* ============================================================
   shadcn/ui Carousel (Embla Carousel for Products Page)
   ============================================================ */
document.addEventListener('DOMContentLoaded', function () {
  if (typeof EmblaCarousel === 'undefined') return;

  const galleries = document.querySelectorAll('[data-shadcn-gallery]');
  galleries.forEach(gallery => {
    const mainRoot = gallery.querySelector('[data-slot="carousel"]');
    const mainViewport = gallery.querySelector('[data-slot="carousel-content"]');
    const prevBtn = gallery.querySelector('[data-slot="carousel-previous"]');
    const nextBtn = gallery.querySelector('[data-slot="carousel-next"]');
    const counterEl = gallery.querySelector('.pn-carousel-counter');
    const thumbViewport = gallery.querySelector('.pn-thumb-viewport');
    const thumbBtns = Array.from(gallery.querySelectorAll('.pn-thumb-item'));
    const total = thumbBtns.length;

    if (!mainViewport) return;

    const emblaMain = EmblaCarousel(mainViewport, {
      loop: false,
      align: 'start',
      duration: 28,
    });

    const emblaThumbs = thumbViewport
      ? EmblaCarousel(thumbViewport, {
          containScroll: 'keepSnaps',
          dragFree: true,
        })
      : null;

    const syncState = () => {
      const idx = emblaMain.selectedScrollSnap();
      if (prevBtn) prevBtn.disabled = !emblaMain.canScrollPrev();
      if (nextBtn) nextBtn.disabled = !emblaMain.canScrollNext();
      if (counterEl && total > 0) counterEl.textContent = `${idx + 1} / ${total}`;

      thumbBtns.forEach((btn, i) => {
        btn.classList.toggle('is-active', i === idx);
        btn.setAttribute('aria-current', i === idx ? 'true' : 'false');
      });

      if (emblaThumbs) emblaThumbs.scrollTo(idx);
    };

    if (prevBtn) prevBtn.addEventListener('click', () => emblaMain.scrollPrev());
    if (nextBtn) nextBtn.addEventListener('click', () => emblaMain.scrollNext());

    thumbBtns.forEach((btn, idx) => {
      btn.addEventListener('click', () => emblaMain.scrollTo(idx));
    });

    if (mainRoot) {
      mainRoot.setAttribute('tabindex', '0');
      mainRoot.addEventListener('keydown', (e) => {
        if (e.key === 'ArrowLeft') {
          e.preventDefault();
          emblaMain.scrollPrev();
        } else if (e.key === 'ArrowRight') {
          e.preventDefault();
          emblaMain.scrollNext();
        }
      });
    }

    emblaMain.on('select', syncState);
    emblaMain.on('reInit', syncState);
    syncState();
  });

  /* ============================================================
     shadcn/ui + Embla Customer Carousel (Home & Customers Pages)
     ============================================================ */
  const customerCarousels = document.querySelectorAll('[data-customer-carousel]');
  if (customerCarousels.length && typeof EmblaCarousel !== 'undefined') {
    const prefersReducedMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    customerCarousels.forEach(carousel => {
      const viewport = carousel.querySelector('[data-slot="carousel-content"]');
      const prevBtn = carousel.querySelector('[data-slot="carousel-previous"]');
      const nextBtn = carousel.querySelector('[data-slot="carousel-next"]');
      const dotsWrap = carousel.querySelector('[data-slot="carousel-dots"]');
      if (!viewport) return;

      const embla = EmblaCarousel(viewport, {
        loop: true,
        align: 'start',
        slidesToScroll: 1,
        duration: 26,
      });

      // Build dot indicators synced with scroll snaps
      let dotBtns = [];
      const buildDots = () => {
        if (!dotsWrap) return;
        const snaps = embla.scrollSnapList();
        dotsWrap.innerHTML = '';
        dotBtns = snaps.map((_, i) => {
          const dot = document.createElement('button');
          dot.type = 'button';
          dot.className = 'pn-carousel-dot';
          dot.setAttribute('aria-label', `Go to slide ${i + 1}`);
          dot.addEventListener('click', () => {
            embla.scrollTo(i);
            restartAutoplay();
          });
          dotsWrap.appendChild(dot);
          return dot;
        });
      };

      const syncDots = () => {
        const activeIdx = embla.selectedScrollSnap();
        dotBtns.forEach((dot, i) => {
          const isActive = i === activeIdx;
          dot.classList.toggle('is-active', isActive);
          dot.setAttribute('aria-current', isActive ? 'true' : 'false');
        });
      };

      // Smooth autoplay with pause on hover / pointer drag / focus
      const AUTOPLAY_DELAY = 3200;
      let autoplayTimer = null;
      let isPaused = false;

      const stopAutoplay = () => {
        if (autoplayTimer) {
          clearInterval(autoplayTimer);
          autoplayTimer = null;
        }
      };

      const startAutoplay = () => {
        if (prefersReducedMotion || isPaused) return;
        stopAutoplay();
        autoplayTimer = setInterval(() => {
          if (!document.hidden && !isPaused) {
            embla.scrollNext();
          }
        }, AUTOPLAY_DELAY);
      };

      const restartAutoplay = () => {
        stopAutoplay();
        startAutoplay();
      };

      if (prevBtn) {
        prevBtn.addEventListener('click', () => {
          embla.scrollPrev();
          restartAutoplay();
        });
      }
      if (nextBtn) {
        nextBtn.addEventListener('click', () => {
          embla.scrollNext();
          restartAutoplay();
        });
      }

      carousel.setAttribute('tabindex', '0');
      carousel.addEventListener('keydown', (e) => {
        if (e.key === 'ArrowLeft') {
          e.preventDefault();
          embla.scrollPrev();
          restartAutoplay();
        } else if (e.key === 'ArrowRight') {
          e.preventDefault();
          embla.scrollNext();
          restartAutoplay();
        }
      });

      carousel.addEventListener('mouseenter', () => { isPaused = true; stopAutoplay(); });
      carousel.addEventListener('mouseleave', () => { isPaused = false; startAutoplay(); });
      carousel.addEventListener('focusin', () => { isPaused = true; stopAutoplay(); });
      carousel.addEventListener('focusout', () => { isPaused = false; startAutoplay(); });
      embla.on('pointerDown', () => { stopAutoplay(); });
      embla.on('pointerUp', () => { startAutoplay(); });

      embla.on('select', syncDots);
      embla.on('reInit', () => {
        buildDots();
        syncDots();
      });

      buildDots();
      syncDots();
      startAutoplay();
    });
  }
});
