(() => {
  'use strict';
  const data = window.BLINDAGEM_DATA || {};
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const version = data.version ? `v${data.version}` : '';

  /* título do hero palavra a palavra */
  const h1 = document.querySelector('.hero h1');
  if (h1 && !reduced) {
    let wi = 0;
    [...h1.childNodes].forEach((node) => {
      if (node.nodeType !== 3) return;
      const frag = document.createDocumentFragment();
      node.textContent.split(/(\s+)/).forEach((part) => {
        if (!part.trim()) { frag.appendChild(document.createTextNode(part)); return; }
        const span = document.createElement('span');
        span.className = 'h1-word';
        span.style.transitionDelay = `${180 + wi * 55}ms`;
        span.textContent = part;
        wi += 1;
        frag.appendChild(span);
      });
      node.replaceWith(frag);
    });
    requestAnimationFrame(() => requestAnimationFrame(() => h1.classList.add('words-in')));
  }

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

  /* stagger de células, pílulas, tiles, FAQ e cards de apoio */
  if (!reduced && 'IntersectionObserver' in window) {
    const groups = document.querySelectorAll('.sources-grid,.pill-cloud,.agents-strip,.faq-grid,.support-cards,.comparison-pills');
    const gio = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        [...entry.target.children].forEach((child, i) => {
          child.style.transitionDelay = `${Math.min(i * 60, 540)}ms`;
          child.classList.add('stagger-in');
        });
        gio.unobserve(entry.target);
      });
    }, { threshold: 0.12 });
    groups.forEach((g) => { [...g.children].forEach((c) => c.classList.add('stagger-item')); gio.observe(g); });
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
      const probe = 52;
      let theme = 'dark';
      for (const section of themed) {
        const rect = section.getBoundingClientRect();
        if (rect.top <= probe) theme = section.dataset.headerTheme;
        if (rect.top <= probe && rect.bottom > probe) break;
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
    const start = heroStage.getBoundingClientRect().top + window.scrollY - window.innerHeight * 0.92 + drop * 0.4;
    const progress = range > 0 ? Math.min(1, Math.max(0, (window.scrollY - start) / range)) : 1;
    const angle = maxAngle * (1 - progress);
    heroStage.style.setProperty('--hero-tilt', `${angle.toFixed(2)}deg`);
    heroPanels.forEach((panel) => panel.classList.toggle('is-tilting', angle > 0.05));
    const hero = document.querySelector('.hero');
    if (hero) hero.style.setProperty('--hero-p', progress.toFixed(3));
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

  const footer = document.querySelector('.site-footer');
  function updateFooter() {
    if (!footer || reduced) return;
    const rect = footer.getBoundingClientRect();
    const progress = Math.min(1, Math.max(0, (window.innerHeight - rect.top) / (window.innerHeight + rect.height)));
    footer.style.setProperty('--footer-p', progress.toFixed(3));
  }
  document.querySelector('[data-back-top]')?.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: reduced ? 'auto' : 'smooth' });
  });

  let ticking = false;
  window.addEventListener('scroll', () => {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(() => { updateHeader(); updateHeroTilt(); updateCta(); updateFooter(); ticking = false; });
  }, { passive: true });
  window.addEventListener('resize', updateHeroTilt, { passive: true });
  updateHeader(); updateHeroTilt(); updateCta(); updateFooter();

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

  let heroSwap = 0;
  setupTabs('.hero-tabs', (tab) => {
    const stage = document.querySelector('.hero-stage');
    const panels = [...document.querySelectorAll('[data-hero-panel]')];
    const next = panels.find((panel) => panel.dataset.heroPanel === tab.dataset.heroTab);
    const current = panels.find((panel) => panel.classList.contains('is-active'))
      || panels.find((panel) => !panel.hidden);
    if (!next || next === current) return;
    const swap = ++heroSwap;
    /* clique rápido no meio da troca: fecha a anterior na hora, sem resíduo */
    panels.forEach((panel) => {
      panel.classList.remove('is-leaving', 'is-entering');
      panel.removeAttribute('aria-hidden');
      if (panel !== current && panel !== next) panel.hidden = true;
    });
    if (reduced || !stage || !current) {
      panels.forEach((panel) => { const a = panel === next; panel.hidden = !a; panel.classList.toggle('is-active', a); });
      if (stage) { stage.style.height = ''; stage.style.overflow = ''; }
      return;
    }
    /* slide na direção da aba: o novo desliza por cima e o antigo recua
       embaixo, como no modelo. Sem frame com o fundo aparecendo */
    stage.dataset.dir = panels.indexOf(next) > panels.indexOf(current) ? 'next' : 'back';
    const before = stage.offsetHeight;
    stage.style.height = `${before}px`;
    stage.style.overflow = 'hidden';
    current.classList.remove('is-active');
    current.classList.add('is-leaving');
    current.setAttribute('aria-hidden', 'true');
    next.hidden = false;
    next.classList.add('is-active', 'is-entering');
    const after = next.offsetHeight;
    void stage.offsetHeight;
    requestAnimationFrame(() => {
      if (swap !== heroSwap) return;
      stage.style.height = `${after}px`;
    });
    window.setTimeout(() => {
      if (swap !== heroSwap) return;
      heroSwap += 1;
      current.hidden = true;
      current.classList.remove('is-leaving');
      current.removeAttribute('aria-hidden');
      next.classList.remove('is-entering');
      stage.style.height = '';
      stage.style.overflow = '';
      updateHeroTilt();
    }, 1150);
  });

  const installCommand = document.getElementById('install-command');
  const installCard = document.querySelector('.install-card');
  setupTabs('.install-tabs', (tab) => {
    if (!installCommand || !tab.dataset.command) return;
    if (reduced || !installCard) { installCommand.textContent = tab.dataset.command; return; }
    const before = installCard.offsetHeight;
    installCommand.textContent = tab.dataset.command;
    const after = installCard.offsetHeight;
    if (before !== after) {
      installCard.style.height = `${before}px`;
      installCard.style.overflow = 'hidden';
      requestAnimationFrame(() => {
        installCard.style.transition = 'height .4s cubic-bezier(.22,.61,.21,1)';
        installCard.style.height = `${after}px`;
        window.setTimeout(() => { installCard.style.height = ''; installCard.style.overflow = ''; installCard.style.transition = ''; }, 430);
      });
    }
  });

  /* copiar comando (hero, instalação, rodapé) */
  document.querySelectorAll('[data-copy-target]').forEach((button) => {
    const label = button.querySelector('span');
    button.addEventListener('click', async () => {
      const target = document.getElementById(button.dataset.copyTarget);
      if (!target) return;
      const text = target.textContent.trim();
      let copied = true;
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
        copied = document.execCommand('copy');
        area.remove();
      }
      if (label) {
        const original = label.textContent;
        const copyIcon = button.querySelector('.copy-icon');
        const checkIcon = button.querySelector('.check-icon');
        label.textContent = copied ? 'Copiado' : 'Copie manualmente';
        button.classList.add('is-copied');
        if (copyIcon) copyIcon.setAttribute('hidden', '');
        if (checkIcon) checkIcon.removeAttribute('hidden');
        button.setAttribute('aria-label', copied ? 'Comando copiado' : 'Não foi possível copiar. Selecione o comando e copie manualmente.');
        window.setTimeout(() => {
          label.textContent = original;
          button.classList.remove('is-copied');
          if (copyIcon) copyIcon.removeAttribute('hidden');
          if (checkIcon) checkIcon.setAttribute('hidden', '');
          button.setAttribute('aria-label', 'Copiar comando de instalação');
        }, 2000);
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
          if (entry.isIntersecting) { started = true; if (!playing) play(); }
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
      report.classList.toggle('is-paused', !state && report.classList.contains('is-playing'));
      if (icon) icon.textContent = state ? '❚❚' : '▶';
      reportToggle.setAttribute('aria-label', state ? 'Pausar animação do relatório' : 'Repetir animação do relatório');
    }
    reportToggle.addEventListener('click', () => {
      if (playing) { playing = false; report.classList.add('is-paused'); if (icon) icon.textContent = '▶'; reportToggle.setAttribute('aria-label', 'Retomar animação do relatório'); }
      else if (report.classList.contains('is-paused')) setReport(true);
      else {
        report.classList.remove('is-playing', 'is-paused');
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
