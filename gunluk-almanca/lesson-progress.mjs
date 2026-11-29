const progressKey = 'ap-gunluk-almanca:last-lesson';

export function rememberLesson(id) {
  try {
    localStorage.setItem(progressKey, id);
  } catch {
    // The course stays usable when browser storage is unavailable.
  }
}

export function lastLesson() {
  try {
    return localStorage.getItem(progressKey);
  } catch {
    return null;
  }
}
