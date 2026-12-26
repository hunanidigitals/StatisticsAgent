const chapters = window.hunaniChapters;

const list = document.querySelector('#chapter-list');
const search = document.querySelector('#search');
const empty = document.querySelector('#empty-state');
const filterButton = document.querySelector('#part-filter-button');
const filterMenu = document.querySelector('#part-filter-menu');
const filterCurrent = document.querySelector('#part-filter-current');
const filterOptions = [...document.querySelectorAll('.part-filter-option')];
let activePart = 'all';
let query = '';

function escapeHtml(value) {
  return value.replace(/[&<>"']/g, char => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
}
function highlighted(value) {
  const safe = escapeHtml(value);
  if (!query) return safe;
  const escapedQuery = query.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  return safe.replace(new RegExp(`(${escapedQuery})`, 'ig'), '<mark>$1</mark>');
}
const progressStorageKey = 'hunani-statistics-completed-topics';
function completedTopicSet() {
  try { return new Set(JSON.parse(localStorage.getItem(progressStorageKey) || '[]')); }
  catch { return new Set(); }
}
function topicKey(part, chapter, topic) { return `${part}-${chapter}-${topic}`; }
function chapterProgress(chapter) {
  const completed = completedTopicSet();
  const count = chapter.topics.filter(topic => completed.has(topicKey(chapter.part, chapter.number, topic))).length;
  return Math.round(count / chapter.topics.length * 100);
}
function partProgress(part) {
  const completed = completedTopicSet();
  const topics = chapters.filter(chapter => chapter.part === part).flatMap(chapter => chapter.topics.map(topic => topicKey(part, chapter.number, topic)));
  return topics.length ? Math.round(topics.filter(key => completed.has(key)).length / topics.length * 100) : 0;
}
function updateOverallProgress() {
  const all = chapters.flatMap(chapter => chapter.topics.map(topic => topicKey(chapter.part, chapter.number, topic)));
  const completed = completedTopicSet();
  const percent = all.length ? Math.round(all.filter(key => completed.has(key)).length / all.length * 100) : 0;
  document.querySelector('#overall-progress-label').textContent = `${percent}% complete`;
  document.querySelector('#overall-progress-fill').style.width = `${percent}%`;
  document.querySelector('.progress-track').setAttribute('aria-valuenow', String(percent));
}
function topicHref(chapter, topic) {
  const sequence = chapters.flatMap(item => item.topics.map(title => ({chapter: item, title})));
  const index = sequence.findIndex(item => item.chapter.part === chapter.part && item.chapter.number === chapter.number && item.title === topic);
  const params = new URLSearchParams({part: String(chapter.part), chapter: String(chapter.number), topic, topicKey: topicKey(chapter.part, chapter.number, topic)});
  for (const [key, neighbor] of [['previous', sequence[index - 1]], ['next', sequence[index + 1]]]) {
    if (!neighbor) continue;
    params.set(`${key}Part`, String(neighbor.chapter.part));
    params.set(`${key}Chapter`, String(neighbor.chapter.number));
    params.set(`${key}Topic`, neighbor.title);
  }
  return `topic.html?${params.toString()}`;
}
function renderCard(chapter) {
  const exerciseHref = `exercises.html?part=${chapter.part}&chapter=${chapter.number}`;
  const solverLink = chapter.part === 2 && chapter.number === 1
    ? '<a class="exercise-link" href="chapter1-solver.html"><span class="exercise-link-icon" aria-hidden="true">∑</span><span><strong>Chapter calculator</strong><small>Regression and correlation solvers</small></span><span class="exercise-link-arrow" aria-hidden="true">→</span></a>'
    : '';
  return `<details class="chapter-card"><summary><span class="chapter-number">${String(chapter.number).padStart(2,'0')}</span><span class="chapter-meta"><span class="chapter-title">${highlighted(chapter.title)}</span><span class="chapter-progress-track"><span style="width:${chapterProgress(chapter)}%"></span></span><span class="chapter-progress-label">${chapterProgress(chapter)}% complete</span></span><span class="chevron" aria-hidden="true">⌄</span></summary><div class="topic-panel"><ul>${chapter.visibleTopics.map(topic => `<li><a class="topic-link" href="${topicHref(chapter, topic)}">${highlighted(topic)}<span aria-hidden="true">→</span></a></li>`).join('')}</ul>${solverLink}<a class="exercise-link" href="${exerciseHref}"><span class="exercise-link-icon" aria-hidden="true">✎</span><span><strong>Exercises from book</strong><small>Open this chapter’s book exercises</small></span><span class="exercise-link-arrow" aria-hidden="true">→</span></a></div></details>`;
}
function render() {
  const matches = chapters.map(chapter => {
    const titleMatch = chapter.title.toLowerCase().includes(query);
    const topics = titleMatch || !query ? chapter.topics : chapter.topics.filter(topic => topic.toLowerCase().includes(query));
    return {...chapter, visibleTopics: topics};
  }).filter(chapter => (activePart === 'all' || chapter.part === Number(activePart)) && chapter.visibleTopics.length);

  list.classList.toggle('all-view', activePart === 'all');
  if (activePart === 'all') {
    list.innerHTML = [1, 2].map(part => {
      const partChapters = matches.filter(chapter => chapter.part === part);
      const partName = part === 1 ? 'Part I' : 'Part II';
      const percent = partProgress(part);
      return `<section class="part-column" aria-label="${partName}"><div class="part-column-heading"><span class="part-pill">${partName}</span><div class="part-progress"><span class="part-progress-label">${percent}% complete</span><span class="part-progress-track" role="progressbar" aria-label="${partName} completion" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${percent}"><span style="width:${percent}%"></span></span></div></div><div class="part-chapters">${partChapters.map(renderCard).join('')}</div></section>`;
    }).join('');
  } else {
    list.innerHTML = matches.map(renderCard).join('');
  }
  empty.hidden = matches.length !== 0;
  updateOverallProgress();
}
search.addEventListener('input', () => { query = search.value.trim().toLowerCase(); render(); });
function closeFilter() {
  filterMenu.hidden = true;
  filterButton.setAttribute('aria-expanded', 'false');
}
filterButton.addEventListener('click', () => {
  const opening = filterMenu.hidden;
  filterMenu.hidden = !opening;
  filterButton.setAttribute('aria-expanded', String(opening));
  if (opening) filterOptions.find(option => option.dataset.filter === activePart)?.focus();
});
filterOptions.forEach(option => option.addEventListener('click', () => {
  activePart = option.dataset.filter;
  filterCurrent.textContent = option.textContent.replace('✓', '').trim();
  filterOptions.forEach(item => {
    const selected = item === option;
    item.classList.toggle('selected', selected);
    item.setAttribute('aria-selected', String(selected));
  });
  closeFilter();
  filterButton.focus();
  render();
}));
filterMenu.addEventListener('keydown', event => {
  const index = filterOptions.indexOf(document.activeElement);
  if (event.key === 'Escape') { closeFilter(); filterButton.focus(); }
  if (event.key === 'ArrowDown') { event.preventDefault(); filterOptions[(index + 1) % filterOptions.length].focus(); }
  if (event.key === 'ArrowUp') { event.preventDefault(); filterOptions[(index - 1 + filterOptions.length) % filterOptions.length].focus(); }
});
document.addEventListener('click', event => {
  if (!event.target.closest('.part-filter')) closeFilter();
});
document.addEventListener('keydown', event => {
  if (event.key === '/' && document.activeElement !== search && !['INPUT','TEXTAREA'].includes(document.activeElement.tagName)) { event.preventDefault(); search.focus(); }
  if (event.key === 'Escape' && document.activeElement === search) { search.value = ''; query = ''; render(); search.blur(); }
});
render();
window.addEventListener('pageshow', () => render());
