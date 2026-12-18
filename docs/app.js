(() => {
  'use strict';
  const data = window.BLINDAGEM_DATA || {};
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const version = data.version ? `v${data.version}` : 'v6.1.0';

  document.querySelectorAll('[data-version]').forEach((n) => { n.textContent = version; });
  document.querySelectorAll('[data-references]').forEach((n) => { if (data.references) n.textContent = String(data.references); });
  document.querySelectorAll('[data-sources]').forEach((n) => { if (data.sources) n.textContent = String(data.sources); });

  /* estrelas dinâmicas */
  const starsNode = document.querySelector('[data-stars]');
  if (starsNode && data.repository) {
    fetch(`https://api.github.com/repos/${data.repository}`, { headers: { Accept: 'application/vnd.github+json' } })
      .then((r) => (r.ok ? r.json() : null))
      .then((repo) => {
        if (!repo || typeof repo.stargazers_count !== 'number') return;
        const s = repo.stargazers_count;
        starsNode.textContent = s >= 1000 ? `${(s / 1000).toFixed(1).replace('.', ',')}k` : String(s);
      })
      .catch(() => {});
  }

  /* reveal escalonado */
  const revealItems = [...document.querySelectorAll('.reveal')];
  if (!reduced && 'IntersectionObserver' in window) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((entry, i) => {
        if (entry.isIntersecting) {
          entry.target.style.transitionDelay = `${Math.min(i * 70, 280)}ms`;
          entry.target.classList.add('is-visible');
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.1, rootMargin: '0px 0px -40px' });
    revealItems.forEach((item) => io.observe(item));
  } else {
    revealItems.forEach((item) => item.classList.add('is-visible'));
  }

  /* header: some ao descer, volta ao subir, tema pelo fundo */
  const header = document.getElementById('site-header');
  let lastY = window.scrollY;
  const themed = [...document.querySelectorAll('[data-header-theme]')];
  function updateHeader() {
    const y = window.scrollY;
    if (header) {
      if (!reduced && y > 420 && y > lastY + 6) header.classList.add('is-hidden');
      else if (y < lastY - 4 || y <= 420) header.classList.remove('is-hidden');
      const probe = y + 52;
      let theme = 'dark';
      for (const section of themed) {
        const top = section.offsetTop;
        if (probe >= top && probe < top + section.offsetHeight) { theme = section.dataset.headerTheme; break; }
      }
      header.dataset.theme = theme;
    }
    lastY = y;
  }

  /* painel do hero: levanta em perspectiva conforme o scroll (scrub) */
  const heroStage = document.querySelector('.hero-stage');
  const heroPanels = [...document.querySelectorAll('[data-hero-panel]')];
  function updateHeroTilt() {
    if (!heroStage || reduced) return;
    const maxAngle = window.innerWidth >= 1024 ? 36 : window.innerWidth >= 721 ? 28 : 18;
    const range = window.innerHeight * 0.6;
    const activePanel = heroPanels.find((panel) => !panel.hidden);
    const drop = activePanel ? activePanel.offsetHeight * (1 - Math.cos(maxAngle * Math.PI / 180)) : 0;
    const start = heroStage.getBoundingClientRect().top + window.scrollY - window.innerHeight + drop;
    const progress = range > 0 ? Math.min(1, Math.max(0, (window.scrollY - start) / range)) : 1;
    const angle = maxAngle * (1 - progress);
    heroStage.style.setProperty('--hero-tilt', `${angle.toFixed(2)}deg`);
    heroPanels.forEach((panel) => panel.classList.toggle('is-tilting', angle > 0.05));
  }

  /* CTA final scrub */
  const cta = document.getElementById('cta-final');
  function updateCta() {
    if (!cta || reduced) return;
    const rect = cta.getBoundingClientRect();
    const total = cta.offsetHeight - window.innerHeight;
    const progress = total > 0 ? Math.min(1, Math.max(0, -rect.top / total)) : 0;
    cta.style.setProperty('--cta-p', progress.toFixed(3));
  }

  let ticking = false;
  window.addEventListener('scroll', () => {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(() => { updateHeader(); updateHeroTilt(); updateCta(); ticking = false; });
  }, { passive: true });
  window.addEventListener('resize', updateHeroTilt, { passive: true });
  updateHeader(); updateHeroTilt(); updateCta();

  /* abas com indicador deslizante (hero + instalação) */
  function setupTabs(containerSelector, onSelect) {
    const container = document.querySelector(containerSelector);
    if (!container) return;
    const tabs = [...container.querySelectorAll('[role="tab"]')];
    const indicator = container.querySelector('.tab-indicator');
    function moveIndicator(tab) {
      if (!indicator || !tab) return;
      indicator.style.left = `${tab.offsetLeft}px`;
      indicator.style.width = `${tab.offsetWidth}px`;
    }
    function select(tab, focus) {
      tabs.forEach((t) => {
        const active = t === tab;
        t.setAttribute('aria-selected', String(active));
        t.tabIndex = active ? 0 : -1;
      });
      moveIndicator(tab);
      if (focus) tab.focus();
      onSelect(tab);
    }
    tabs.forEach((tab, index) => {
      tab.addEventListener('click', () => select(tab, false));
      tab.addEventListener('keydown', (event) => {
        let next = null;
        if (event.key === 'ArrowRight') next = tabs[(index + 1) % tabs.length];
        if (event.key === 'ArrowLeft') next = tabs[(index - 1 + tabs.length) % tabs.length];
        if (event.key === 'Home') next = tabs[0];
        if (event.key === 'End') next = tabs[tabs.length - 1];
        if (next) { event.preventDefault(); select(next, true); }
      });
    });
    const initial = tabs.find((t) => t.getAttribute('aria-selected') === 'true') || tabs[0];
    requestAnimationFrame(() => moveIndicator(initial));
    window.addEventListener('resize', () => {
      const current = tabs.find((t) => t.getAttribute('aria-selected') === 'true');
      moveIndicator(current);
    });
  }

  setupTabs('.hero-tabs', (tab) => {
    document.querySelectorAll('[data-hero-panel]').forEach((panel) => {
      const active = panel.dataset.heroPanel === tab.dataset.heroTab;
      panel.hidden = !active;
      panel.classList.toggle('is-active', active);
    });
  });

  const installCommand = document.getElementById('install-command');
  setupTabs('.install-tabs', (tab) => {
    if (installCommand && tab.dataset.command) installCommand.textContent = tab.dataset.command;
  });

  /* copiar comando (hero, instalação, rodapé) */
  document.querySelectorAll('[data-copy-target]').forEach((button) => {
    const label = button.querySelector('span');
    button.addEventListener('click', async () => {
      const target = document.getElementById(button.dataset.copyTarget);
      if (!target) return;
      const text = target.textContent.trim();
      try {
        await navigator.clipboard.writeText(text);
      } catch {
        const area = document.createElement('textarea');
        area.value = text;
        area.setAttribute('readonly', '');
        area.style.position = 'fixed';
        area.style.opacity = '0';
        document.body.appendChild(area);
        area.select();
        document.execCommand('copy');
        area.remove();
      }
      if (label) {
        const original = label.textContent;
        label.textContent = 'Copiado';
        button.setAttribute('aria-label', 'Comando copiado');
        window.setTimeout(() => { label.textContent = original; button.setAttribute('aria-label', 'Copiar comando de instalação'); }, 1600);
      }
    });
  });

  /* painéis do exemplo: rolagem interna autoplay + pause, para no fim */
  document.querySelectorAll('[data-scroll-panel]').forEach((panel) => {
    const inner = panel.querySelector('.compare-inner');
    const toggle = panel.querySelector('[data-panel-toggle]');
    if (!inner || !toggle) return;
    const icon = toggle.querySelector('span');
    let raf = null;
    let playing = false;
    let started = false;
    function maxOffset() {
      return Math.max(0, inner.scrollHeight - panel.clientHeight + 24);
    }
    function setIcon() { if (icon) icon.textContent = playing ? '❚❚' : '▶'; }
    function step() {
      if (!playing) return;
      const current = parseFloat(inner.dataset.offset || '0');
      const next = current + 0.55;
      if (next >= maxOffset()) {
        inner.dataset.offset = String(maxOffset());
        inner.style.transform = `translateY(${-maxOffset()}px)`;
        playing = false;
        setIcon();
        toggle.setAttribute('aria-label', 'Repetir rolagem do exemplo');
        return;
      }
      inner.dataset.offset = String(next);
      inner.style.transform = `translateY(${-next}px)`;
      raf = requestAnimationFrame(step);
    }
    function play() {
      if (reduced) return;
      if (parseFloat(inner.dataset.offset || '0') >= maxOffset()) {
        inner.dataset.offset = '0';
        inner.style.transform = 'translateY(0)';
      }
      playing = true;
      setIcon();
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(step);
    }
    function pause() {
      playing = false;
      cancelAnimationFrame(raf);
      setIcon();
    }
    toggle.addEventListener('click', () => { playing ? pause() : play(); });
    if (reduced) { setIcon(); return; }
    if ('IntersectionObserver' in window) {
      const io = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting && !started) { started = true; play(); }
          else if (!entry.isIntersecting && playing) pause();
        });
      }, { threshold: 0.35 });
      io.observe(panel);
    }
  });

  /* janela do relatório: animação ao entrar + pause/repetir */
  const report = document.querySelector('[data-report-window]');
  const reportToggle = document.querySelector('[data-report-toggle]');
  if (report && reportToggle) {
    const icon = reportToggle.querySelector('span');
    let playing = false;
    function setReport(state) {
      playing = state;
      report.classList.toggle('is-playing', state);
      if (icon) icon.textContent = state ? '❚❚' : '▶';
      reportToggle.setAttribute('aria-label', state ? 'Pausar animação do relatório' : 'Repetir animação do relatório');
    }
    reportToggle.addEventListener('click', () => {
      if (playing) setReport(false);
      else {
        report.classList.remove('is-playing');
        void report.offsetWidth;
        setReport(true);
      }
    });
    if (reduced) setReport(true);
    else if ('IntersectionObserver' in window) {
      const io = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) { setReport(true); io.unobserve(report); }
        });
      }, { threshold: 0.3 });
      io.observe(report);
    } else setReport(true);
  }
})();
