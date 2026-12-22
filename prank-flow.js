(() => {
  const storageKey = 'aguilar_arbol_regalos_v1';
  const startingGiftCount = 12;
  let initialized = false;
  let pendingDialogOpen = false;

  document.addEventListener('click', event => {
    const target = event.target instanceof Element
      ? event.target.closest('.tree__actions .btn--pino')
      : null;
    if (!target) return;
    event.preventDefault();
    event.stopImmediatePropagation();

    const dialog = document.getElementById('giftDialog');
    if (!dialog) {
      pendingDialogOpen = true;
      return;
    }

    dialog.hidden = false;
    window.setTimeout(() => document.getElementById('localGiftName')?.focus(), 0);
  }, true);

  function installPrankUi() {
    if (initialized) return;
    initialized = true;

    document.body.insertAdjacentHTML('beforeend', `
      <div id="giftDialog" hidden role="dialog" aria-modal="true" aria-labelledby="giftDialogTitle">
        <form class="dialog-card" id="localGiftForm">
          <h2 id="giftDialogTitle">Dejar un regalo</h2>
          <p>Escribe un detalle para Aguilar. Se abrirá el 25 de diciembre.</p>
          <label for="localGiftName">Tu nombre o apodo</label>
          <input id="localGiftName" name="name" type="text" autocomplete="nickname" maxlength="40" placeholder="Tu nombre o apodo">
          <label for="localGiftMessage">Tu regalito</label>
          <textarea id="localGiftMessage" name="message" maxlength="280" placeholder="Escribe tu regalito..."></textarea>
          <p id="giftError" role="status" aria-live="polite"></p>
          <div class="dialog-actions">
            <button class="cancel-btn" id="cancelGift" type="button">Cancelar</button>
            <button class="send-btn" id="submitGift" type="submit">Enviar regalo</button>
          </div>
          <button class="access-code-link" id="accessCodePrank" type="button">Mi código de acceso</button>
        </form>
      </div>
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

    const dialog = document.getElementById('giftDialog');
    const form = document.getElementById('localGiftForm');
    const nameInput = document.getElementById('localGiftName');
    const submitButton = document.getElementById('submitGift');
    const errorMessage = document.getElementById('giftError');
    const prankScreen = document.getElementById('prankScreen');
    const savedGiftTags = document.getElementById('savedGiftTags');
    const prankImage = document.getElementById('prankImage');
    const prankFallback = document.getElementById('prankFallback');
    const accessCodeButton = document.getElementById('accessCodePrank');
    const treeCount = document.querySelector('.tree__count .num');
    let names = [];
    let submitting = false;
    let storageError = '';

    function loadNames() {
      try {
        const saved = JSON.parse(localStorage.getItem(storageKey) || '[]');
        return Array.isArray(saved)
          ? saved.filter(name => typeof name === 'string').slice(-100)
          : [];
      } catch {
        storageError = 'No se pudo leer el historial local guardado.';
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

    function showPrank(name) {
      const updatedNames = name ? [...names, name].slice(-100) : names;
      if (name) {
        try {
          localStorage.setItem(storageKey, JSON.stringify(updatedNames));
        } catch {
          submitting = false;
          submitButton.disabled = false;
          submitButton.textContent = 'Enviar regalo';
          errorMessage.textContent = 'No se pudo guardar el apodo en este navegador.';
          return;
        }
        names = updatedNames;
        updateTreeCount();
      }

      renderNames();
      dialog.hidden = true;
      prankScreen.hidden = false;
      document.body.classList.add('local-prank-visible');
    }

    function openDialog() {
      dialog.hidden = false;
      errorMessage.textContent = storageError;
      window.setTimeout(() => nameInput.focus(), 0);
    }

    names = loadNames();
    updateTreeCount();

    document.getElementById('cancelGift').addEventListener('click', () => {
      dialog.hidden = true;
    });
    dialog.addEventListener('click', event => {
      if (event.target === dialog) dialog.hidden = true;
    });
    document.addEventListener('keydown', event => {
      if (event.key === 'Escape' && !dialog.hidden) dialog.hidden = true;
    });
    form.addEventListener('submit', event => {
      event.preventDefault();
      if (submitting) return;
      submitting = true;
      submitButton.disabled = true;
      submitButton.textContent = 'Colocando regalo...';
      window.setTimeout(() => showPrank(nameInput.value.trim() || 'Anónimo'), 650);
    });
    accessCodeButton.addEventListener('click', () => {
      accessCodeButton.disabled = true;
      accessCodeButton.textContent = 'Verificando código...';
      window.setTimeout(() => showPrank(''), 650);
    });
    prankImage.addEventListener('error', () => {
      prankImage.hidden = true;
      prankFallback.hidden = false;
    }, { once: true });
    if (prankImage.complete && prankImage.naturalWidth === 0) {
      prankImage.hidden = true;
      prankFallback.hidden = false;
    }

    renderNames();
    if (pendingDialogOpen) {
      pendingDialogOpen = false;
      openDialog();
    }
  }

  function waitForScene(attempt) {
    if (window.__aguilarSceneReady && document.querySelector('.tree__actions .btn--pino')) {
      installPrankUi();
      return;
    }

    if (attempt >= 120) {
      console.error('No se pudo preparar el formulario local de regalos.');
      return;
    }

    window.setTimeout(() => waitForScene(attempt + 1), 100);
  }

  window.addEventListener('load', () => waitForScene(0), { once: true });
})();
