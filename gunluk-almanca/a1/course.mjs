(() => {
  const entry = document.getElementById('a1-entry');
  const entryTitle = document.getElementById('a1-entry-title');
  const entryInfo = document.getElementById('a1-entry-info');
  const count = document.getElementById('a1-count');
  const start = document.getElementById('a1-start');
  const plan = document.getElementById('a1-plan');
  const chapters = Array.from(document.querySelectorAll('[data-chapter]'));
  const chapterById = new Map(chapters.map(chapter => [chapter.id, chapter]));
  const key = 'ap-gunluk-almanca:a1-metin-ve-gorsel-v1';
  let state = { last: '', results: {} };

  try {
    const saved = JSON.parse(localStorage.getItem(key));
    if (saved && typeof saved === 'object' && saved.results && typeof saved.results === 'object') state = saved;
  } catch {
    // The unit texts remain available during this visit.
  }

  function save() {
    try {
      localStorage.setItem(key, JSON.stringify(state));
    } catch {
      // Progress remains in memory for this visit.
    }
  }

  function resultFor(chapter) {
    const score = state.results[chapter.id];
    return Number.isInteger(score) && score >= 0 && score <= 4 ? score : null;
  }

  function show(moveFocus) {
    const active = chapterById.get(location.hash.slice(1));
    chapters.forEach(chapter => { chapter.hidden = chapter !== active; });
    entry.hidden = Boolean(active);

    if (active) {
      state.last = active.id;
      save();
      const score = resultFor(active);
      const scoreLabel = active.querySelector('[data-last-score]');
      scoreLabel.textContent = score === null ? '' : 'Son kontrol ' + score + ' / 4';
      if (moveFocus) {
        active.querySelector('h2').focus({ preventScroll: true });
        active.scrollIntoView({ block: 'start', behavior: 'instant' });
      }
    } else {
      const last = chapterById.get(state.last);
      const current = last || chapters[0];
      const next = last && resultFor(last) === 4 && (
        chapters.slice(chapters.indexOf(last) + 1).find(chapter => resultFor(chapter) !== 4) ||
        chapters.find(chapter => resultFor(chapter) !== 4)
      );
      const destination = next || current;
      entryTitle.textContent = destination.dataset.level + ' · ' + destination.querySelector('h2').textContent;
      if (!last) entryInfo.textContent = 'İlk derste selam ver, adını ve nereden geldiğini söyle.';
      else if (next) entryInfo.textContent = 'Son çalıştığın ünite ' + last.querySelector('h2').textContent + '. Kısa kontrolün 4 / 4.';
      else {
        const score = resultFor(last);
        entryInfo.textContent = score === null ? 'Son açtığın üniteden devam et.' : 'Bu ünitedeki son kontrolün ' + score + ' / 4.';
      }
      const completed = chapters.filter(chapter => resultFor(chapter) === 4).length;
      count.textContent = last ? 'Kısa kontrolü tamamlanan ünite ' + completed + ' / ' + chapters.length : '';
      if (completed === chapters.length) {
        entryTitle.textContent = 'A1 kısa kontrolleri tamamlandı';
        entryInfo.textContent = 'Tekrar etmek istediğin üniteyi ders planından açabilirsin.';
        start.href = '#a1-plan';
        start.textContent = 'Üniteleri gözden geçir';
        if (location.hash === '#a1-plan') plan.open = true;
      } else {
        start.href = '#' + destination.id;
        start.textContent = next ? 'Sıradaki üniteye geç' : last ? 'Kaldığın yerden devam et' : 'İlk derse başla';
      }
      if (moveFocus) {
        entryTitle.focus({ preventScroll: true });
        entry.scrollIntoView({ block: 'start', behavior: 'instant' });
      }
    }
  }

  for (const chapter of chapters) {
    const check = chapter.querySelector('[data-check]');
    const output = chapter.querySelector('[data-result]');
    const fields = Array.from(chapter.querySelectorAll('fieldset[data-answer]'));
    check.hidden = false;
    check.addEventListener('click', () => {
      const choices = fields.map(field => field.querySelector('input:checked'));
      if (choices.some(choice => !choice)) {
        output.textContent = 'Dört soruya da yanıt ver, sonra kontrol et.';
        return;
      }
      const score = choices.filter((choice, index) => choice.value === fields[index].dataset.answer).length;
      state.results[chapter.id] = score;
      state.last = chapter.id;
      save();
      output.textContent = score + ' / ' + fields.length + ' doğru. ' +
        (score === fields.length ? 'Kendi cümleni kurma görevine geçebilirsin.' : 'Cevap açıklamalarına bakıp yeniden deneyebilirsin.');
      chapter.querySelector('[data-last-score]').textContent = 'Son kontrol ' + score + ' / ' + fields.length;
    });
  }

  window.addEventListener('hashchange', () => show(true));
  show(Boolean(location.hash));
})();
