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
    window.setTimeout(() => document.getElementById('localGiftName')?.focus(), 0);
  }, true);

  function installPrankUi() {
    if (initialized) return;
    initialized = true;

    document.body.insertAdjacentHTML('beforeend', `
      <div id="giftDialog" hidden role="dialog" aria-modal="true" aria-labelledby="giftDialogTitle">
        <form class="dialog-card" id="localGiftForm">
          <h2 id="giftDialogTitle">Dejar un regalo</h2>
          <p>Personaliza tu caja y escribe un mensaje para Aguilar.</p>
          <div class="gift-preview" aria-live="polite">
            <div class="gift-preview-box" id="giftPreviewBox" data-shape="cubo"></div>
            <span id="giftPreviewLabel">Caja brillante color lacre, lazo latón</span>
          </div>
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
    const messageInput = document.getElementById('localGiftMessage');
    const submitButton = document.getElementById('submitGift');
    const errorMessage = document.getElementById('giftError');
    const prankScreen = document.getElementById('prankScreen');
    const savedGiftTags = document.getElementById('savedGiftTags');
    const previewBox = document.getElementById('giftPreviewBox');
    const previewLabel = document.getElementById('giftPreviewLabel');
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
      const color = colors[document.getElementById('giftColor').value];
      const ribbon = colors[document.getElementById('giftRibbon').value];
      previewBox.dataset.shape = shape;
      previewBox.style.setProperty('--gift-color', color[0]);
      previewBox.style.setProperty('--ribbon-color', ribbon[0]);
      previewLabel.textContent = `${shapes[shape]} ${materials[material]} color ${color[1]}, listón ${ribbon[1].toLowerCase()}`;
    }

    function openDialog() {
      dialog.hidden = false;
      errorMessage.textContent = storageError;
      window.setTimeout(() => nameInput.focus(), 0);
    }

    function showPrank(name) {
      if (name) {
        const updatedNames = [...names, name].slice(-100);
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
      }

      updateTreeCount();
      renderNames();
      dialog.hidden = true;
      prankScreen.hidden = false;
      document.body.classList.add('local-prank-visible');
    }

    ['giftShape', 'giftMaterial', 'giftColor', 'giftRibbon'].forEach(id => {
      document.getElementById(id).addEventListener('change', updatePreview);
    });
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

      const name = nameInput.value.trim();
      const giftIsComplete = ['giftShape', 'giftMaterial', 'giftColor', 'giftRibbon']
        .every(id => document.getElementById(id).value);
      if (!name || !messageInput.value.trim() || !giftIsComplete) {
        errorMessage.textContent = 'Completa el diseño y escribe tu nombre y regalito.';
        return;
      }

      submitting = true;
      submitButton.disabled = true;
      submitButton.textContent = 'Colocando regalo...';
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
