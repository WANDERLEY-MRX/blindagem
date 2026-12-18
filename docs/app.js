(() => {
  const data = window.BLINDAGEM_DATA || {};
  const version = data.version ? `v${data.version}` : 'v5.0.0';

  document.querySelectorAll('[data-version]').forEach((node) => {
    node.textContent = version;
  });
  document.querySelectorAll('[data-references]').forEach((node) => {
    if (data.references) node.textContent = String(data.references);
  });
  document.querySelectorAll('[data-sources]').forEach((node) => {
    if (data.sources) node.textContent = String(data.sources);
  });

  const revealItems = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px' });
    revealItems.forEach((item) => observer.observe(item));
  } else {
    revealItems.forEach((item) => item.classList.add('is-visible'));
  }

  const command = document.getElementById('install-command');
  const tabs = [...document.querySelectorAll('.install-tabs [role="tab"]')];
  tabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      tabs.forEach((item) => item.setAttribute('aria-selected', String(item === tab)));
      if (command && tab.dataset.command) command.textContent = tab.dataset.command;
    });
  });

  const copyButton = document.getElementById('copy-command');
  if (copyButton && command) {
    const label = copyButton.querySelector('span');
    copyButton.addEventListener('click', async () => {
      const text = command.textContent.trim();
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
        label.textContent = 'Copiado';
        window.setTimeout(() => { label.textContent = 'Copiar'; }, 1600);
      }
    });
  }

  const starsNode = document.querySelector('[data-stars]');
  if (starsNode && data.repository) {
    fetch(`https://api.github.com/repos/${data.repository}`, {
      headers: { Accept: 'application/vnd.github+json' }
    })
      .then((response) => (response.ok ? response.json() : null))
      .then((repo) => {
        if (!repo || typeof repo.stargazers_count !== 'number') return;
        const stars = repo.stargazers_count;
        starsNode.textContent = stars >= 1000 ? `${(stars / 1000).toFixed(1).replace('.', ',')}k` : String(stars);
      })
      .catch(() => {});
  }
})();
