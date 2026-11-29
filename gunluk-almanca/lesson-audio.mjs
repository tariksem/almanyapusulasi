export function createLessonPlayer() {
  const audio = document.getElementById('lesson-audio');
  const status = document.getElementById('audio-status');
  const retryButton = document.getElementById('audio-retry');
  const speed = document.getElementById('audio-speed');
  const download = audio.closest('.listen-panel').querySelector('a[download]');
  let request;
  let objectUrl;
  let source;

  function setStatus(message = '', failed = false) {
    status.textContent = message;
    retryButton.hidden = !failed;
  }

  function showError() {
    setStatus('Ses açılamadı. Yeniden deneyebilir veya MP3’ü indirebilirsin.', true);
  }

  function clear() {
    request?.abort();
    audio.hidden = true;
    if (audio.hasAttribute('src')) {
      audio.removeAttribute('src');
      audio.load();
    }
    if (objectUrl) {
      URL.revokeObjectURL(objectUrl);
      objectUrl = undefined;
    }
    source = undefined;
    setStatus();
  }

  async function load(path, retry = false) {
    clear();
    const controller = new AbortController();
    request = controller;
    source = new URL(path, location.href);
    source.searchParams.set('v', 'audio3');
    download.href = source.href;
    setStatus('Ses hazırlanıyor…');

    try {
      const response = await fetch(source, { signal: controller.signal, cache: retry ? 'reload' : 'default' });
      if (!response.ok || response.status === 206) throw new Error('Complete recording unavailable');
      const recording = await response.blob();
      if (controller.signal.aborted) return;
      if (!recording.size || !/^audio\/mpeg(?:;|$)/i.test(recording.type)) {
        throw new Error('Unexpected recording format');
      }
      objectUrl = URL.createObjectURL(recording);
      audio.src = objectUrl;
      audio.hidden = false;
      setStatus();
      if (retry) await audio.play();
    } catch (error) {
      if (controller.signal.aborted) return;
      if (error.name === 'NotAllowedError' && !audio.hidden) {
        setStatus('Ses hazır. Oynat düğmesine bas.');
      } else {
        showError();
      }
    }
  }

  function setSpeed() {
    audio.playbackRate = Number(speed.value);
  }

  speed.addEventListener('change', setSpeed);
  audio.addEventListener('loadedmetadata', setSpeed);
  audio.addEventListener('playing', () => setStatus());
  audio.addEventListener('error', () => {
    if (!audio.hidden && audio.error) showError();
  });
  retryButton.addEventListener('click', () => {
    if (source) load(source, true);
  });

  return { load, clear };
}
