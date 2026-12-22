(() => {
  const storageKey = 'aguilar_arbol_regalos_v1';
  const startingGiftCount = 20;
  const unlockAt = Date.parse('2026-12-25T06:00:00.000Z');
  let initialized = false;
  let pendingReveal = false;
  let names = [];
  let prankScreen;
  let savedGiftTags;
  let unlockMessage = null;

  document.addEventListener('click', event => {
    const target = event.target instanceof Element
      ? event.target.closest('.tree__actions .btn--pino')
      : null;
    if (!target) return;

    event.preventDefault();
    event.stopImmediatePropagation();
    if (!initialized) {
      pendingReveal = true;
      return;
    }

    revealPrank();
  }, true);

  function loadNames() {
    try {
      const saved = JSON.parse(localStorage.getItem(storageKey) || '[]');
      return Array.isArray(saved)
        ? saved.filter(name => typeof name === 'string').slice(-100)
        : [];
    } catch (error) {
      console.error('No se pudo leer el historial local guardado.', error);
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

    treeCount.textContent = String(startingGiftCount);
    const countContainer = treeCount.parentElement;
    if (!countContainer) return;
    countContainer.replaceChildren(
      treeCount,
      document.createTextNode(' regalos bajo el árbol')
    );
  }

  function updateCountdown() {
    if (!unlockMessage || !unlockMessage.isConnected) {
      unlockMessage = [...document.querySelectorAll('.tree__cartela span')]
        .find(element => /^(?:Se abren en|Quedan|Queda|Ya puedes abrirlos)/.test(element.textContent.trim())) || null;
    }
    if (!unlockMessage) return;

    const remaining = unlockAt - Date.now();
    if (remaining <= 0) {
      unlockMessage.textContent = 'Ya puedes abrirlos.';
      return;
    }

    const days = Math.floor(remaining / 86_400_000);
    const hours = Math.floor((remaining % 86_400_000) / 3_600_000);
    let timeLeft;
    let verb = 'Quedan';

    if (days > 0) {
      timeLeft = `${days} ${days === 1 ? 'día' : 'días'}`;
      if (hours > 0) timeLeft += ` y ${hours} h`;
      if (days === 1 && hours === 0) verb = 'Queda';
    } else if (hours > 0) {
      timeLeft = `${hours} h`;
      if (hours === 1) verb = 'Queda';
    } else {
      const minutes = Math.ceil(remaining / 60_000);
      timeLeft = `${minutes} min`;
      if (minutes === 1) verb = 'Queda';
    }

    unlockMessage.textContent = `${verb} ${timeLeft} para dejarle un regalo antes de que lo abra.`;
  }

  function revealPrank() {
    updateTreeCount();
    renderNames();
    prankScreen.hidden = false;
    document.body.classList.add('local-prank-visible');
  }

  function installPrankUi() {
    if (initialized) return;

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

    prankScreen = document.getElementById('prankScreen');
    savedGiftTags = document.getElementById('savedGiftTags');
    const image = document.getElementById('prankImage');
    const fallback = document.getElementById('prankFallback');

    image.addEventListener('error', () => {
      image.hidden = true;
      fallback.hidden = false;
    }, { once: true });

    names = loadNames();
    updateTreeCount();
    updateCountdown();
    window.setInterval(updateCountdown, 60_000);
    document.addEventListener('visibilitychange', updateCountdown);
    if (image.complete && image.naturalWidth === 0) {
      image.hidden = true;
      fallback.hidden = false;
    }

    initialized = true;
    if (pendingReveal) {
      pendingReveal = false;
      revealPrank();
    }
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
