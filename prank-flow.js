(() => {
  const storageKey = 'aguilar_arbol_regalos_v1';
  const startingGiftCount = 20;
  const unlockAt = Date.parse('2026-12-25T06:00:00.000Z');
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
    document.body.classList.add('local-gift-editor-open');
    const designStep = document.getElementById('giftDesignStep');
    const messageStep = document.getElementById('giftMessageStep');
    const nextButton = document.getElementById('nextGift');
    const submitButton = document.getElementById('submitGift');
    const backButton = document.getElementById('backGift');
    if (designStep) designStep.hidden = false;
    if (messageStep) messageStep.hidden = true;
    if (nextButton) nextButton.hidden = false;
    if (submitButton) submitButton.hidden = true;
    if (backButton) backButton.hidden = true;
    const stepTitle = document.getElementById('giftStepTitle');
    if (stepTitle) stepTitle.textContent = 'Elige la caja';
    window.setTimeout(() => document.getElementById('shape-cubo')?.focus(), 0);
  }, true);

  function installPrankUi() {
    if (initialized) return;
    initialized = true;

    document.body.insertAdjacentHTML('beforeend', `
      <div id="giftDialog" hidden role="dialog" aria-modal="true" aria-labelledby="giftDialogTitle">
        <form class="dialog-card gift-sheet" id="localGiftForm">
          <div class="sheet-grabber" aria-hidden="true"><span></span></div>
          <header class="sheet-header">
            <h2 id="giftDialogTitle">Un regalo para Aguilar</h2>
            <button class="sheet-close" id="closeGift" type="button" aria-label="Cerrar">×</button>
          </header>
          <p class="sheet-step-label" id="giftStepTitle">Elige la caja</p>
          <div class="sheet-content" id="giftDesignStep">
          <div class="gift-preview" aria-live="polite">
            <div class="gift-preview-box" id="giftPreviewBox" data-shape="cubo"></div>
            <span id="giftPreviewLabel">Caja brillante color lacre, lazo latón</span>
          </div>
          <section class="choice-section">
            <h3>Forma</h3>
            <div class="shape-grid">
              <button class="choice-tile shape-choice is-selected" id="shape-cubo" type="button" data-choice-group="shape" data-choice-value="cubo" aria-pressed="true"><svg viewBox="0 0 48 48" aria-hidden="true"><path d="M24 5 43 15 24 25 5 15 24 5Zm-19 10v22l19 10 19-10V15M24 25v22M5 15l19 10 19-10"/></svg><span>Cubo</span></button>
              <button class="choice-tile shape-choice" type="button" data-choice-group="shape" data-choice-value="alta" aria-pressed="false"><svg viewBox="0 0 48 48" aria-hidden="true"><path d="m13 8 11-5 11 5v32l-11 5-11-5V8Zm0 0 11 6 11-6M24 14v31"/></svg><span>Alta</span></button>
              <button class="choice-tile shape-choice" type="button" data-choice-group="shape" data-choice-value="plana" aria-pressed="false"><svg viewBox="0 0 48 48" aria-hidden="true"><path d="m4 24 20-10 20 10-20 10L4 24Zm0 0v9l20 10 20-10v-9M24 34v9"/></svg><span>Plana</span></button>
              <button class="choice-tile shape-choice" type="button" data-choice-group="shape" data-choice-value="sombrerera" aria-pressed="false"><svg viewBox="0 0 48 48" aria-hidden="true"><ellipse cx="24" cy="12" rx="18" ry="7"/><path d="M6 12v23c0 4 8 7 18 7s18-3 18-7V12M6 24c0 4 8 7 18 7s18-3 18-7"/></svg><span>Sombrerera</span></button>
            </div>
          </section>
          <section class="choice-section">
            <h3>Material</h3>
            <div class="material-grid">
              <button class="choice-tile material-choice" type="button" data-choice-group="material" data-choice-value="terciopelo" aria-pressed="false"><span>Mate</span><em>aterciopelado</em></button>
              <button class="choice-tile material-choice is-selected" type="button" data-choice-group="material" data-choice-value="ceramica" aria-pressed="true"><span>Brillante</span><em>couché</em></button>
              <button class="choice-tile material-choice" type="button" data-choice-group="material" data-choice-value="laton" aria-pressed="false"><span>Metalizado</span><em>espejo</em></button>
              <button class="choice-tile material-choice" type="button" data-choice-group="material" data-choice-value="holografico" aria-pressed="false"><span>Holográfico</span><em>tornasol</em></button>
              <button class="choice-tile material-choice" type="button" data-choice-group="material" data-choice-value="estampado" aria-pressed="false"><span>Lunares</span><em>clásico</em></button>
              <button class="choice-tile material-choice" type="button" data-choice-group="material" data-choice-value="rayas" aria-pressed="false"><span>Rayas</span><em>caramelo</em></button>
              <button class="choice-tile material-choice" type="button" data-choice-group="material" data-choice-value="escoces" aria-pressed="false"><span>Escocés</span><em>tartán</em></button>
              <button class="choice-tile material-choice" type="button" data-choice-group="material" data-choice-value="copos" aria-pressed="false"><span>Copos</span><em>nieve</em></button>
            </div>
          </section>
          <div class="gift-options">
            <label for="giftShape">Forma
              <select id="giftShape" name="shape">
                <option value="cubo">Cubo</option><option value="alta">Alta</option>
                <option value="plana">Plana</option><option value="sombrerera">Sombrerera</option>
              </select>
            </label>
            <label for="giftMaterial">Material
              <select id="giftMaterial" name="material">
                <option value="terciopelo">Mate aterciopelado</option><option value="ceramica" selected>Brillante couché</option>
                <option value="laton">Metalizado espejo</option><option value="holografico">Holográfico tornasol</option>
                <option value="estampado">Lunares clásico</option><option value="rayas">Rayas caramelo</option>
                <option value="escoces">Escocés tartán</option><option value="copos">Copos de nieve</option>
                <option value="vidrio">Vidrio</option>
              </select>
            </label>
            <label for="giftColor">Color
              <select id="giftColor" name="color">
                <option value="pino">Pino</option><option value="lacre" selected>Lacre</option>
                <option value="marfil">Marfil</option><option value="tinta">Azul tinta</option>
                <option value="ciruela">Ciruela</option><option value="mostaza">Mostaza</option>
                <option value="salvia">Salvia</option><option value="carbon">Carbón</option>
                <option value="morado">Morado</option><option value="rosado">Rosa</option>
                <option value="cian">Cian</option><option value="lavanda">Lavanda</option>
                <option value="rojo">Rojo</option><option value="terracota">Terracota</option>
                <option value="esmeralda">Esmeralda</option><option value="celeste">Celeste</option>
              </select>
            </label>
            <label for="giftRibbon">Listón
              <select id="giftRibbon" name="ribbon">
                <option value="laton" selected>Latón</option><option value="plata">Plata</option>
                <option value="marfil">Marfil</option><option value="rosado">Rosa</option>
                <option value="lacre">Lacre</option><option value="pino">Pino</option>
                <option value="carbon">Carbón</option>
              </select>
            </label>
          </div>
          <section class="choice-section">
            <h3>Color</h3>
            <div class="swatch-grid">
              <button class="choice-swatch" type="button" data-choice-group="color" data-choice-value="rojo" aria-label="Rojo" title="Rojo" style="--swatch-color:#bf3931"></button>
              <button class="choice-swatch is-selected" type="button" data-choice-group="color" data-choice-value="lacre" aria-label="Lacre" title="Lacre" style="--swatch-color:#a8332c" aria-pressed="true"></button>
              <button class="choice-swatch" type="button" data-choice-group="color" data-choice-value="terracota" aria-label="Terracota" title="Terracota" style="--swatch-color:#bd684f"></button>
              <button class="choice-swatch" type="button" data-choice-group="color" data-choice-value="rosado" aria-label="Rosa" title="Rosa" style="--swatch-color:#d99ba0"></button>
              <button class="choice-swatch" type="button" data-choice-group="color" data-choice-value="mostaza" aria-label="Mostaza" title="Mostaza" style="--swatch-color:#c39539"></button>
              <button class="choice-swatch" type="button" data-choice-group="color" data-choice-value="salvia" aria-label="Salvia" title="Salvia" style="--swatch-color:#879b81"></button>
              <button class="choice-swatch" type="button" data-choice-group="color" data-choice-value="esmeralda" aria-label="Esmeralda" title="Esmeralda" style="--swatch-color:#328068"></button>
              <button class="choice-swatch" type="button" data-choice-group="color" data-choice-value="pino" aria-label="Pino" title="Pino" style="--swatch-color:#244b37"></button>
              <button class="choice-swatch" type="button" data-choice-group="color" data-choice-value="cian" aria-label="Cian" title="Cian" style="--swatch-color:#56aeba"></button>
              <button class="choice-swatch" type="button" data-choice-group="color" data-choice-value="celeste" aria-label="Celeste" title="Celeste" style="--swatch-color:#8bbdd1"></button>
              <button class="choice-swatch" type="button" data-choice-group="color" data-choice-value="tinta" aria-label="Azul tinta" title="Azul tinta" style="--swatch-color:#263d63"></button>
              <button class="choice-swatch" type="button" data-choice-group="color" data-choice-value="lavanda" aria-label="Lavanda" title="Lavanda" style="--swatch-color:#b2a1d0"></button>
              <button class="choice-swatch" type="button" data-choice-group="color" data-choice-value="morado" aria-label="Morado" title="Morado" style="--swatch-color:#795a94"></button>
              <button class="choice-swatch" type="button" data-choice-group="color" data-choice-value="ciruela" aria-label="Ciruela" title="Ciruela" style="--swatch-color:#61304f"></button>
              <button class="choice-swatch" type="button" data-choice-group="color" data-choice-value="marfil" aria-label="Marfil" title="Marfil" style="--swatch-color:#ece8d8"></button>
              <button class="choice-swatch" type="button" data-choice-group="color" data-choice-value="carbon" aria-label="Carbón" title="Carbón" style="--swatch-color:#414544"></button>
            </div>
          </section>
          <section class="choice-section">
            <h3 id="ribbonTitle">Lazo Latón</h3>
            <div class="swatch-grid ribbon-grid">
              <button class="choice-swatch is-selected" type="button" data-choice-group="ribbon" data-choice-value="laton" aria-label="Listón Latón" title="Latón" style="--swatch-color:#c39539" aria-pressed="true"></button>
              <button class="choice-swatch" type="button" data-choice-group="ribbon" data-choice-value="plata" aria-label="Listón Plata" title="Plata" style="--swatch-color:#aeb4b8"></button>
              <button class="choice-swatch" type="button" data-choice-group="ribbon" data-choice-value="marfil" aria-label="Listón Marfil" title="Marfil" style="--swatch-color:#ece8d8"></button>
              <button class="choice-swatch" type="button" data-choice-group="ribbon" data-choice-value="rosado" aria-label="Listón Rosa" title="Rosa" style="--swatch-color:#d99ba0"></button>
              <button class="choice-swatch" type="button" data-choice-group="ribbon" data-choice-value="lacre" aria-label="Listón Lacre" title="Lacre" style="--swatch-color:#a8332c"></button>
              <button class="choice-swatch" type="button" data-choice-group="ribbon" data-choice-value="pino" aria-label="Listón Pino" title="Pino" style="--swatch-color:#244b37"></button>
              <button class="choice-swatch" type="button" data-choice-group="ribbon" data-choice-value="carbon" aria-label="Listón Carbón" title="Carbón" style="--swatch-color:#414544"></button>
            </div>
          </section>
          </div>
          <div class="sheet-content message-step" id="giftMessageStep" hidden>
          <label for="localGiftName">Tu nombre</label>
          <input id="localGiftName" name="name" type="text" autocomplete="nickname" maxlength="40" placeholder="Así sabrá de quién es">
          <label for="localGiftMessage">Tu mensaje</label>
          <textarea id="localGiftMessage" name="message" maxlength="280" placeholder="Lo que quieras decirle a Aguilar"></textarea>
          <p id="giftError" role="status" aria-live="polite"></p>
          <button class="access-code-link" id="accessCodePrank" type="button">Mi código de acceso</button>
          </div>
          <footer class="sheet-footer">
            <button class="cancel-btn" id="backGift" type="button" hidden>Cambiar la caja</button>
            <button class="send-btn" id="nextGift" type="button">Siguiente: tu mensaje</button>
            <button class="send-btn" id="submitGift" type="submit" hidden>Dejar bajo el árbol</button>
          </footer>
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
    const messageInput = document.getElementById('localGiftMessage');
    const submitButton = document.getElementById('submitGift');
    const errorMessage = document.getElementById('giftError');
    const prankScreen = document.getElementById('prankScreen');
    const savedGiftTags = document.getElementById('savedGiftTags');
    const previewBox = document.getElementById('giftPreviewBox');
    const previewLabel = document.getElementById('giftPreviewLabel');
    const designStep = document.getElementById('giftDesignStep');
    const messageStep = document.getElementById('giftMessageStep');
    const nextButton = document.getElementById('nextGift');
    const backButton = document.getElementById('backGift');
    const closeButton = document.getElementById('closeGift');
    const ribbonTitle = document.getElementById('ribbonTitle');
    let unlockMessage = null;
    const image = document.getElementById('prankImage');
    const fallback = document.getElementById('prankFallback');
    const accessCodeButton = document.getElementById('accessCodePrank');
    const colors = {
      pino: ['#244b37', 'Pino'], lacre: ['#a8332c', 'Lacre'], marfil: ['#ece8d8', 'Marfil'],
      tinta: ['#263d63', 'Azul tinta'], ciruela: ['#61304f', 'Ciruela'], mostaza: ['#c39539', 'Mostaza'],
      salvia: ['#879b81', 'Salvia'], carbon: ['#414544', 'Carbón'], morado: ['#795a94', 'Morado'],
      rosado: ['#d99ba0', 'Rosa'], cian: ['#56aeba', 'Cian'], lavanda: ['#b2a1d0', 'Lavanda'],
      rojo: ['#bf3931', 'Rojo'], terracota: ['#bd684f', 'Terracota'],
      esmeralda: ['#328068', 'Esmeralda'], celeste: ['#8bbdd1', 'Celeste'],
      laton: ['#c39539', 'Latón'], plata: ['#aeb4b8', 'Plata'],
    };
    const shapes = { cubo: 'Caja', alta: 'Caja alta', plana: 'Caja plana', sombrerera: 'Sombrerera' };
    const materials = {
      terciopelo: 'mate', ceramica: 'brillante', laton: 'metalizada', holografico: 'holográfica',
      estampado: 'de lunares', rayas: 'a rayas', escoces: 'escocesa', copos: 'con copos', vidrio: 'de vidrio',
    };
    let names = [];
    let storageError = '';
    let submitting = false;

    function loadNames() {
      try {
        const saved = JSON.parse(localStorage.getItem(storageKey) || '[]');
        return Array.isArray(saved)
          ? saved.filter(name => typeof name === 'string').slice(-100)
          : [];
      } catch {
        storageError = 'No se pudo leer el historial local guardado.';
        console.error(storageError);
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

    function updatePreview() {
      const shape = document.getElementById('giftShape').value;
      const material = document.getElementById('giftMaterial').value;
      const color = colors[document.getElementById('giftColor').value] || colors.lacre;
      const ribbon = colors[document.getElementById('giftRibbon').value] || colors.laton;
      previewBox.dataset.shape = shape;
      previewBox.style.setProperty('--gift-color', color[0]);
      previewBox.style.setProperty('--ribbon-color', ribbon[0]);
      previewLabel.textContent = `${shapes[shape]} ${materials[material]} color ${color[1]}, listón ${ribbon[1].toLowerCase()}`;
      ribbonTitle.textContent = `Lazo ${ribbon[1]}`;
    }

    function showStep(step) {
      const designing = step === 'design';
      designStep.hidden = !designing;
      messageStep.hidden = designing;
      nextButton.hidden = !designing;
      submitButton.hidden = designing;
      backButton.hidden = designing;
      document.getElementById('giftStepTitle').textContent = designing ? 'Elige la caja' : 'Tu mensaje';
      if (designing) {
        document.querySelector('#giftDesignStep .shape-choice').focus();
      } else {
        nameInput.focus();
      }
    }

    function closeDialog() {
      dialog.hidden = true;
      document.body.classList.remove('local-gift-editor-open');
    }

    function openDialog() {
      dialog.hidden = false;
      document.body.classList.add('local-gift-editor-open');
      errorMessage.textContent = storageError;
      showStep('design');
      window.setTimeout(() => document.querySelector('#giftDesignStep .shape-choice').focus(), 0);
    }

    function showPrank(name) {
      if (name) {
        const updatedNames = [...names, name].slice(-100);
        try {
          localStorage.setItem(storageKey, JSON.stringify(updatedNames));
        } catch {
          submitting = false;
          submitButton.disabled = false;
          submitButton.textContent = 'Dejar bajo el árbol';
          errorMessage.textContent = 'No se pudo guardar el apodo en este navegador.';
          return;
        }
        names = updatedNames;
      }

      updateTreeCount();
      renderNames();
      dialog.hidden = true;
      document.body.classList.remove('local-gift-editor-open');
      prankScreen.hidden = false;
      document.body.classList.add('local-prank-visible');
    }

    document.querySelectorAll('[data-choice-group]').forEach(button => {
      button.setAttribute('aria-pressed', String(button.classList.contains('is-selected')));
      button.addEventListener('click', () => {
        const { choiceGroup, choiceValue } = button.dataset;
        const select = document.getElementById(`gift${choiceGroup[0].toUpperCase()}${choiceGroup.slice(1)}`);
        if (!select || ![...select.options].some(option => option.value === choiceValue)) return;
        select.value = choiceValue;
        document.querySelectorAll(`[data-choice-group="${choiceGroup}"]`).forEach(option => {
          const selected = option === button;
          option.classList.toggle('is-selected', selected);
          option.setAttribute('aria-pressed', String(selected));
        });
        updatePreview();
      });
    });
    nextButton.addEventListener('click', () => {
      const giftIsComplete = ['giftShape', 'giftMaterial', 'giftColor', 'giftRibbon']
        .every(id => document.getElementById(id).value);
      if (!giftIsComplete) {
        errorMessage.textContent = 'Elige la forma, el material, el color y el listón.';
        return;
      }
      errorMessage.textContent = '';
      showStep('message');
    });
    backButton.addEventListener('click', () => {
      errorMessage.textContent = '';
      showStep('design');
    });
    closeButton.addEventListener('click', closeDialog);
    dialog.addEventListener('click', event => {
      if (event.target === dialog) closeDialog();
    });
    document.addEventListener('keydown', event => {
      if (event.key === 'Escape' && !dialog.hidden) closeDialog();
    });
    form.addEventListener('submit', event => {
      event.preventDefault();
      if (submitting) return;
      if (messageStep.hidden) {
        errorMessage.textContent = 'Primero termina el diseño de tu regalo.';
        return;
      }

      const name = nameInput.value.trim();
      const giftIsComplete = ['giftShape', 'giftMaterial', 'giftColor', 'giftRibbon']
        .every(id => document.getElementById(id).value);
      if (!giftIsComplete) {
        errorMessage.textContent = 'Completa el diseño de tu regalo antes de enviarlo.';
        return;
      }
      if (!name || !messageInput.value.trim()) {
        errorMessage.textContent = 'Escribe tu nombre y tu mensaje para dejar el regalo.';
        return;
      }

      submitting = true;
      submitButton.disabled = true;
      submitButton.textContent = 'Dejando tu regalo…';
      window.setTimeout(() => showPrank(name), 650);
    });
    accessCodeButton.addEventListener('click', () => form.requestSubmit());
    image.addEventListener('error', () => {
      image.hidden = true;
      fallback.hidden = false;
    }, { once: true });

    names = loadNames();
    errorMessage.textContent = storageError;
    updateTreeCount();
    updateCountdown();
    window.setInterval(updateCountdown, 60_000);
    document.addEventListener('visibilitychange', updateCountdown);
    updatePreview();
    renderNames();
    if (image.complete && image.naturalWidth === 0) {
      image.hidden = true;
      fallback.hidden = false;
    }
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
      console.error('No se pudo preparar la pantalla local de regalos.');
      return;
    }

    window.setTimeout(() => waitForScene(attempt + 1), 100);
  }

  window.addEventListener('load', () => waitForScene(0), { once: true });
})();
