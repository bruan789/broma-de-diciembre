(() => {
  const storageKey = 'aguilar_arbol_regalos_v1';
  const startingGiftCount = 15;
  let initialized = false;

  function installPrankUi() {
    if (initialized) return;
    initialized = true;

    document.body.insertAdjacentHTML('beforeend', `
      <section id="prankScreen" hidden aria-live="polite">
        <div class="prank-content pop-in">
          <header class="prank-header"><span class="prank-logo">Abeto</span><div class="prank-top-icons"><span>?</span><span>ES</span><span>🔇</span></div></header>
          <div class="prank-art"><img class="prank-image" id="prankImage" src="mono.png" alt="Gorila haciendo una seña obscena"><span class="prank-fallback" id="prankFallback" role="img" aria-label="Mono sorprendido" hidden>🐵</span></div>
          <h1>Busquen a chambear mejor.</h1>
          <p class="prank-subtitle">¡Caíste en el arbolito! Regresa cuando tengas chamba.</p>
          <section class="saved-gifts"><h2>Regalitos que ya cayeron:</h2><div class="gift-tags" id="savedGiftTags"></div></section>
        </div>
      </section>
    `);

    const savedGiftTags = document.getElementById('savedGiftTags');
    const prankScreen = document.getElementById('prankScreen');
    const prankImage = document.getElementById('prankImage');
    const prankFallback = document.getElementById('prankFallback');
    let names = [];

    function loadNames() {
      try {
        const saved = JSON.parse(localStorage.getItem(storageKey) || '[]');
        return Array.isArray(saved)
          ? saved.filter(name => typeof name === 'string').slice(-100)
          : [];
      } catch {
        console.error('No se pudo leer el historial local guardado.');
        return [];
      }
    }

    function renderNames() {
      savedGiftTags.replaceChildren();
      if (!names.length) {
        const tag = document.createElement('span');
        tag.className = 'gift-tag';
        tag.textContent = '🎁 Nadie todavía';
        savedGiftTags.appendChild(tag);
        return;
      }

      names.forEach(name => {
        const tag = document.createElement('span');
        tag.className = 'gift-tag';
        tag.textContent = `🎁 ${name}`;
        savedGiftTags.appendChild(tag);
      });
    }

    function updateTreeCount() {
      const treeCount = document.querySelector('.tree__count .num');
      if (!treeCount) return;

      const count = startingGiftCount + names.length;
      treeCount.textContent = String(count);
      const countContainer = treeCount.parentElement;
      if (!countContainer) return;
      countContainer.replaceChildren(
        treeCount,
        document.createTextNode(count === 1 ? ' regalo bajo el árbol' : ' regalos bajo el árbol')
      );
    }

    function showPrank(name, form) {
      if (name) {
        const updatedNames = [...names, name].slice(-100);
        try {
          localStorage.setItem(storageKey, JSON.stringify(updatedNames));
        } catch {
          let error = form.querySelector('[data-local-prank-error]');
          if (!error) {
            error = document.createElement('p');
            error.className = 'error';
            error.setAttribute('role', 'alert');
            error.dataset.localPrankError = 'true';
            form.querySelector('.sheet__foot')?.prepend(error);
          }
          error.textContent = 'No se pudo guardar el apodo en este navegador.';
          return;
        }
        names = updatedNames;
        updateTreeCount();
      }

      renderNames();
      const dialog = form.closest('[role="dialog"]');
      if (dialog) dialog.hidden = true;
      prankScreen.hidden = false;
      document.body.classList.add('local-prank-visible');
    }

    document.addEventListener('submit', event => {
      const form = event.target instanceof HTMLFormElement ? event.target : null;
      if (!form || !form.classList.contains('sheet__form')) return;

      const nameInput = form.querySelector('#from');
      const messageInput = form.querySelector('#message');
      if (!(nameInput instanceof HTMLInputElement) || !(messageInput instanceof HTMLTextAreaElement)) return;

      const name = nameInput.value.trim();
      if (!name || !messageInput.value.trim()) return;

      event.preventDefault();
      event.stopImmediatePropagation();
      showPrank(name, form);
    }, true);

    document.addEventListener('click', event => {
      const target = event.target instanceof Element
        ? event.target.closest('[data-prank-access-code]')
        : null;
      if (!target) return;
      event.preventDefault();
      event.stopImmediatePropagation();
      showPrank('', target.closest('form') || document.body);
    }, true);

    const addAccessCodeShortcut = () => {
      const footer = document.querySelector('.sheet__form .sheet__foot');
      if (!footer || footer.querySelector('[data-prank-access-code]')) return;

      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'text-link';
      button.dataset.prankAccessCode = 'true';
      button.textContent = 'Mi código de acceso';
      footer.appendChild(button);
    };
    new MutationObserver(addAccessCodeShortcut).observe(document.body, {
      childList: true,
      subtree: true,
    });

    prankImage.addEventListener('error', () => {
      prankImage.hidden = true;
      prankFallback.hidden = false;
    }, { once: true });
    if (prankImage.complete && prankImage.naturalWidth === 0) {
      prankImage.hidden = true;
      prankFallback.hidden = false;
    }

    names = loadNames();
    updateTreeCount();
    renderNames();
  }

  function waitForScene(attempt) {
    if (window.__aguilarSceneReady && document.querySelector('.tree__actions .btn--pino')) {
      installPrankUi();
      return;
    }

    if (attempt >= 120) {
      console.error('No se pudo preparar la pantalla local de regalos.');
      return;
    }

    window.setTimeout(() => waitForScene(attempt + 1), 100);
  }

  window.addEventListener('load', () => waitForScene(0), { once: true });
})();
