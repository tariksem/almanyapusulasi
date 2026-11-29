import { lessons, reviewAnswer } from './lessons.mjs';

const element = (id) => document.getElementById(id);
const lesson = lessons.find(({ id }) => id === element('icerik').dataset.lesson);
const audio = element('lesson-audio');
const audioSource = audio.src;
const audioStatus = element('audio-status');
const audioRetry = element('audio-retry');
const speed = element('audio-speed');
const speedControl = element('audio-speed-control');
const reply = element('reply');
const feedback = element('reply-feedback');
const draftKey = 'ap-gunluk-almanca:' + lesson.id;

const feedbackMessages = {
  empty: 'Bir Almanca yanıt yazıp tekrar dene.',
  ready: 'Kısa yanıtın bu alıştırmanın temel bilgisini karşılıyor.',
  partial: 'Yanıtında işe yarayan bir bilgi var. Şu ayrıntıyı da kontrol et.',
  compare: 'Şu ayrıntıyı konuşmayla tekrar karşılaştır.',
  unclear: 'Şu noktayı gözden geçir. İstersen örnek yanıtı açabilirsin.',
};

let audioRequest;
let audioObjectUrl;

function setAudioStatus(message = '', failed = false) {
  audioStatus.textContent = message;
  audioRetry.hidden = !failed;
}

function showAudioError() {
  setAudioStatus('Ses açılamadı. Yeniden deneyebilir veya MP3’ü indirebilirsin.', true);
}

async function prepareAudio(retry = false) {
  audioRequest?.abort();
  const request = new AbortController();
  audioRequest = request;

  audio.hidden = true;
  audio.removeAttribute('src');
  audio.load();
  if (audioObjectUrl) {
    URL.revokeObjectURL(audioObjectUrl);
    audioObjectUrl = undefined;
  }
  setAudioStatus('Ses hazırlanıyor…');

  try {
    const response = await fetch(audioSource, { signal: request.signal, cache: retry ? 'reload' : 'default' });
    if (!response.ok || response.status === 206) throw new Error('Complete recording unavailable');
    const recording = await response.blob();
    if (request.signal.aborted) return;
    if (!recording.size || !/^audio\/mpeg(?:;|$)/i.test(recording.type)) {
      throw new Error('Unexpected recording format');
    }
    audioObjectUrl = URL.createObjectURL(recording);
    audio.src = audioObjectUrl;
    audio.hidden = false;
    setAudioStatus();
    if (retry) await audio.play();
  } catch (error) {
    if (request.signal.aborted) return;
    if (error.name === 'NotAllowedError' && !audio.hidden) {
      setAudioStatus('Ses hazır. Oynat düğmesine bas.');
    } else {
      showAudioError();
    }
  }
}

function setPlaybackSpeed() {
  audio.playbackRate = Number(speed.value);
}

speedControl.hidden = false;
speed.addEventListener('change', setPlaybackSpeed);
audioRetry.addEventListener('click', () => prepareAudio(true));
audio.addEventListener('loadedmetadata', setPlaybackSpeed);
audio.addEventListener('playing', () => setAudioStatus());
audio.addEventListener('error', () => {
  if (!audio.hidden && audio.error) showAudioError();
});
prepareAudio();

if (matchMedia('(max-width: 700px)').matches) element('lesson-menu').open = false;
element('reply-check').hidden = false;
try {
  reply.value = localStorage.getItem(draftKey) || '';
} catch {
  // The input remains usable during this visit.
}

function clearFeedback() {
  delete feedback.dataset.status;
  element('feedback-summary').textContent = '';
  element('feedback-tips').replaceChildren();
}

reply.addEventListener('input', () => {
  clearFeedback();
  try {
    localStorage.setItem(draftKey, reply.value);
  } catch {
    // The input remains usable during this visit.
  }
});

element('reply-form').addEventListener('submit', (event) => {
  event.preventDefault();
  const result = reviewAnswer(lesson, reply.value);
  feedback.dataset.status = result.status;
  element('feedback-summary').textContent = feedbackMessages[result.status];
  element('feedback-tips').replaceChildren(...result.tips.map((tip) => {
    const item = document.createElement('li');
    item.textContent = tip;
    return item;
  }));
});
