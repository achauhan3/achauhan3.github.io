/* ==========================================================================
   Abhishek Chauhan — Portfolio Interactive Script (Vanilla ES6+)
   Zero dependencies · Progressive enhancement
   ========================================================================== */

/* --------------------------------------------------------------------------
   Site Configuration — edit these values to activate placeholders in 1 line
   -------------------------------------------------------------------------- */
const SITE_CONFIG = {
  contactEmail: "sonuchauhanin@gmail.com",
  // Paste your Formspree endpoint (e.g. "https://formspree.io/f/xxxxxx")
  // OR Web3Forms access key (set formProvider: "web3forms") to enable live submissions:
  formProvider: "custom", // "formspree" | "web3forms" | "custom"
  formEndpoint: "",       // e.g. "https://formspree.io/f/your_id"
  web3formsKey: "",       // e.g. "your-web3forms-access-key"
  resumeUrl: "",          // e.g. "./assets/Abhishek_Chauhan_Resume.pdf"
  // Public hit counter (no account required via Abacus)
  counterProvider: "abacus", // "abacus" | "goatcounter" | "none"
  counterNamespace: "achauhan3.github.io",
  abacusBaseUrl: "https://abacus.jasoncameron.dev",
  // Optional if switching counterProvider to "goatcounter":
  goatCounterCode: "",
};

