/**
 * Baba Novak (babanovak.ro) — Lightweight Vanilla JS
 * Zero dependencies: Mobile drawer, scroll-spy, hero gallery,
 * Lite YouTube track switcher, lazy Facebook embed, clipboard & modals.
 */
(() => {
  'use strict';

  const prefersReducedMotion = window.matchMedia(
    '(prefers-reduced-motion: reduce)',
  ).matches;

  /* ------------------------------------------------------------------------
     1. Sticky Header & Mobile Drawer Navigation
     ------------------------------------------------------------------------ */
  const header = document.getElementById('site-header');
  const mobileToggle = document.getElementById('mobile-toggle');
  const mobileDrawer = document.getElementById('mobile-drawer');
  const mobileLinks = document.querySelectorAll('.mobile-nav-link');

  const setDrawerState = open => {
    if (!mobileToggle || !mobileDrawer) return;
    mobileToggle.setAttribute('aria-expanded', String(open));
    mobileToggle.setAttribute(
      'aria-label',
      open ? 'Închide meniul de navigare' : 'Deschide meniul de navigare',
    );
    mobileDrawer.classList.toggle('is-open', open);
    mobileDrawer.setAttribute('aria-hidden', String(!open));
    document.body.classList.toggle('drawer-open', open);
  };

  if (mobileToggle && mobileDrawer) {
    mobileToggle.addEventListener('click', () => {
      const isExpanded = mobileToggle.getAttribute('aria-expanded') === 'true';
      setDrawerState(!isExpanded);
    });

    mobileLinks.forEach(link => {
      link.addEventListener('click', () => setDrawerState(false));
    });

    document.addEventListener('keydown', e => {
      if (e.key === 'Escape' && mobileDrawer.classList.contains('is-open')) {
        setDrawerState(false);
        mobileToggle.focus();
      }
    });

    window.addEventListener(
      'resize',
      () => {
        if (
          window.innerWidth >= 960 &&
          mobileDrawer.classList.contains('is-open')
        ) {
          setDrawerState(false);
        }
      },
      { passive: true },
    );
  }

  /* Header scroll background enhancement */
  let scrollTicking = false;
  const onScrollHeader = () => {
    if (!header || scrollTicking) return;
    scrollTicking = true;
    window.requestAnimationFrame(() => {
      header.classList.toggle('is-scrolled', window.scrollY > 36);
      scrollTicking = false;
    });
  };
  window.addEventListener('scroll', onScrollHeader, { passive: true });
  onScrollHeader();

  /* ------------------------------------------------------------------------
     2. Active Section Highlighting (Scroll-Spy via IntersectionObserver)
     ------------------------------------------------------------------------ */
  const sections = document.querySelectorAll('main section[id]');
  const allNavLinks = document.querySelectorAll('[data-nav]');

  const setActiveNav = id => {
    allNavLinks.forEach(link => {
      link.classList.toggle('is-active', link.getAttribute('data-nav') === id);
    });
  };

  if ('IntersectionObserver' in window && sections.length) {
    const observer = new IntersectionObserver(
      entries => {
        entries.forEach(entry => {
          if (entry.isIntersecting) {
            setActiveNav(entry.target.id);
          }
        });
      },
      {
        rootMargin: '-35% 0px -55% 0px',
        threshold: 0,
      },
    );

    sections.forEach(sec => observer.observe(sec));
  }

  /* ------------------------------------------------------------------------
     3. Hero Band Photography Crossfade Showcase
     ------------------------------------------------------------------------ */
  const slides = Array.from(document.querySelectorAll('.hero-slide'));
  const dots = Array.from(document.querySelectorAll('.hero-dot'));
  let currentSlide = 0;
  let slideTimer = null;

  const showSlide = index => {
    if (!slides.length) return;
    currentSlide = (index + slides.length) % slides.length;

    slides.forEach((slide, idx) => {
      const active = idx === currentSlide;
      slide.classList.toggle('is-active', active);
      slide.setAttribute('aria-hidden', String(!active));
    });

    dots.forEach((dot, idx) => {
      const active = idx === currentSlide;
      dot.classList.toggle('is-active', active);
      dot.setAttribute('aria-selected', String(active));
    });
  };

  const startSlideshow = () => {
    if (prefersReducedMotion || slides.length < 2) return;
    stopSlideshow();
    slideTimer = window.setInterval(() => showSlide(currentSlide + 1), 6500);
  };

  const stopSlideshow = () => {
    if (slideTimer) {
      window.clearInterval(slideTimer);
      slideTimer = null;
    }
  };

  dots.forEach(dot => {
    dot.addEventListener('click', () => {
      const targetIndex = Number(dot.getAttribute('data-slide-to'));
      showSlide(targetIndex);
      startSlideshow();
    });
  });

  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      stopSlideshow();
    } else {
      startSlideshow();
    }
  });

  startSlideshow();

  /* ------------------------------------------------------------------------
     4. Muzica — Unified Stage Player + Lite YouTube Facade Switcher
     ------------------------------------------------------------------------ */
  const playerContainer = document.getElementById('lite-yt-player');
  const stageIndexEl = document.getElementById('stage-index');
  const stageTitleEl = document.getElementById('stage-title');
  const stageCreditsEl = document.getElementById('stage-credits');
  const prevTrackBtn = document.getElementById('prev-track-btn');
  const nextTrackBtn = document.getElementById('next-track-btn');
  const trackItems = Array.from(document.querySelectorAll('.track-item'));

  let activeTrackIndex = 0;
  let isPlayerActivated = false;

  const buildYoutubeIframe = (videoId, title) => {
    const iframe = document.createElement('iframe');
    iframe.src = `https://www.youtube-nocookie.com/embed/${encodeURIComponent(videoId)}?autoplay=1&rel=0&modestbranding=1`;
    iframe.title = `Baba Novak — ${title}`;
    iframe.allow =
      'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share';
    iframe.allowFullscreen = true;
    return iframe;
  };

  const renderLiteFacade = (videoId, title) => {
    if (!playerContainer) return;
    playerContainer.innerHTML = `
      <button
        type="button"
        class="lite-yt-facade"
        id="lite-yt-trigger"
        aria-label="Redă piesa ${title} pe YouTube"
      >
        <img
          id="lite-yt-thumb"
          src="https://i.ytimg.com/vi/${encodeURIComponent(videoId)}/hqdefault.jpg"
          alt="Previzualizare video: Baba Novak — ${title}"
          width="1280"
          height="720"
          loading="lazy"
          decoding="async"
        >
        <span class="lite-yt-overlay" aria-hidden="true"></span>
        <span class="lite-yt-play-btn" aria-hidden="true">
          <svg width="28" height="28" viewBox="0 0 24 24" fill="currentColor"><polygon points="6,4 20,12 6,20"/></svg>
        </span>
        <span class="lite-yt-badge">Apasă pentru a reda</span>
      </button>
    `;

    const trigger = document.getElementById('lite-yt-trigger');
    if (trigger) {
      trigger.addEventListener('click', () =>
        activateTrack(activeTrackIndex, true),
      );
    }
  };

  const activateTrack = (index, autoplay = false) => {
    if (!trackItems.length) return;
    activeTrackIndex = (index + trackItems.length) % trackItems.length;

    const item = trackItems[activeTrackIndex];
    const videoId = item.getAttribute('data-yt-id');
    const title = item.getAttribute('data-title');
    const credits = item.getAttribute('data-credits');

    if (autoplay) {
      isPlayerActivated = true;
    }

    // Update playlist row states
    trackItems.forEach((row, idx) => {
      const isCurrent = idx === activeTrackIndex;
      row.classList.toggle('is-active', isCurrent);
      row.classList.toggle('is-playing', isCurrent && isPlayerActivated);
      const btn = row.querySelector('.track-btn');
      if (btn) btn.setAttribute('aria-pressed', String(isCurrent));
    });

    // Update stage metadata
    const paddedIndex = String(activeTrackIndex + 1).padStart(2, '0');
    const paddedTotal = String(trackItems.length).padStart(2, '0');
    if (stageIndexEl)
      stageIndexEl.textContent = `PIESA ${paddedIndex} / ${paddedTotal}`;
    if (stageTitleEl) stageTitleEl.textContent = title;
    if (stageCreditsEl) stageCreditsEl.textContent = credits;

    // Inject YouTube iframe only after user interaction; otherwise update lightweight facade
    if (playerContainer) {
      playerContainer.setAttribute('data-video-id', videoId);
      playerContainer.setAttribute('data-video-title', `Baba Novak — ${title}`);

      if (isPlayerActivated) {
        playerContainer.innerHTML = '';
        playerContainer.appendChild(buildYoutubeIframe(videoId, title));
      } else {
        renderLiteFacade(videoId, title);
      }
    }
  };

  // Bind initial Lite YouTube facade trigger
  const initialYtTrigger = document.getElementById('lite-yt-trigger');
  if (initialYtTrigger) {
    initialYtTrigger.addEventListener('click', () =>
      activateTrack(activeTrackIndex, true),
    );
  }

  // Bind tracklist buttons
  trackItems.forEach((item, idx) => {
    const btn = item.querySelector('.track-btn');
    if (btn) {
      btn.addEventListener('click', () => {
        activateTrack(idx, true);
        const stage = document.getElementById('music-stage');
        if (stage && window.innerWidth < 768) {
          stage.scrollIntoView({
            behavior: prefersReducedMotion ? 'auto' : 'smooth',
            block: 'nearest',
          });
        }
      });
    }
  });

  if (prevTrackBtn) {
    prevTrackBtn.addEventListener('click', () =>
      activateTrack(activeTrackIndex - 1, isPlayerActivated),
    );
  }

  if (nextTrackBtn) {
    nextTrackBtn.addEventListener('click', () =>
      activateTrack(activeTrackIndex + 1, isPlayerActivated),
    );
  }

  /* ------------------------------------------------------------------------
     5. Info — Consent-Friendly Lazy Facebook Page Embed
     ------------------------------------------------------------------------ */
  const fbContainer = document.getElementById('fb-embed-container');
  const loadFbBtn = document.getElementById('load-fb-btn');

  if (fbContainer && loadFbBtn) {
    loadFbBtn.addEventListener('click', () => {
      const pageUrl =
        fbContainer.getAttribute('data-fb-page') ||
        'https://www.facebook.com/babanovakRO';
      const encodedUrl = encodeURIComponent(pageUrl);
      const containerWidth = Math.min(
        500,
        Math.max(280, Math.floor(fbContainer.clientWidth - 32)),
      );

      const embedSrc =
        `https://www.facebook.com/plugins/page.php?href=${encodedUrl}` +
        `&tabs=timeline&width=${containerWidth}&height=540&small_header=false` +
        `&adapt_container_width=true&hide_cover=false&show_facepile=false`;

      fbContainer.innerHTML = `
        <span class="corner-mark corner-tl" aria-hidden="true"></span>
        <span class="corner-mark corner-tr" aria-hidden="true"></span>
        <span class="corner-mark corner-bl" aria-hidden="true"></span>
        <span class="corner-mark corner-br" aria-hidden="true"></span>
        <div class="fb-embed-frame">
          <iframe
            src="${embedSrc}"
            title="Fluxul oficial Facebook Baba Novak"
            loading="lazy"
            allow="autoplay; clipboard-write; encrypted-media; picture-in-picture; web-share"
          ></iframe>
          <p class="fb-fallback-note">
            Dacă fluxul este blocat de setările browserului, poți accesa direct
            <a href="${pageUrl}" target="_blank" rel="noopener noreferrer">pagina oficială Facebook Baba Novak</a>.
          </p>
        </div>
      `;
    });
  }

  /* ------------------------------------------------------------------------
     6. Contact — One-Click Copy Email
     ------------------------------------------------------------------------ */
  const copyEmailBtn = document.getElementById('copy-email-btn');
  const copyEmailLabel = document.getElementById('copy-email-label');
  const copyStatus = document.getElementById('copy-status');

  if (copyEmailBtn && copyEmailLabel) {
    copyEmailBtn.addEventListener('click', async () => {
      const email =
        copyEmailBtn.getAttribute('data-copy') || 'mihai.starcea@yahoo.com';
      try {
        await navigator.clipboard.writeText(email);
      } catch {
        const tempInput = document.createElement('input');
        tempInput.value = email;
        document.body.appendChild(tempInput);
        tempInput.select();
        document.execCommand('copy');
        document.body.removeChild(tempInput);
      }

      copyEmailBtn.classList.add('is-copied');
      copyEmailLabel.textContent = 'Copiat!';
      if (copyStatus)
        copyStatus.textContent = 'Adresa de email a fost copiată în clipboard.';

      window.setTimeout(() => {
        copyEmailBtn.classList.remove('is-copied');
        copyEmailLabel.textContent = 'Copiază email';
        if (copyStatus) copyStatus.textContent = '';
      }, 2400);
    });
  }

  /* ------------------------------------------------------------------------
     7. Footer — Legal Modals (<dialog>)
     ------------------------------------------------------------------------ */
  const modalTriggers = document.querySelectorAll('[data-modal]');
  const dialogs = document.querySelectorAll('.legal-dialog');

  modalTriggers.forEach(trigger => {
    trigger.addEventListener('click', () => {
      const dialogId = trigger.getAttribute('data-modal');
      const dialog = dialogId ? document.getElementById(dialogId) : null;
      if (dialog && typeof dialog.showModal === 'function') {
        dialog.showModal();
      }
    });
  });

  dialogs.forEach(dialog => {
    const closeBtn = dialog.querySelector('[data-close-modal]');
    if (closeBtn) {
      closeBtn.addEventListener('click', () => dialog.close());
    }
    dialog.addEventListener('click', e => {
      if (e.target === dialog) {
        dialog.close();
      }
    });
  });
})();
