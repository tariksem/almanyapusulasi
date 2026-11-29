import { lessons, reviewAnswer } from './lessons.mjs';
import { createLessonPlayer } from './lesson-audio.mjs';
import { rememberLesson } from './lesson-progress.mjs';

const element = (id) => document.getElementById(id);
const lesson = lessons.find(({ id }) => id === element('icerik').dataset.lesson);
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

element('audio-speed-control').hidden = false;
createLessonPlayer().load(element('lesson-audio').src);
rememberLesson(lesson.id);
window.addEventListener('pageshow', event => {
  if (event.persisted) rememberLesson(lesson.id);
});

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
