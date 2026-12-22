(() => {
  let installed = false;

  function showMessage(message) {
    const slot = document.querySelector('.toast-slot');
    if (!slot) {
      window.alert(message);
      return;
    }

    slot.replaceChildren();
    const toast = document.createElement('div');
    toast.className = 'toast';
    toast.setAttribute('role', 'status');
    toast.textContent = message;
    slot.appendChild(toast);
    window.setTimeout(() => toast.remove(), 3500);
  }

  async function sharePage() {
    if (window.location.protocol === 'file:') {
      showMessage('Para compartirla con otras personas, primero hay que publicar la página en internet.');
      return;
    }

    const shareData = {
      title: document.title,
      text: 'Mira El árbol de Aguilar',
      url: window.location.href
    };

    try {
      if (typeof navigator.share === 'function') {
        await navigator.share(shareData);
        return;
      }

      if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
        await navigator.clipboard.writeText(shareData.url);
        showMessage('Enlace copiado.');
        return;
      }

      window.prompt('Copia este enlace para compartirlo:', shareData.url);
    } catch (error) {
      if (error && error.name === 'AbortError') return;
      console.error('No se pudo compartir el enlace.', error);
      showMessage('No se pudo compartir el enlace. Inténtalo de nuevo.');
    }
  }

  function installButton() {
    if (installed) return;
    const actions = document.querySelector('.topbar__end');
    if (!actions) return;

    installed = true;
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'icon-btn';
    button.setAttribute('aria-label', 'Compartir');
    button.title = 'Compartir';
    button.innerHTML = '<svg aria-hidden="true" focusable="false" xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="18" cy="5" r="3"></circle><circle cx="6" cy="12" r="3"></circle><circle cx="18" cy="19" r="3"></circle><path d="m8.6 10.5 6.8-4m-6.8 9 6.8 4"></path></svg>';
    button.addEventListener('click', sharePage);

    const soundButton = actions.querySelector('.icon-btn[aria-pressed]');
    if (soundButton) actions.insertBefore(button, soundButton);
    else actions.appendChild(button);
  }

  function waitForApp(attempt) {
    if (window.__aguilarSceneReady) {
      installButton();
      return;
    }

    if (attempt >= 120) {
      console.error('No se pudo preparar el botón para compartir.');
      return;
    }

    window.setTimeout(() => waitForApp(attempt + 1), 100);
  }

  window.addEventListener('load', () => waitForApp(0), { once: true });
})();
