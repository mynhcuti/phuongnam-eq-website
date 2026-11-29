/* ============================================================
   PHUONG NAM — GSAP 3.15 Motion & Text Design System
   Uses self-hosted GSAP + ScrollTrigger + SplitText + ScrambleTextPlugin
   + TextPlugin + Flip + Draggable + InertiaPlugin + CustomEase
   ============================================================ */
document.addEventListener('DOMContentLoaded', function () {
  if (typeof gsap === 'undefined') return;

  // Register all available GSAP plugins safely
  const pluginsToRegister = [];
  if (typeof ScrollTrigger !== 'undefined') pluginsToRegister.push(ScrollTrigger);
  if (typeof ScrollToPlugin !== 'undefined') pluginsToRegister.push(ScrollToPlugin);
  if (typeof CustomEase !== 'undefined') pluginsToRegister.push(CustomEase);
  if (typeof SplitText !== 'undefined') pluginsToRegister.push(SplitText);
  if (typeof ScrambleTextPlugin !== 'undefined') pluginsToRegister.push(ScrambleTextPlugin);
  if (typeof TextPlugin !== 'undefined') pluginsToRegister.push(TextPlugin);
  if (typeof Draggable !== 'undefined') pluginsToRegister.push(Draggable);
  if (typeof InertiaPlugin !== 'undefined') pluginsToRegister.push(InertiaPlugin);
  if (typeof Flip !== 'undefined') pluginsToRegister.push(Flip);
  if (typeof DrawSVGPlugin !== 'undefined') pluginsToRegister.push(DrawSVGPlugin);
  if (pluginsToRegister.length) gsap.registerPlugin(...pluginsToRegister);

  // Brand custom easing curves
  const EASE_OUT = (typeof CustomEase !== 'undefined')
    ? CustomEase.create('pnEase', '0.22, 1, 0.36, 1')
    : 'power3.out';
  const EASE_SNAPPY = (typeof CustomEase !== 'undefined')
    ? CustomEase.create('pnSnappy', '0.16, 1, 0.3, 1')
    : 'power4.out';

  const hasST = typeof ScrollTrigger !== 'undefined';
  const hasSplit = typeof SplitText !== 'undefined';
  const hasScramble = typeof ScrambleTextPlugin !== 'undefined';
  const hasText = typeof TextPlugin !== 'undefined';

  const SCRAMBLE_CHARS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789/·-';

  // Helper: check if an element should never be touched by global SplitText
  function isProtectedText(el) {
    if (!el || el.dataset.pnSplit === '1') return true;
    if (el.closest('.card-split-hover') || el.closest('#heroSlider')) return true;
    return false;
  }

  // Helper: safely scramble leaf text elements without wiping child tags
  function scrambleReveal(tl, el, position, duration = 0.68) {
    if (!el) return;
    if (hasScramble && el.children.length === 0 && el.textContent.trim().length > 0) {
      tl.fromTo(el,
        { opacity: 0.35 },
        {
          opacity: 1,
          duration: duration,
          scrambleText: {
            text: '{original}',
            chars: SCRAMBLE_CHARS,
            speed: 0.6,
          },
          ease: 'none',
        },
        position
      );
    } else {
      tl.from(el, { x: -14, opacity: 0, duration: 0.5, ease: EASE_OUT }, position);
    }
  }

  // Helper: responsive autoSplit masked line reveal for editorial/lead paragraphs
  function setupEditorialLinesReveal(el, triggerEl, startPos = 'top 89%', delay = 0) {
    if (!el || isProtectedText(el) || !el.textContent.trim()) return;
    el.dataset.pnSplit = '1';

    if (hasSplit) {
      let hasPlayed = false;
      SplitText.create(el, {
        type: 'lines',
        mask: 'lines',
        linesClass: 'pn-split-line',
        autoSplit: true,
        aria: 'auto',
        onSplit(self) {
          if (hasPlayed || !self.lines.length) return;
          const animVars = {
            yPercent: 105,
            opacity: 0,
            duration: 0.68,
            stagger: 0.055,
            delay: delay,
            ease: EASE_OUT,
            onComplete: () => { hasPlayed = true; }
          };
          if (hasST && triggerEl !== null) {
            animVars.scrollTrigger = {
              trigger: triggerEl || el,
              start: startPos,
              once: true,
            };
          }
          return gsap.from(self.lines, animVars);
        }
      });
    } else if (hasST) {
      gsap.from(el, {
        y: 16,
        opacity: 0,
        duration: 0.6,
        delay: delay,
        ease: EASE_OUT,
        scrollTrigger: {
          trigger: triggerEl || el,
          start: startPos,
          once: true,
        }
      });
    }
  }

  // Filter .fade-in-up elements: skip columns that directly wrap .section-title so
  // inner SplitText / ScrambleText timelines animate crisply without double-offsetting
  const allFadeEls = gsap.utils.toArray('.fade-in-up');
  const fadeEls = [];
  allFadeEls.forEach(el => {
    if (el.querySelector(':scope > .section-title, :scope > div > .section-title')) {
      el.classList.add('visible');
      gsap.set(el, { opacity: 1, y: 0, clearProps: 'transform' });
    } else {
      fadeEls.push(el);
    }
  });

  const mm = gsap.matchMedia();

  // ── Reduced motion: reveal everything immediately without motion ──
  mm.add('(prefers-reduced-motion: reduce)', () => {
    gsap.set('.fade-in-up', { opacity: 1, y: 0, clearProps: 'transform' });
    document.querySelectorAll('.fade-in-up').forEach(el => el.classList.add('visible'));
  });

  // ── Full GSAP Motion & Text System when motion is allowed ──
  mm.add('(prefers-reduced-motion: no-preference)', () => {

    // 1. Top Bar Credo TextPlugin Reveal + Scroll Progress Bar
    const topCredo = document.querySelector('.top-bar span.d-lg-inline');
    if (topCredo && hasText && topCredo.children.length === 0) {
      const fullCredo = topCredo.textContent.trim();
      const w = topCredo.offsetWidth;
      if (w > 0) topCredo.style.minWidth = w + 'px';
      gsap.fromTo(topCredo,
        { opacity: 0.5, text: '' },
        {
          opacity: 1,
          duration: 0.85,
          text: { value: fullCredo, delimiter: ' ' },
          ease: 'none',
          onComplete: () => { topCredo.style.minWidth = ''; }
        }
      );
    }

    if (hasST) {
      let progressBar = document.querySelector('.pn-scroll-progress');
      if (!progressBar) {
        progressBar = document.createElement('div');
        progressBar.className = 'pn-scroll-progress';
        progressBar.setAttribute('aria-hidden', 'true');
        document.body.appendChild(progressBar);
      }
      gsap.to(progressBar, {
        scaleX: 1,
        ease: 'none',
        scrollTrigger: {
          trigger: document.documentElement,
          start: 'top top',
          end: 'bottom bottom',
          scrub: 0.2,
        }
      });
    }

    // 2. Homepage Hero Bottom Strip Badges (index.html)
    const heroStripItems = document.querySelectorAll('.hero-strip .hero-strip-item');
    if (heroStripItems.length) {
      heroStripItems.forEach((item, idx) => {
        if (hasScramble && item.children.length === 0) {
          gsap.fromTo(item,
            { opacity: 0 },
            {
              opacity: 1,
              duration: 0.7,
              delay: 0.35 + idx * 0.08,
              scrambleText: {
                text: '{original}',
                chars: SCRAMBLE_CHARS,
                speed: 0.65,
              },
              ease: 'none',
            }
          );
        } else {
          gsap.from(item, { opacity: 0, y: 8, duration: 0.45, delay: 0.35 + idx * 0.07, ease: EASE_OUT });
        }
      });
    }

    // 3. Inner Page Hero Entrance (.page-hero: SplitText chars/words + ScrambleText eyebrow + SplitText lines)
    const pageHero = document.querySelector('.page-hero');
    if (pageHero) {
      const tl = gsap.timeline({ defaults: { ease: EASE_OUT } });
      const breadcrumb = pageHero.querySelector('.breadcrumb');
      const label = pageHero.querySelector('.section-label');
      const h1 = pageHero.querySelector('h1');
      const lead = pageHero.querySelector('p');

      if (breadcrumb) tl.from(breadcrumb, { y: 12, opacity: 0, duration: 0.45 }, 0.04);
      if (label) scrambleReveal(tl, label, 0.1, 0.65);

      if (h1 && !isProtectedText(h1)) {
        h1.dataset.pnSplit = '1';
        if (hasSplit) {
          const splitH1 = SplitText.create(h1, {
            type: 'words,chars',
            mask: 'words',
            wordsClass: 'pn-split-word',
            charsClass: 'pn-split-char',
            aria: 'auto',
          });
          tl.from(splitH1.chars, {
            yPercent: 115,
            opacity: 0,
            duration: 0.72,
            stagger: 0.022,
            ease: EASE_SNAPPY,
          }, 0.16);
        } else {
          tl.from(h1, { y: 24, opacity: 0, duration: 0.7 }, 0.16);
        }
      }

      if (lead) {
        setupEditorialLinesReveal(lead, null, 'top 95%', 0.32);
      }
    }

    // 4. Global Section Headers (.section-label ScrambleText + .section-title SplitText + .gold-divider)
    if (hasST) {
      document.querySelectorAll('section .section-title, .cta-banner h2').forEach(title => {
        if (title.closest('.page-hero') || isProtectedText(title)) return;
        title.dataset.pnSplit = '1';

        const container = title.parentElement;
        const label = container ? container.querySelector('.section-label') : null;
        const divider = container ? container.querySelector('.gold-divider') : null;

        const tl = gsap.timeline({
          scrollTrigger: {
            trigger: title,
            start: 'top 90%',
            once: true,
          }
        });

        if (label) {
          scrambleReveal(tl, label, 0, 0.65);
        }

        if (hasSplit) {
          let titlePlayed = false;
          SplitText.create(title, {
            type: 'lines,words',
            mask: 'lines',
            linesClass: 'pn-split-line',
            wordsClass: 'pn-split-word',
            autoSplit: true,
            aria: 'auto',
            onSplit(self) {
              if (titlePlayed || !self.words.length) return;
              return gsap.from(self.words, {
                yPercent: 112,
                opacity: 0,
                duration: 0.72,
                stagger: 0.042,
                ease: EASE_SNAPPY,
                scrollTrigger: {
                  trigger: title,
                  start: 'top 90%',
                  once: true,
                },
                onComplete: () => { titlePlayed = true; }
              });
            }
          });
        } else {
          tl.from(title, { y: 22, opacity: 0, duration: 0.68, ease: EASE_OUT }, 0.06);
        }

        if (divider) {
          tl.from(divider, {
            scaleX: 0,
            transformOrigin: divider.classList.contains('left') ? 'left center' : 'center center',
            duration: 0.65,
            ease: EASE_OUT,
          }, 0.18);
        }
      });

      // Editorial Lead Paragraphs & Product Descriptions (SplitText masked lines)
      document.querySelectorAll(
        '.section-subtitle, .product-details-desc, .cta-banner p, .maina-editorial-desc, .maina-ind-desc'
      ).forEach(p => {
        if (p.closest('.page-hero')) return;
        setupEditorialLinesReveal(p, p, 'top 90%', 0.06);
      });
    }

    // 5. Unified ScrollTrigger.batch for .fade-in-up elements (instant for above-fold items)
    if (hasST && fadeEls.length) {
      const vh = window.innerHeight || document.documentElement.clientHeight;
      const immediateEls = [];
      const deferredEls = [];

      fadeEls.forEach(el => {
        const rect = el.getBoundingClientRect();
        if (rect.top < vh * 0.92) {
          immediateEls.push(el);
        } else {
          deferredEls.push(el);
        }
      });

      if (immediateEls.length) {
        gsap.fromTo(immediateEls,
          { opacity: 0, y: 20 },
          {
            opacity: 1,
            y: 0,
            duration: 0.6,
            stagger: 0.07,
            ease: EASE_OUT,
            clearProps: 'transform',
            onComplete: () => {
              immediateEls.forEach(el => el.classList.add('visible'));
            }
          }
        );
      }

      if (deferredEls.length) {
        gsap.set(deferredEls, { opacity: 0, y: 26 });
        ScrollTrigger.batch(deferredEls, {
          start: 'top 90%',
          once: true,
          onEnter: (batch) => {
            gsap.to(batch, {
              opacity: 1,
              y: 0,
              duration: 0.7,
              stagger: 0.08,
              ease: EASE_OUT,
              overwrite: 'auto',
              clearProps: 'transform',
              onComplete: () => {
                batch.forEach(el => el.classList.add('visible'));
              }
            });
          }
        });
      }
    }

    // 6. Index Page: Stats ScrambleText + Why-Us + Editorial SplitText + Customers
    if (hasST) {
      if (hasScramble) {
        document.querySelectorAll('.stats-section .stat-label').forEach((lbl, i) => {
          gsap.fromTo(lbl,
            { opacity: 0.4 },
            {
              opacity: 1,
              duration: 0.9,
              delay: i * 0.08,
              scrambleText: { text: '{original}', chars: SCRAMBLE_CHARS, speed: 0.5 },
              scrollTrigger: {
                trigger: '.stats-section',
                start: 'top 86%',
                once: true,
              }
            }
          );
        });
      }

      // Why-Us bullets
      const whySection = document.querySelector('.why-section');
      if (whySection) {
        const bullets = whySection.querySelectorAll('.why-bullet');
        if (bullets.length) {
          gsap.from(bullets, {
            scale: 0,
            duration: 0.5,
            stagger: 0.1,
            ease: 'back.out(2)',
            scrollTrigger: { trigger: whySection, start: 'top 82%', once: true }
          });
        }
      }

      // MAINA Editorial Parallax & SplitText on Homepage
      const editorialSection = document.querySelector('.maina-editorial-section');
      if (editorialSection) {
        const edImg = editorialSection.querySelector('.maina-editorial-image img');
        const edLabel = editorialSection.querySelector('.maina-editorial-label');
        const edTitle = editorialSection.querySelector('.maina-editorial-title');
        const edSub = editorialSection.querySelector('.maina-editorial-sub');
        const edRule = editorialSection.querySelector('.maina-editorial-rule');

        if (edImg) {
          gsap.fromTo(edImg,
            { yPercent: -8, scale: 1.08 },
            {
              yPercent: 8,
              scale: 1.08,
              ease: 'none',
              scrollTrigger: {
                trigger: editorialSection,
                start: 'top bottom',
                end: 'bottom top',
                scrub: true,
              }
            }
          );
        }

        const edTl = gsap.timeline({
          scrollTrigger: { trigger: editorialSection, start: 'top 80%', once: true }
        });

        if (edLabel) scrambleReveal(edTl, edLabel, 0, 0.65);

        if (edTitle && hasSplit && !isProtectedText(edTitle)) {
          edTitle.dataset.pnSplit = '1';
          const splitEd = SplitText.create(edTitle, {
            type: 'chars',
            mask: 'chars',
            charsClass: 'pn-split-char',
            aria: 'auto',
          });
          edTl.from(splitEd.chars, {
            yPercent: 115,
            opacity: 0,
            duration: 0.72,
            stagger: 0.05,
            ease: EASE_SNAPPY,
          }, 0.08);
        }

        if (edSub && hasText && edSub.children.length === 0) {
          const fullSub = edSub.textContent.trim();
          const h = edSub.offsetHeight;
          if (h > 0) edSub.style.minHeight = h + 'px';
          edTl.fromTo(edSub,
            { opacity: 0, text: '' },
            {
              opacity: 1,
              duration: 0.65,
              text: { value: fullSub, delimiter: ' ' },
              ease: 'none',
              onComplete: () => { edSub.style.minHeight = ''; }
            },
            0.25
          );
        }

        if (edRule) {
          edTl.from(edRule, {
            scaleX: 0,
            transformOrigin: 'left center',
            duration: 0.7,
            ease: EASE_OUT,
          }, 0.22);
        }
      }

      // Homepage Customers wave (carousel-aware so off-screen slides stay visible)
      const homeCustomerCarousel = document.querySelector('.customers-section [data-customer-carousel]');
      if (homeCustomerCarousel) {
        gsap.fromTo(homeCustomerCarousel,
          { opacity: 0, y: 24 },
          {
            opacity: 1,
            y: 0,
            duration: 0.7,
            ease: EASE_OUT,
            clearProps: 'transform',
            scrollTrigger: {
              trigger: homeCustomerCarousel,
              start: 'top 88%',
              once: true,
            }
          }
        );
      } else {
        const homeCustomerCards = gsap.utils.toArray('.customers-section .customer-logo-wrapper');
        if (homeCustomerCards.length) {
          gsap.set(homeCustomerCards, { opacity: 0, y: 24 });
          ScrollTrigger.batch(homeCustomerCards, {
            start: 'top 88%',
            once: true,
            onEnter: (batch) => {
              gsap.to(batch, {
                opacity: 1,
                y: 0,
                duration: 0.65,
                stagger: 0.06,
                ease: EASE_OUT,
              });
            }
          });
        }
      }
    }

    // 7. About Page: Industrial SplitText/TextPlugin/ScrambleText + Capabilities + Draggable Timeline
    if (hasST) {
      // Scramble numeric icons ("01", "02", "03") on Key Strengths cards
      if (hasScramble) {
        document.querySelectorAll('.overview-icon').forEach((icon, idx) => {
          if (icon.children.length === 0) {
            gsap.fromTo(icon,
              { opacity: 0.3 },
              {
                opacity: 1,
                duration: 0.65,
                delay: idx * 0.08,
                scrambleText: { text: '{original}', chars: '0123456789', speed: 0.5 },
                scrollTrigger: { trigger: icon, start: 'top 88%', once: true }
              }
            );
          }
        });
      }

      const indSection = document.querySelector('.maina-industrial-section');
      if (indSection) {
        const indImg = indSection.querySelector('.maina-industrial-image img');
        const indLabel = indSection.querySelector('.maina-ind-label');
        const indTitle = indSection.querySelector('.maina-ind-title');
        const indSubFull = indSection.querySelector('.maina-ind-subtitle-full');
        const indTagline = indSection.querySelector('.maina-ind-tagline');
        const indRule = indSection.querySelector('.maina-ind-rule');

        if (indImg) {
          gsap.fromTo(indImg,
            { yPercent: -8, scale: 1.08 },
            {
              yPercent: 8,
              scale: 1.08,
              ease: 'none',
              scrollTrigger: {
                trigger: indSection,
                start: 'top bottom',
                end: 'bottom top',
                scrub: true,
              }
            }
          );
        }

        const indTl = gsap.timeline({
          scrollTrigger: { trigger: indSection, start: 'top 80%', once: true }
        });

        if (indLabel) scrambleReveal(indTl, indLabel, 0, 0.65);

        if (indTitle && hasSplit && !isProtectedText(indTitle)) {
          indTitle.dataset.pnSplit = '1';
          const splitInd = SplitText.create(indTitle, {
            type: 'chars',
            mask: 'chars',
            charsClass: 'pn-split-char',
            aria: 'auto',
          });
          indTl.from(splitInd.chars, {
            yPercent: 115,
            opacity: 0,
            duration: 0.72,
            stagger: 0.05,
            ease: EASE_SNAPPY,
          }, 0.08);
        }

        if (indSubFull && hasText && indSubFull.children.length === 0) {
          const fullSubText = indSubFull.textContent.trim();
          const h = indSubFull.offsetHeight;
          if (h > 0) indSubFull.style.minHeight = h + 'px';
          indTl.fromTo(indSubFull,
            { opacity: 0, text: '' },
            {
              opacity: 1,
              duration: 0.7,
              text: { value: fullSubText, delimiter: ' ' },
              ease: 'none',
              onComplete: () => { indSubFull.style.minHeight = ''; }
            },
            0.22
          );
        }

        if (indTagline && hasScramble && indTagline.children.length === 0) {
          scrambleReveal(indTl, indTagline, 0.3, 0.75);
        }

        if (indRule) {
          indTl.from(indRule, {
            scaleX: 0,
            transformOrigin: 'left center',
            duration: 0.65,
            ease: EASE_OUT,
          }, 0.28);
        }

        const capItems = indSection.querySelectorAll('.maina-cap-item');
        if (capItems.length) {
          gsap.from(capItems, {
            y: 20,
            opacity: 0,
            duration: 0.6,
            stagger: 0.07,
            ease: EASE_OUT,
            scrollTrigger: { trigger: '.maina-cap-grid', start: 'top 85%', once: true }
          });
        }

        const badges = indSection.querySelectorAll('.maina-cert-badge, .maina-ref-list span');
        if (badges.length) {
          gsap.from(badges, {
            scale: 0.85,
            opacity: 0,
            duration: 0.45,
            stagger: 0.05,
            ease: 'back.out(1.6)',
            scrollTrigger: { trigger: '.maina-cert-ref-row', start: 'top 88%', once: true }
          });
          if (hasScramble) {
            indSection.querySelectorAll('.maina-cert-badge').forEach((b, i) => {
              gsap.to(b, {
                duration: 0.7,
                delay: i * 0.1,
                scrambleText: { text: '{original}', chars: 'ISO0123456789', speed: 0.55 },
                scrollTrigger: { trigger: '.maina-cert-ref-row', start: 'top 88%', once: true }
              });
            });
          }
        }
      }
    }

    // Horizontal Timeline with Draggable + InertiaPlugin + ScrambleText Years (about.html)
    const timelineWrapper = document.getElementById('timelineWrapper');
    const timelineTrack = timelineWrapper ? timelineWrapper.querySelector('.timeline-horizontal-track') : null;
    if (timelineWrapper && timelineTrack && typeof Draggable !== 'undefined') {
      timelineWrapper.classList.add('is-draggable');

      const getBounds = () => {
        const maxDrag = Math.min(0, timelineWrapper.clientWidth - timelineTrack.scrollWidth);
        return { minX: maxDrag, maxX: 0 };
      };

      const draggableInstance = Draggable.create(timelineTrack, {
        type: 'x',
        bounds: getBounds(),
        inertia: typeof InertiaPlugin !== 'undefined',
        edgeResistance: 0.72,
        dragResistance: 0.05,
        cursor: 'grab',
        activeCursor: 'grabbing',
        allowNativeTouchScrolling: true,
        onPress() {
          timelineWrapper.classList.add('is-grabbing');
        },
        onRelease() {
          timelineWrapper.classList.remove('is-grabbing');
        }
      })[0];

      window.addEventListener('resize', () => {
        if (draggableInstance) {
          draggableInstance.applyBounds(getBounds());
        }
      });

      if (hasST) {
        const tlCards = timelineTrack.querySelectorAll('.timeline-horizontal-item');
        if (tlCards.length) {
          gsap.from(tlCards, {
            y: 28,
            opacity: 0,
            duration: 0.65,
            stagger: 0.06,
            ease: EASE_OUT,
            scrollTrigger: {
              trigger: '.timeline-horizontal-section',
              start: 'top 80%',
              once: true,
            }
          });
        }

        if (hasScramble) {
          timelineTrack.querySelectorAll('.timeline-year').forEach((yr, idx) => {
            if (yr.children.length === 0) {
              gsap.to(yr, {
                duration: 0.65,
                delay: Math.min(idx * 0.05, 0.5),
                scrambleText: { text: '{original}', chars: '0123456789', speed: 0.55 },
                scrollTrigger: {
                  trigger: '.timeline-horizontal-section',
                  start: 'top 80%',
                  once: true,
                }
              });
            }
          });
        }
      }
    }

    // 8. Products Page: Flip Filter/Search + Dynamic Search Hint + Spec Table Stagger + Active Subnav
    const productSections = Array.from(document.querySelectorAll(
      'section[id="universal-shafts"], section[id="gear-couplings"], section[id="gear-spindles"], section[id="safety-devices"], section[id="spare-parts"]'
    ));

    if (productSections.length) {
      const productSearchClear = document.getElementById('productSearchClear');
      const productTags = document.querySelectorAll('.product-tag-btn');
      let activeSearchInput = document.getElementById('productSearchInput');

      // Override product search/filter with smooth GSAP Flip layout transitions
      if (typeof Flip !== 'undefined') {
        window.pnFlipFilterProducts = function (query) {
          const q = (query || '').trim().toLowerCase();
          if (productSearchClear) {
            productSearchClear.style.display = q ? 'block' : 'none';
          }
          const state = Flip.getState(productSections);
          productSections.forEach(section => {
            const matches = !q || section.textContent.toLowerCase().includes(q);
            section.style.display = matches ? '' : 'none';
          });
          Flip.from(state, {
            duration: 0.48,
            ease: EASE_OUT,
            absolute: false,
            onEnter: els => gsap.fromTo(els, { opacity: 0, y: 18 }, { opacity: 1, y: 0, duration: 0.45, ease: EASE_OUT }),
            onComplete: () => { if (hasST) ScrollTrigger.refresh(); }
          });
        };

        if (activeSearchInput) {
          const newInput = activeSearchInput.cloneNode(true);
          activeSearchInput.parentNode.replaceChild(newInput, activeSearchInput);
          activeSearchInput = newInput;

          activeSearchInput.addEventListener('input', function () {
            productTags.forEach(t => t.classList.remove('active'));
            window.pnFlipFilterProducts(this.value);
          });
          if (productSearchClear) {
            productSearchClear.addEventListener('click', function () {
              activeSearchInput.value = '';
              window.pnFlipFilterProducts('');
              activeSearchInput.focus();
              productTags.forEach(t => t.classList.toggle('active', t.dataset.target === 'all'));
            });
          }
          productTags.forEach(tag => {
            tag.addEventListener('click', function () {
              if (this.dataset.target === 'all') {
                activeSearchInput.value = '';
                window.pnFlipFilterProducts('');
              }
            });
          });
        }
      }

      // Dynamic typewriter placeholder hints for Product Search (pauses on focus/input)
      if (activeSearchInput) {
        const searchHints = [
          'Tìm kiếm nhanh mã sản phẩm (ví dụ: HISHAFT®, Cardan, Tunnel...)',
          'Tìm kiếm nhanh dòng khớp nối (ví dụ: GO-A, G20, G35, HS 36,500 rpm...)',
          'Tìm kiếm nhanh trục cán thép (ví dụ: HISPINDLE®, Gear Spindles...)',
          'Tìm kiếm nhanh thiết bị an toàn (ví dụ: HYDRO-SAFE®, BIBBIGARD®...)',
        ];
        let hintIdx = 0;
        let hintProxy = { text: searchHints[0] };
        let hintTween = null;

        const cyclePlaceholder = () => {
          if (document.activeElement === activeSearchInput || activeSearchInput.value) return;
          hintIdx = (hintIdx + 1) % searchHints.length;
          const nextText = searchHints[hintIdx];
          if (hasText) {
            const dummy = document.createElement('span');
            dummy.textContent = hintProxy.text;
            hintTween = gsap.to(dummy, {
              duration: 0.9,
              text: { value: nextText, type: 'diff' },
              ease: 'none',
              onUpdate: () => {
                if (document.activeElement !== activeSearchInput && !activeSearchInput.value) {
                  activeSearchInput.setAttribute('placeholder', dummy.textContent);
                }
              },
              onComplete: () => {
                hintProxy.text = nextText;
              }
            });
          } else {
            activeSearchInput.setAttribute('placeholder', nextText);
          }
        };

        const hintTimer = setInterval(cyclePlaceholder, 3800);
        activeSearchInput.addEventListener('focus', () => {
          if (hintTween) hintTween.kill();
          activeSearchInput.setAttribute('placeholder', searchHints[0]);
        });
        window.addEventListener('pagehide', () => clearInterval(hintTimer), { once: true });
      }

      // Active highlight on sticky .product-subnav + Spec box ScrambleText + row stagger
      if (hasST) {
        const subnavLinks = document.querySelectorAll('.product-subnav a');
        productSections.forEach(section => {
          const id = section.getAttribute('id');
          const matchingLink = document.querySelector(`.product-subnav a[href="#${id}"]`);
          if (matchingLink) {
            ScrollTrigger.create({
              trigger: section,
              start: 'top 42%',
              end: 'bottom 42%',
              onToggle: ({ isActive }) => {
                if (isActive) {
                  subnavLinks.forEach(l => l.classList.remove('is-active'));
                  matchingLink.classList.add('is-active');
                }
              }
            });
          }

          const specTitle = section.querySelector('.specs-box-title');
          if (specTitle && hasScramble && specTitle.children.length === 0) {
            gsap.fromTo(specTitle,
              { opacity: 0.4 },
              {
                opacity: 1,
                duration: 0.7,
                scrambleText: { text: '{original}', chars: SCRAMBLE_CHARS, speed: 0.6 },
                scrollTrigger: {
                  trigger: specTitle,
                  start: 'top 90%',
                  once: true,
                }
              }
            );
          }

          const rows = section.querySelectorAll('.specs-table tbody tr, .features-list li');
          if (rows.length) {
            gsap.from(rows, {
              x: -14,
              opacity: 0,
              duration: 0.48,
              stagger: 0.035,
              ease: EASE_OUT,
              scrollTrigger: {
                trigger: section,
                start: 'top 84%',
                once: true,
              }
            });
          }
        });
      }
    }

    // 9. Contact Page: Contact items stagger
    if (hasST) {
      const contactItems = document.querySelectorAll('.contact-info-card .contact-item');
      if (contactItems.length) {
        gsap.from(contactItems, {
          x: -16,
          opacity: 0,
          duration: 0.55,
          stagger: 0.07,
          ease: EASE_OUT,
          scrollTrigger: {
            trigger: '.contact-info-card',
            start: 'top 85%',
            once: true,
          }
        });
      }
    }
  });
});
