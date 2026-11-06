const params = new URLSearchParams(location.search);
const part = Number(params.get('part'));
const chapterNumber = Number(params.get('chapter'));
const chapter = window.hunaniChapters?.find(item => item.part === part && item.number === chapterNumber);
const questions = window.hunaniExerciseQuestions?.[part]?.[chapterNumber] || [];
const meta = document.querySelector('#exercise-meta');
const title = document.querySelector('#exercise-title');
const description = document.querySelector('#exercise-description');
const empty = document.querySelector('#exercise-empty');
const questionList = document.querySelector('#exercise-question-list');
if (chapter) {
  document.title = `Book exercises — ${chapter.title} | Hunani Statistics`;
  meta.textContent = `PART ${part === 1 ? 'I' : 'II'} · CHAPTER ${chapterNumber}`;
  title.textContent = `Exercises: ${chapter.title}`;
}
function addTable(card, tableData) {
  if (tableData.caption) {
    const caption = document.createElement('p');
    caption.className = 'exercise-table-caption';
    caption.textContent = tableData.caption;
    card.append(caption);
  }
  const table = document.createElement('table');
  table.className = 'exercise-question-table';
  if (tableData.columns?.length) {
    const head = document.createElement('thead');
    const row = document.createElement('tr');
    for (const value of tableData.columns) {
      const cell = document.createElement('th');
      cell.textContent = value;
      row.append(cell);
    }
    head.append(row);
    table.append(head);
  }
  const body = document.createElement('tbody');
  for (const values of tableData.rows || []) {
    const row = document.createElement('tr');
    const cells = Array.isArray(values) ? values : values.trim().split(/\s+/);
    for (const value of cells) {
      const cell = document.createElement('td');
      cell.textContent = value;
      row.append(cell);
    }
    body.append(row);
  }
  table.append(body);
  card.append(table);
}
if (questions.length) {
  description.textContent = `${questions.length} questions transcribed from the book. Each question is shown separately.`;
  questionList.hidden = false;
  for (const question of questions) {
    const card = document.createElement('article');
    card.className = 'exercise-question';
    const heading = document.createElement('div');
    heading.className = 'exercise-question-heading';
    const number = document.createElement('h2');
    number.textContent = `Question ${question.number}`;
    heading.append(number);
    if (question.source) {
      const source = document.createElement('span');
      source.className = 'exercise-source';
      source.textContent = question.source;
      heading.append(source);
    }
    card.append(heading);
    if (question.text) {
      const text = document.createElement('p');
      text.className = 'exercise-question-text';
      text.textContent = question.text;
      card.append(text);
    }
    for (const dataTable of question.dataTables || []) addTable(card, dataTable);
    for (const table of question.tables || (question.table ? [question.table] : [])) addTable(card, table);
    questionList.append(card);
  }
} else {
  description.textContent = 'This chapter’s book exercise section will be shown here when its source pages are added.';
  empty.hidden = false;
}
