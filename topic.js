const params = new URLSearchParams(window.location.search);
const part = params.get('part');
const chapter = params.get('chapter');
const topic = params.get('topic') || 'Choose a topic from the syllabus';
const partLabel = part === '2' ? 'Part II' : 'Part I';
const chapters = window.hunaniChapters;
const chapterData = chapters.find(item => item.part === Number(part) && item.number === Number(chapter));
if (chapterData && chapterData.part === 2 && chapterData.number === 1) {
  const solverLink = document.createElement('a');
  solverLink.href = 'chapter1-solver.html';
  solverLink.className = 'return-link';
  solverLink.textContent = 'Open chapter calculator →';
  document.querySelector('.topic-hero').append(solverLink);
}
const chapterLabel = chapterData ? chapterData.title : (chapter ? `Chapter ${chapter}` : 'Syllabus');
const chapterMetaLabel = chapterData ? `Chapter ${chapterData.number} · ${chapterData.title}` : chapterLabel;
document.querySelector('#topic-title').textContent = topic;
document.querySelector('#topic-meta').textContent = `${partLabel.toUpperCase()} · ${chapterMetaLabel.toUpperCase()}`;
document.querySelector('#breadcrumb-chapter').textContent = chapterLabel;
document.querySelector('#breadcrumb-topic').textContent = topic;
document.title = `${topic} | Hunani Statistics`;
const partChapters = chapters.filter(item => item.part === Number(part));
const orderedTopics = partChapters.flatMap(chapter => chapter.topics.map(title => ({chapter, title})));
const currentIndex = orderedTopics.findIndex(item => item.chapter.part === Number(part) && item.chapter.number === Number(chapter) && item.title === topic);
const currentChapterIndex = partChapters.findIndex(item => item.number === Number(chapter));
function configureLink(id, direction, target, unavailableText, includeChapter) {
  const link = document.querySelector(`#${id}`);
  if (!target) {
    link.classList.add('unavailable');
    link.setAttribute('aria-disabled', 'true');
    link.removeAttribute('href');
    link.querySelector('.nav-title').textContent = unavailableText;
    return;
  }
  const targetParams = new URLSearchParams({part:String(target.chapter.part),chapter:String(target.chapter.number),topic:target.title,topicKey:`${target.chapter.part}-${target.chapter.number}-${target.title}`});
  link.href = `topic.html?${targetParams.toString()}`;
  link.querySelector('.nav-title').textContent = includeChapter ? target.chapter.title : target.title;
}
configureLink('previous-topic', 'previous', orderedTopics[currentIndex - 1], 'Start of syllabus', false);
configureLink('next-topic', 'next', orderedTopics[currentIndex + 1], 'End of syllabus', false);
const previousChapter = partChapters[currentChapterIndex - 1];
const nextChapter = partChapters[currentChapterIndex + 1];
configureLink('previous-chapter', 'previous', previousChapter ? {chapter:previousChapter,title:previousChapter.topics[previousChapter.topics.length - 1]} : null, 'First chapter', true);
configureLink('next-chapter', 'next', nextChapter ? {chapter:nextChapter,title:nextChapter.topics[0]} : null, 'Last chapter', true);
const progressStorageKey = 'hunani-statistics-completed-topics';
const currentTopicKey = params.get('topicKey') || `${part || 1}-${chapter || 1}-${topic}`;
const completionButton = document.querySelector('#complete-topic');
const completionTitle = document.querySelector('#completion-title');
function readCompletedTopics() {
  try { return new Set(JSON.parse(localStorage.getItem(progressStorageKey) || '[]')); }
  catch { return new Set(); }
}
function refreshCompletionState() {
  const completed = readCompletedTopics().has(currentTopicKey);
  completionButton.setAttribute('aria-pressed', String(completed));
  completionButton.classList.toggle('completed', completed);
  completionButton.textContent = completed ? 'Completed ✓' : 'Mark topic complete';
  completionTitle.textContent = completed ? 'Topic completed' : 'Not completed yet';
}
completionButton.addEventListener('click', () => {
  const completed = readCompletedTopics();
  if (completed.has(currentTopicKey)) completed.delete(currentTopicKey);
  else completed.add(currentTopicKey);
  try { localStorage.setItem(progressStorageKey, JSON.stringify([...completed])); }
  catch { completionTitle.textContent = 'Progress could not be saved in this browser'; }
  refreshCompletionState();
});
refreshCompletionState();