(function () {
  'use strict';

  // 1. Mark JS availability immediately so progressive reveals can animate.
  const root = document.documentElement;
  root.classList.add('js-enabled');

  const prefersReducedMotion =
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Helpers
  const storage = {
    get(key) {
      try {
        return window.localStorage.getItem(key);
      } catch (_) {
        return null;
      }
    },
    set(key, value) {
      try {
        window.localStorage.setItem(key, value);
      } catch (_) {
        // Ignore storage quota or privacy-mode errors.
      }
    }
  };

  let toastTimer = null;
  function showToast(message, duration = 2000) {
    let toast = document.getElementById('toast') || document.querySelector('.toast');
    if (!toast) {
      toast = document.createElement('div');
      toast.className = 'toast';
      toast.setAttribute('role', 'status');
      toast.setAttribute('aria-live', 'polite');
      document.body.appendChild(toast);
    }

    toast.textContent = message;
    toast.classList.add('is-visible');

    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => {
      toast.classList.remove('is-visible');
    }, duration);
  }

  // 2. Theme Toggle (default: 'dark')
  function applyTheme(theme) {
    const next = theme === 'light' ? 'light' : 'dark';
    root.setAttribute('data-theme', next);

    document.querySelectorAll('[data-theme-toggle]').forEach((btn) => {
      const label = next === 'dark' ? 'Switch to light theme' : 'Switch to dark theme';
      btn.setAttribute('aria-label', label);
      btn.setAttribute('title', label);
      btn.setAttribute('aria-pressed', String(next === 'light'));
      btn.dataset.themeState = next;
    });
  }

  const savedTheme = storage.get('theme');
  applyTheme(savedTheme === 'light' ? 'light' : 'dark');

  function initThemeToggle() {
    document.querySelectorAll('[data-theme-toggle]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const current = root.getAttribute('data-theme') === 'light' ? 'light' : 'dark';
        const next = current === 'dark' ? 'light' : 'dark';
        applyTheme(next);
        storage.set('theme', next);
      });
    });
  }

  // 3. Sticky Header Scroll State
  function initHeaderScroll() {
    const header = document.querySelector('[data-header]');
    if (!header) return;

    const update = () => {
      header.classList.toggle('is-scrolled', window.scrollY > 2);
    };

    update();
    window.addEventListener('scroll', update, { passive: true });
  }

  // 4. Mobile Nav Toggle
  function initMobileNav() {
    const nav = document.getElementById('site-nav');
    const toggle = document.querySelector('.nav-toggle');
    if (!nav || !toggle) return;

    const setOpen = (isOpen) => {
      nav.classList.toggle('is-open', isOpen);
      toggle.setAttribute('aria-expanded', String(isOpen));
      toggle.setAttribute('aria-label', isOpen ? 'Close navigation menu' : 'Open navigation menu');
    };

    setOpen(false);

    toggle.addEventListener('click', () => {
      setOpen(!nav.classList.contains('is-open'));
    });

    nav.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => {
        setOpen(false);
      });
    });

    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && nav.classList.contains('is-open')) {
        setOpen(false);
        toggle.focus();
      }
    });

    window.addEventListener(
      'resize',
      () => {
        if (window.innerWidth > 960 && nav.classList.contains('is-open')) {
          setOpen(false);
        }
      },
      { passive: true }
    );
  }

  // 5. Code Window Tabs (supports multiple independent instances)
  function initCodeTabs() {
    document.querySelectorAll('.code-window').forEach((win) => {
      const tabs = Array.from(win.querySelectorAll('.code-tab[data-tab]'));
      const panels = Array.from(win.querySelectorAll('.code-panel[data-panel]'));
      if (tabs.length === 0 || panels.length === 0) return;

      const activate = (targetTab, focusTab = false) => {
        const key = targetTab.dataset.tab;
        tabs.forEach((tab) => {
          const isSelected = tab === targetTab;
          tab.setAttribute('aria-selected', String(isSelected));
          tab.setAttribute('tabindex', isSelected ? '0' : '-1');
        });
        panels.forEach((panel) => {
          panel.hidden = panel.dataset.panel !== key;
        });
        if (focusTab) targetTab.focus();
      };

      const initial = tabs.find((t) => t.getAttribute('aria-selected') === 'true') || tabs[0];
      activate(initial, false);

      tabs.forEach((tab, index) => {
        tab.addEventListener('click', () => activate(tab, false));

        tab.addEventListener('keydown', (event) => {
          let nextIndex = -1;
          if (event.key === 'ArrowRight') nextIndex = (index + 1) % tabs.length;
          else if (event.key === 'ArrowLeft') nextIndex = (index - 1 + tabs.length) % tabs.length;
          else if (event.key === 'Home') nextIndex = 0;
          else if (event.key === 'End') nextIndex = tabs.length - 1;

          if (nextIndex !== -1) {
            event.preventDefault();
            activate(tabs[nextIndex], true);
          }
        });
      });
    });
  }

  // 6. Copy to Clipboard
  async function writeClipboard(text) {
    if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
      try {
        await navigator.clipboard.writeText(text);
        return true;
      } catch (_) {
        // Fallback below
      }
    }

    const area = document.createElement('textarea');
    area.value = text;
    area.setAttribute('readonly', '');
    area.style.position = 'fixed';
    area.style.opacity = '0';
    document.body.appendChild(area);
    area.select();
    let ok = false;
    try {
      ok = document.execCommand('copy');
    } catch (_) {
      ok = false;
    }
    document.body.removeChild(area);
    return ok;
  }

  function resolveCopyText(btn) {
    if (btn.dataset.copyTarget) {
      const target = document.querySelector(btn.dataset.copyTarget);
      if (target) return target.innerText || target.textContent || '';
    }

    const codeWindow = btn.closest('.code-window');
    if (codeWindow) {
      const visiblePanel = codeWindow.querySelector('.code-panel:not([hidden])');
      const codeEl = visiblePanel
        ? visiblePanel.querySelector('code') || visiblePanel
        : codeWindow.querySelector('code');
      if (codeEl) return codeEl.innerText || codeEl.textContent || '';
    }

    const pre = btn.closest('pre');
    if (pre) {
      const codeEl = pre.querySelector('code');
      return (codeEl ? codeEl.innerText || codeEl.textContent : pre.innerText) || '';
    }

    if (btn.dataset.copyText) return btn.dataset.copyText;
    return '';
  }

  function initCopyButtons() {
    document.addEventListener('click', async (event) => {
      const btn = event.target.closest('.copy-btn, .copy-inline-btn');
      if (!btn) return;

      const text = resolveCopyText(btn).trim();
      if (!text) return;

      const ok = await writeClipboard(text);
      if (!ok) {
        showToast('Copy failed — please copy manually');
        return;
      }

      showToast('Copied to clipboard');

      if (!btn.dataset.originalHtml) {
        btn.dataset.originalHtml = btn.innerHTML;
      }
      window.clearTimeout(btn._copyTimer);
      btn.classList.add('is-copied');
      btn.textContent = 'Copied!';

      btn._copyTimer = window.setTimeout(() => {
        btn.classList.remove('is-copied');
        btn.innerHTML = btn.dataset.originalHtml;
      }, 1800);
    });
  }

  // 7. Project Filtering & Live Search
  function initProjectFilters() {
    const cards = Array.from(document.querySelectorAll('.project-card[data-category]'));
    const filterBtns = Array.from(document.querySelectorAll('.filter-btn[data-filter]'));
    const searchInput = document.querySelector('.search-input[data-project-search]');
    const countEl = document.querySelector('[data-project-count]');
    const emptyEl = document.querySelector('[data-empty-state]');

    if (cards.length === 0) return;

    let activeFilter = 'all';
    const initialBtn = filterBtns.find((b) => b.getAttribute('aria-pressed') === 'true');
    if (initialBtn) activeFilter = initialBtn.dataset.filter || 'all';

    const applyFilter = () => {
      const query = searchInput ? searchInput.value.trim().toLowerCase() : '';
      let visibleCount = 0;

      cards.forEach((card) => {
        const categories = (card.dataset.category || '')
          .toLowerCase()
          .split(/\s+/)
          .filter(Boolean);
        const matchesCat = activeFilter === 'all' || categories.includes(activeFilter.toLowerCase());
        const matchesQuery = !query || card.textContent.toLowerCase().includes(query);
        const show = matchesCat && matchesQuery;

        card.classList.toggle('is-hidden', !show);
        if (show) visibleCount += 1;
      });

      if (countEl) {
        countEl.textContent = String(visibleCount);
      }
      if (emptyEl) {
        emptyEl.hidden = visibleCount > 0;
      }
    };

    filterBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        activeFilter = btn.dataset.filter || 'all';
        filterBtns.forEach((b) => b.setAttribute('aria-pressed', String(b === btn)));
        applyFilter();
      });
    });

    if (searchInput) {
      searchInput.addEventListener('input', applyFilter);
    }

    applyFilter();
  }

  // 8. Scroll Reveal with Safety Fallback
  function initScrollReveal() {
    const items = Array.from(document.querySelectorAll('.reveal'));
    if (items.length === 0) return;

    const showAll = () => items.forEach((el) => el.classList.add('is-visible'));

    if (prefersReducedMotion || !('IntersectionObserver' in window)) {
      showAll();
      return;
    }

    const observer = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            obs.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.1, rootMargin: '0px 0px -40px 0px' }
    );

    items.forEach((el) => observer.observe(el));

    // Guarantee elements already in or near the viewport become visible even if observer stalls.
    window.setTimeout(() => {
      const vh = window.innerHeight || document.documentElement.clientHeight;
      items.forEach((el) => {
        if (el.classList.contains('is-visible')) return;
        const rect = el.getBoundingClientRect();
        if (rect.top < vh + 60) {
          el.classList.add('is-visible');
          observer.unobserve(el);
        }
      });
    }, 1500);
  }

  // 9. Reading Progress Bar
  function initReadingProgress() {
    const bar = document.getElementById('reading-progress');
    if (!bar) return;

    const target = document.querySelector('.article-content');

    const update = () => {
      let progress = 0;
      if (target) {
        const rect = target.getBoundingClientRect();
        const scrollable = Math.max(target.offsetHeight - window.innerHeight * 0.6, 1);
        const passed = Math.min(Math.max(-rect.top + window.innerHeight * 0.2, 0), scrollable);
        progress = (passed / scrollable) * 100;
      } else {
        const scrollable = Math.max(document.documentElement.scrollHeight - window.innerHeight, 1);
        progress = (window.scrollY / scrollable) * 100;
      }
      bar.style.width = `${Math.min(Math.max(progress, 0), 100).toFixed(2)}%`;
    };

    update();
    window.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update, { passive: true });
  }

  // 10. Back to Top Button
  function initBackToTop() {
    const btn = document.getElementById('back-to-top');
    if (!btn) return;

    const update = () => {
      btn.classList.toggle('is-visible', window.scrollY > 420);
    };

    update();
    window.addEventListener('scroll', update, { passive: true });

    btn.addEventListener('click', () => {
      window.scrollTo({
        top: 0,
        behavior: prefersReducedMotion ? 'auto' : 'smooth'
      });
    });
  }

  // 11. Dynamic Footer Year
  function initFooterYear() {
    const year = String(new Date().getFullYear());
    document.querySelectorAll('[data-year]').forEach((el) => {
      el.textContent = year;
    });
  }

  // 12. Subtle GitHub Stats Hydration (6h cache, non-blocking)
  async function initGitHubStats() {
    const statEls = document.querySelectorAll('[data-gh-stat]');
    if (statEls.length === 0) return;

    const CACHE_KEY = 'gh_profile_v1';
    const TTL_MS = 6 * 60 * 60 * 1000;

    const applyStats = (data) => {
      if (!data || typeof data !== 'object') return;
      statEls.forEach((el) => {
        const key = el.dataset.ghStat;
        if (key === 'repos' && Number.isFinite(data.public_repos)) {
          el.textContent = String(data.public_repos);
        } else if (key === 'followers' && Number.isFinite(data.followers)) {
          el.textContent = String(data.followers);
        }
      });
    };

    try {
      const raw = storage.get(CACHE_KEY);
      if (raw) {
        const cached = JSON.parse(raw);
        if (cached && cached.ts && Date.now() - cached.ts < TTL_MS && cached.data) {
          applyStats(cached.data);
          return;
        }
      }
    } catch (_) {
      // Malformed cache; proceed to fetch.
    }

    if (typeof window.fetch !== 'function') return;

    try {
      const response = await window.fetch('https://api.github.com/users/achauhan3', {
        headers: { Accept: 'application/vnd.github+json' }
      });
      if (!response.ok) return;
      const profile = await response.json();
      const subset = {
        public_repos: profile.public_repos,
        followers: profile.followers
      };
      storage.set(CACHE_KEY, JSON.stringify({ ts: Date.now(), data: subset }));
      applyStats(subset);
    } catch (_) {
      // Silently retain accurate static fallback values already rendered in HTML.
    }
  }

  // 13. Active TOC Highlighting
  function initActiveToc() {
    const tocLinks = Array.from(document.querySelectorAll('.article-toc a[href^="#"]'));
    if (tocLinks.length === 0 || !('IntersectionObserver' in window)) return;

    const linkById = new Map();
    const sections = [];

    tocLinks.forEach((link) => {
      const id = decodeURIComponent(link.getAttribute('href').slice(1));
      const target = document.getElementById(id);
      if (target) {
        linkById.set(id, link);
        sections.push(target);
      }
    });

    if (sections.length === 0) return;

    const setActive = (id) => {
      tocLinks.forEach((link) => {
        link.classList.toggle('is-active', link === linkById.get(id));
      });
    };

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        if (visible.length > 0) {
          setActive(visible[0].target.id);
        }
      },
      { rootMargin: '-80px 0px -65% 0px', threshold: [0, 0.25, 1] }
    );

    sections.forEach((section) => observer.observe(section));
  }

  // 14. Architecture Case Study Tabs
  function initCaseTabs() {
    document.querySelectorAll('.case-tabs').forEach((tablist) => {
      const tabs = Array.from(tablist.querySelectorAll('.case-tab[data-case-tab]'));
      if (tabs.length === 0) return;

      const scope =
        tablist.closest('[data-case-studies], .case-studies, section') || document;
      const panels = Array.from(scope.querySelectorAll('.case-panel[data-case-panel]'));
      if (panels.length === 0) return;

      const activate = (targetTab, focusTab = false) => {
        const key = targetTab.dataset.caseTab;
        tabs.forEach((tab) => {
          const isSelected = tab === targetTab;
          tab.setAttribute('aria-selected', String(isSelected));
          tab.setAttribute('tabindex', isSelected ? '0' : '-1');
        });
        panels.forEach((panel) => {
          const isMatch = panel.dataset.casePanel === key;
          panel.hidden = !isMatch;
          panel.classList.toggle('is-active', isMatch);
        });
        if (focusTab) targetTab.focus();
      };

      const initial = tabs.find((t) => t.getAttribute('aria-selected') === 'true') || tabs[0];
      activate(initial, false);

      tabs.forEach((tab, index) => {
        tab.addEventListener('click', () => activate(tab, false));

        tab.addEventListener('keydown', (event) => {
          let nextIndex = -1;
          if (event.key === 'ArrowRight') nextIndex = (index + 1) % tabs.length;
          else if (event.key === 'ArrowLeft') nextIndex = (index - 1 + tabs.length) % tabs.length;
          else if (event.key === 'Home') nextIndex = 0;
          else if (event.key === 'End') nextIndex = tabs.length - 1;

          if (nextIndex !== -1) {
            event.preventDefault();
            activate(tabs[nextIndex], true);
          }
        });
      });
    });
  }

  // 15. Resume Download Button (configurable via SITE_CONFIG.resumeUrl)
  function initResumeButtons() {
    const resumeUrl = (SITE_CONFIG.resumeUrl || '').trim();
    document.querySelectorAll('[data-resume-btn]').forEach((btn) => {
      if (resumeUrl) {
        if (btn.tagName === 'A') {
          btn.setAttribute('href', resumeUrl);
          btn.setAttribute('download', '');
        } else {
          btn.addEventListener('click', () => {
            window.open(resumeUrl, '_blank', 'noopener,noreferrer');
          });
        }
        btn.removeAttribute('aria-disabled');
        btn.removeAttribute('disabled');
        btn.classList.remove('btn-coming-soon');

        const labelSpan = Array.from(btn.querySelectorAll('span')).find((el) =>
          /coming soon/i.test(el.textContent)
        );
        if (labelSpan) {
          labelSpan.textContent = labelSpan.textContent.replace(
            /(?:resume\s*[·•-]\s*)?coming soon/i,
            'Download Resume'
          );
        } else {
          const textNodes = Array.from(btn.childNodes).filter(
            (n) => n.nodeType === Node.TEXT_NODE && /coming soon/i.test(n.textContent)
          );
          if (textNodes.length > 0) {
            textNodes.forEach((n) => {
              n.textContent = n.textContent.replace(
                /(?:resume\s*[·•-]\s*)?coming soon/i,
                'Download Resume'
              );
            });
          } else if (/coming soon/i.test(btn.textContent)) {
            const svg = btn.querySelector('svg');
            btn.textContent = '';
            if (svg) btn.appendChild(svg);
            const span = document.createElement('span');
            span.textContent = 'Download Resume';
            btn.appendChild(span);
          }
        }
      } else {
        btn.removeAttribute('disabled');
        btn.setAttribute('aria-disabled', 'true');
        btn.addEventListener('click', (event) => {
          event.preventDefault();
          showToast(
            'Updated Resume PDF coming soon — connect on LinkedIn or email for a copy.',
            3800
          );
        });
      }
    });
  }

  // 16. Contact Form Handler (Formspree / Web3Forms / safe mailto fallback)
  function buildMailtoHref(name, email, subject, message) {
    const targetEmail = (SITE_CONFIG.contactEmail || 'sonuchauhanin@gmail.com').trim();
    const resolvedSubject = subject || `Portfolio inquiry from ${name}`;
    const bodyLines = [
      message,
      '',
      '---',
      `Name: ${name}`,
      `Email: ${email}`
    ];
    return (
      `mailto:${targetEmail}` +
      `?subject=${encodeURIComponent(resolvedSubject)}` +
      `&body=${encodeURIComponent(bodyLines.join('\n'))}`
    );
  }

  function initContactForm() {
    const form = document.getElementById('contact-form');
    if (!form) return;

    const getField = (name) =>
      form.elements.namedItem(name) || form.querySelector(`[name="${name}"], #${name}`);

    let statusEl = form.querySelector('.form-status');
    if (!statusEl) {
      statusEl = document.createElement('div');
      statusEl.className = 'form-status';
      statusEl.setAttribute('role', 'status');
      statusEl.setAttribute('aria-live', 'polite');
      statusEl.hidden = true;
      form.appendChild(statusEl);
    }

    const setStatus = (type, nodes) => {
      statusEl.classList.remove('is-success', 'is-error', 'is-info');
      statusEl.classList.add(`is-${type}`);
      statusEl.textContent = '';
      if (typeof nodes === 'string') {
        statusEl.textContent = nodes;
      } else {
        nodes.forEach((node) => statusEl.appendChild(node));
      }
      statusEl.hidden = false;
    };

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

    form.addEventListener('submit', async (event) => {
      event.preventDefault();

      // Anti-spam honeypot check
      const honeypot = getField('website');
      if (honeypot && honeypot.value.trim() !== '') {
        setStatus('success', 'Thank you for your message!');
        form.reset();
        return;
      }

      const nameField = getField('name');
      const emailField = getField('email');
      const subjectField = getField('subject');
      const messageField = getField('message');

      const name = nameField ? nameField.value.trim() : '';
      const email = emailField ? emailField.value.trim() : '';
      const subject = subjectField ? subjectField.value.trim() : '';
      const message = messageField ? messageField.value.trim() : '';

      if (name.length < 2) {
        setStatus('error', 'Please enter your name (at least 2 characters).');
        if (nameField) nameField.focus();
        return;
      }
      if (!emailRegex.test(email)) {
        setStatus('error', 'Please enter a valid email address.');
        if (emailField) emailField.focus();
        return;
      }
      if (subject.length < 3) {
        setStatus('error', 'Please enter a subject (at least 3 characters).');
        if (subjectField) subjectField.focus();
        return;
      }
      if (message.length < 10) {
        setStatus('error', 'Please enter a brief message (at least 10 characters).');
        if (messageField) messageField.focus();
        return;
      }

      const web3formsKey = (SITE_CONFIG.web3formsKey || '').trim();
      const formEndpoint = (SITE_CONFIG.formEndpoint || '').trim();
      const useWeb3Forms =
        (SITE_CONFIG.formProvider === 'web3forms' && web3formsKey.length > 0) ||
        (!formEndpoint && web3formsKey.length > 0);
      const isConfigured = useWeb3Forms || formEndpoint.length > 0;

      const mailtoHref = buildMailtoHref(name, email, subject, message);

      if (!isConfigured) {
        const link = document.createElement('a');
        link.href = mailtoHref;
        link.textContent = 'Open pre-filled email draft';

        setStatus('info', [
          document.createTextNode(
            'This contact form is ready to activate (add a Formspree endpoint or Web3Forms key in js/main.js). You can send your message in one click right now: '
          ),
          link,
          document.createTextNode('.')
        ]);
        return;
      }

      const submitBtn = form.querySelector('button[type="submit"], input[type="submit"]');
      const originalLabel = submitBtn
        ? submitBtn.tagName === 'INPUT'
          ? submitBtn.value
          : submitBtn.innerHTML
        : '';

      if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.setAttribute('aria-busy', 'true');
        if (submitBtn.tagName === 'INPUT') submitBtn.value = 'Sending...';
        else submitBtn.textContent = 'Sending...';
      }

      try {
        let response;
        if (useWeb3Forms) {
          response = await window.fetch('https://api.web3forms.com/submit', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              Accept: 'application/json'
            },
            body: JSON.stringify({
              access_key: web3formsKey,
              name,
              email,
              subject: subject || `Portfolio inquiry from ${name}`,
              message,
              botcheck: ''
            })
          });
        } else {
          response = await window.fetch(formEndpoint, {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              Accept: 'application/json'
            },
            body: JSON.stringify({
              name,
              email,
              subject: subject || `Portfolio inquiry from ${name}`,
              message
            })
          });
        }

        const result = await response.json().catch(() => ({}));
        if (!response.ok || (useWeb3Forms && result.success === false)) {
          throw new Error(result.message || 'Submission failed');
        }

        setStatus('success', 'Message sent! Thanks for reaching out — I will reply shortly.');
        showToast('Message sent successfully');
        form.reset();
      } catch (_) {
        const fallbackLink = document.createElement('a');
        fallbackLink.href = mailtoHref;
        fallbackLink.textContent = `email ${SITE_CONFIG.contactEmail} directly`;

        setStatus('error', [
          document.createTextNode('Unable to send message right now. Please try again or '),
          fallbackLink,
          document.createTextNode('.')
        ]);
      } finally {
        if (submitBtn) {
          submitBtn.disabled = false;
          submitBtn.removeAttribute('aria-busy');
          if (submitBtn.tagName === 'INPUT') submitBtn.value = originalLabel;
          else submitBtn.innerHTML = originalLabel;
        }
      }
    });
  }

  // 17. Public Visitor / View Counter (Abacus zero-account default, optional GoatCounter)
  function initVisitorCounter() {
    const provider = (SITE_CONFIG.counterProvider || 'none').toLowerCase();
    if (provider === 'none') return;

    const totalEl = document.querySelector('[data-visit-counter]');
    const totalCountEl = document.querySelector('[data-visit-count]');
    const pageEl = document.querySelector('[data-page-views]');
    const pageCountEl = document.querySelector('[data-page-view-count]');
    if (!totalEl && !pageEl) return;

    const isLocal = /^(localhost|127\.0\.0\.1|\[::1\])$/i.test(window.location.hostname);

    const revealTotal = (value) => {
      if (value === null || value === undefined || value === '') return;
      if (!totalEl || !totalCountEl) return;
      totalCountEl.textContent = typeof value === 'number' ? value.toLocaleString() : String(value);
      totalEl.hidden = false;
      requestAnimationFrame(() => totalEl.classList.add('is-loaded'));
    };

    const revealPage = (value) => {
      if (value === null || value === undefined || value === '') return;
      if (!pageEl || !pageCountEl) return;
      pageCountEl.textContent = typeof value === 'number' ? value.toLocaleString() : String(value);
      pageEl.hidden = false;
      const prevSep = pageEl.previousElementSibling;
      if (prevSep && prevSep.classList.contains('article-meta-sep')) {
        prevSep.hidden = false;
      }
      requestAnimationFrame(() => pageEl.classList.add('is-loaded'));
    };

    if (provider === 'abacus') {
      const ns = (SITE_CONFIG.counterNamespace || window.location.hostname || '').trim();
      const apiBase = (SITE_CONFIG.abacusBaseUrl || 'https://abacus.jasoncameron.dev').replace(/\/+$/, '');
      if (!ns) return;

      const hitOrGet = async (key, sessionFlag) => {
        const cacheKey = `abacus_val_${ns}_${key}`;
        let alreadyHit = false;
        try {
          alreadyHit = window.sessionStorage.getItem(sessionFlag) === '1';
        } catch (_) {
          // Ignore sessionStorage errors.
        }

        const action = !isLocal && !alreadyHit ? 'hit' : 'get';
        const endpoint = `${apiBase}/${action}/${encodeURIComponent(ns)}/${encodeURIComponent(key)}`;

        try {
          const res = await fetch(endpoint, { headers: { Accept: 'application/json' } });
          if (!res.ok) return null;
          const data = await res.json();
          if (!data || typeof data.value !== 'number') return null;

          if (action === 'hit') {
            try {
              window.sessionStorage.setItem(sessionFlag, '1');
            } catch (_) {
              // Ignore sessionStorage errors.
            }
          }
          try {
            window.sessionStorage.setItem(cacheKey, String(data.value));
          } catch (_) {
            // Ignore sessionStorage errors.
          }
          return data.value;
        } catch (_) {
          return null;
        }
      };

      if (totalEl && totalCountEl) {
        hitOrGet('visits', `abacus_hit_${ns}_visits`).then(revealTotal);
      }

      if (pageEl && pageCountEl) {
        const slug = (window.location.pathname || 'home')
          .replace(/^\/+|\/+$/g, '')
          .replace(/\.html$/i, '')
          .replace(/[^a-zA-Z0-9_-]+/g, '-') || 'home';
        const pageKey = `page-${slug}`;
        hitOrGet(pageKey, `abacus_hit_${ns}_${pageKey}`).then(revealPage);
      }
      return;
    }

    if (provider === 'goatcounter') {
      const code = (SITE_CONFIG.goatCounterCode || '').trim().replace(/^https?:\/\//i, '').replace(/\.goatcounter\.com.*$/i, '').replace(/\/+$/, '');
      if (!code) return;

      const baseUrl = `https://${encodeURIComponent(code)}.goatcounter.com`;
      if (!isLocal && !document.querySelector('script[data-goatcounter]')) {
        const script = document.createElement('script');
        script.async = true;
        script.src = 'https://gc.zgo.at/count.js';
        script.setAttribute('data-goatcounter', `${baseUrl}/count`);
        document.head.appendChild(script);
      }

      const CACHE_TTL = 5 * 60 * 1000;
      const fetchGcCount = async (pathKey) => {
        const cacheKey = `gc_count_${code}_${pathKey}`;
        try {
          const cached = window.sessionStorage.getItem(cacheKey);
          if (cached) {
            const parsed = JSON.parse(cached);
            if (parsed && Date.now() - parsed.ts < CACHE_TTL && parsed.count) {
              return parsed.count;
            }
          }
        } catch (_) {
          // Ignore sessionStorage errors.
        }

        const res = await fetch(`${baseUrl}/counter/${pathKey}.json`, { headers: { Accept: 'application/json' } });
        if (!res.ok) return null;
        const data = await res.json();
        const value = data && (data.count || data.count_unique);
        if (!value) return null;
        try {
          window.sessionStorage.setItem(cacheKey, JSON.stringify({ ts: Date.now(), count: value }));
        } catch (_) {
          // Ignore sessionStorage errors.
        }
        return value;
      };

      if (totalEl && totalCountEl) {
        fetchGcCount('TOTAL').then(revealTotal).catch(() => {});
      }
      if (pageEl && pageCountEl) {
        const pagePath = encodeURIComponent(window.location.pathname || '/');
        fetchGcCount(pagePath).then(revealPage).catch(() => {});
      }
    }
  }

  // Bootstrap
  function init() {
    initThemeToggle();
    initHeaderScroll();
    initMobileNav();
    initCodeTabs();
    initCaseTabs();
    initCopyButtons();
    initProjectFilters();
    initResumeButtons();
    initContactForm();
    initScrollReveal();
    initReadingProgress();
    initBackToTop();
    initFooterYear();
    initGitHubStats();
    initVisitorCounter();
    initActiveToc();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
