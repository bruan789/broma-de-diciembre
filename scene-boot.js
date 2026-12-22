(() => {
  function waitForScene(attempt) {
    const canvas = document.querySelector('.stage canvas[data-engine="three.js r187"]');
    if (canvas) {
      window.__aguilarSceneReady = true;
      return;
    }

    if (attempt >= 100) {
      console.error('No se pudo iniciar la escena 3D original de Abeto.');
      return;
    }

    window.setTimeout(() => waitForScene(attempt + 1), 100);
  }

  window.addEventListener('load', () => {
    if (document.querySelector('.stage canvas[data-engine="three.js r187"]')) {
      window.__aguilarSceneReady = true;
      return;
    }

    const runtime = globalThis.TURBOPACK;
    if (!runtime || typeof runtime.push !== 'function') {
      console.error('No se encontró el runtime local de Turbopack.');
      return;
    }

    try {
      runtime.push({ otherChunks: [], runtimeModuleIds: [94553] });
      waitForScene(0);
    } catch (error) {
      console.error('No se pudo iniciar la escena 3D original de Abeto.', error);
    }
  }, { once: true });
})();
