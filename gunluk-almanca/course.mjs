import { lessons, reviewAnswer } from './lessons.mjs';
import { createLessonPlayer } from './lesson-audio.mjs';
import { lastLesson, rememberLesson } from './lesson-progress.mjs';

const element = (id) => document.getElementById(id);
const audioRetry = element('audio-retry');
const player = createLessonPlayer();
const form = element('reply-form');
const reply = element('reply');
const menu = element('lesson-menu');
const menuSummary = menu.querySelector('summary');
const lessonLinks = new Map([...menu.querySelectorAll('li[id] a')].map(link => [link.parentElement.id, link]));
const directory = element('course-directory');
const content = element('lesson-content');
const loadStatus = element('course-load');
const loadError = element('course-error');
const resume = element('resume-lesson');
const lessonTitle = element('lesson-title');
const next = element('next-lesson');
const feedback = element('reply-feedback');
const mobile = matchMedia('(max-width: 700px)');
const drafts = new Map();
const lessonById = new Map(lessons.map((lesson) => [lesson.id, lesson]));
const feedbackMessages = {
  empty: 'Bir Almanca yanıt yazıp tekrar dene.',
  ready: 'Kısa yanıtın bu alıştırmanın temel bilgisini karşılıyor.',
  partial: 'Yanıtında işe yarayan bir bilgi var. Şu ayrıntıyı da kontrol et.',
  compare: 'Şu ayrıntıyı konuşmayla tekrar karşılaştır.',
  unclear: 'Şu noktayı gözden geçir. İstersen örnek yanıtı açabilirsin.',
};

let activeLesson;
let recordingsRequest;
let selection = 0;

function savedDraft(id) {
  if (drafts.has(id)) return drafts.get(id);
  try {
    return localStorage.getItem('ap-gunluk-almanca:' + id) || '';
  } catch {
    return '';
  }
}

function clearFeedback() {
  delete feedback.dataset.status;
  element('feedback-summary').textContent = '';
  element('feedback-tips').replaceChildren();
}

function showLesson(lesson, recording, focusTitle) {
  if (activeLesson !== lesson) {
    activeLesson = lesson;
    element('lesson-meta').textContent = lesson.sourceId.slice(0, 2) + ' · ' + Math.round(recording.seconds) + ' sn';
    lessonTitle.textContent = lesson.title;
    element('lesson-task').textContent = lesson.task;
    element('lesson-transcript').textContent = recording.transcript;
    element('example-answer').textContent = lesson.example;
    element('example-evidence').textContent = lesson.evidence;
    element('example-panel').open = false;
    element('transcript-panel').open = false;
    reply.value = savedDraft(lesson.id);
    clearFeedback();

    player.load(recording.audio);
    for (const [id, link] of lessonLinks) {
      if (id === lesson.id) link.setAttribute('aria-current', 'location');
      else link.removeAttribute('aria-current');
    }

    const nextLesson = lessons[lessons.indexOf(lesson) + 1];
    next.hidden = !nextLesson;
    if (nextLesson) next.href = lessonLinks.get(nextLesson.id).href;
  } else if (!audioRetry.hidden && focusTitle) {
    player.load(recording.audio);
  }

  rememberLesson(lesson.id);
  content.hidden = false;
  if (mobile.matches) menu.open = false;
  if (focusTitle) lessonTitle.focus();
}

function updateResume() {
  const link = lessonLinks.get(lastLesson());
  resume.hidden = !link;
  if (link) {
    resume.href = link.href;
    resume.textContent = 'Kaldığın yerden devam et · ' + link.textContent;
  }
}

function showDirectory() {
  if (activeLesson) {
    lessonLinks.get(activeLesson.id).removeAttribute('aria-current');
    player.clear();
    activeLesson = undefined;
  }
  content.hidden = true;
  loadStatus.hidden = true;
  loadError.hidden = true;
  directory.hidden = false;
  menu.open = !mobile.matches || Boolean(location.hash);
  updateResume();
}

async function loadRecordings() {
  const response = await fetch(new URL('listening.json', import.meta.url));
  if (!response.ok) throw new Error('Listening data unavailable');
  const recordings = await response.json();
  if (lessons.some(({ id }) => !recordings[id]?.audio || !recordings[id]?.transcript)) {
    throw new Error('Listening data incomplete');
  }
  return recordings;
}

async function openFromAddress(focusTitle = false) {
  const currentSelection = ++selection;
  const id = location.hash.slice(1);
  const lesson = lessonById.get(id);
  if (!lesson) {
    showDirectory();
    return;
  }
  const link = lessonLinks.get(id);
  if (!link.hash) {
    location.replace(link.href);
    return;
  }

  directory.hidden = true;
  loadError.hidden = true;
  loadStatus.hidden = Boolean(activeLesson);
  try {
    recordingsRequest ??= loadRecordings().catch(error => {
      recordingsRequest = undefined;
      throw error;
    });
    const recordings = await recordingsRequest;
    if (currentSelection !== selection) return;
    showLesson(lesson, recordings[id], focusTitle);
  } catch (error) {
    if (currentSelection !== selection) return;
    showDirectory();
    loadError.textContent = 'Ders yüklenemedi. Tekrar seçerek yeniden dene.';
    loadError.hidden = false;
    console.error(error);
  } finally {
    if (currentSelection === selection) loadStatus.hidden = true;
  }
}

for (const link of lessonLinks.values()) {
  link.addEventListener('click', event => {
    if (link.hash && link.hash === location.hash && !event.ctrlKey && !event.metaKey && !event.shiftKey && !event.altKey) {
      event.preventDefault();
      openFromAddress(true);
    }
  });
}
window.addEventListener('hashchange', () => openFromAddress(true));
window.addEventListener('pageshow', event => {
  if (!event.persisted) return;
  if (activeLesson) rememberLesson(activeLesson.id);
  else updateResume();
});
element('choose-lesson').addEventListener('click', () => {
  menu.open = true;
  menuSummary.focus();
});

reply.addEventListener('input', () => {
  if (!activeLesson) return;
  clearFeedback();
  drafts.set(activeLesson.id, reply.value);
  try {
    localStorage.setItem('ap-gunluk-almanca:' + activeLesson.id, reply.value);
  } catch {
    // The draft remains available during this visit.
  }
});

form.addEventListener('submit', (event) => {
  event.preventDefault();
  if (!activeLesson) return;
  const result = reviewAnswer(activeLesson, reply.value);
  feedback.dataset.status = result.status;
  element('feedback-summary').textContent = feedbackMessages[result.status];
  const tips = result.tips.map((tip) => {
    const item = document.createElement('li');
    item.textContent = tip;
    return item;
  });
  element('feedback-tips').replaceChildren(...tips);
});

openFromAddress();
