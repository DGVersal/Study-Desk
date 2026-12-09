const chapters = document.querySelector('#chapters');
const entry = document.querySelector('#entry');
const historyBox = document.querySelector('#history');
const statusBox = document.querySelector('#status');
const sessionKey = 'study-desk-financial-sessions-v1';
const prompts = {
  'Reading and reflection': 'What idea from this chapter connects to your experience?',
  'Coursework': 'Which concept did you practice, and where could you apply it?',
  'Weekly check-in': 'What went well, what needs attention, and what is your next priority?'
};

function element(tag, parent, text) {
  const node = document.createElement(tag);
  if (text !== undefined) node.textContent = text;
  parent.append(node);
  return node;
}

function inline(node, text) {
  for (const part of text.split(/(\*\*.*?\*\*)/)) {
    if (part.startsWith('**') && part.endsWith('**')) element('strong', node, part.slice(2, -2));
    else node.append(document.createTextNode(part));
  }
}

function renderPlan(text) {
  chapters.replaceChildren();
  let section = chapters, list, table;
  for (const line of text.split(/\r?\n/).map(s => s.trim())) {
    if (!line.startsWith('|')) table = null;
    if (!/^(- |\d+\. )/.test(line)) list = null;
    if (!line || line.startsWith('# ')) continue;
    if (line.startsWith('## ')) {
      section = element('details', chapters);
      element('summary', section, line.slice(3));
    } else if (line.startsWith('###')) {
      element(line.startsWith('####') ? 'h4' : 'h3', section, line.replace(/^#+ /, ''));
    } else if (line.startsWith('|')) {
      const cells = line.slice(1,-1).split('|').map(s => s.trim());
      if (cells.every(cell => /^:?-+:?$/.test(cell))) continue;
      const header = !table;
      if (header) table = element('table', element('div', section));
      table.parentElement.className = 'table-scroll';
      const row = element('tr', table);
      for (const cell of cells) inline(element(header ? 'th' : 'td', row), cell);
    } else if (/^(- |\d+\. )/.test(line)) {
      const tag = line.startsWith('- ') ? 'ul' : 'ol';
      if (list?.localName !== tag) list = element(tag, section);
      inline(element('li', list), line.replace(/^(- |\d+\. )/, ''));
    } else {
      inline(element('p', section), line);
    }
  }
}

async function loadPlan() {
  try {
    const response = await fetch('finance-plan.txt');
    if (!response.ok) throw Error();
    const text = await response.text();
    if (!text.trimStart().startsWith('# ')) throw Error();
    renderPlan(text);
  } catch {
    chapters.textContent = 'Select your plan to read it here.';
    document.querySelector('#load').hidden = false;
  }
}
document.querySelector('#load input').onchange = async event => {
  const file = event.target.files[0];
  if (file) renderPlan(await file.text());
};

function getSessions() {
  return JSON.parse(localStorage.getItem(sessionKey) || '[]');
}
function renderHistory() {
  historyBox.replaceChildren();
  try {
    const sessions = getSessions().sort((a,b) => b.date.localeCompare(a.date));
    if (!sessions.length) historyBox.textContent = 'Your first saved session will appear here.';
    for (const record of sessions) {
      const row = element('article', historyBox);
      element('small', row, record.date + ' · ' + record.session);
      element('p', row, record.reflection);
      if (record.action) element('p', row, 'Next action · ' + record.action);
    }
  } catch { historyBox.textContent = 'Unable to read sessions from this browser.'; }
}
function updatePrompt() {
  document.querySelector('#prompt').textContent = prompts[entry.elements.session.value];
}
entry.elements.date.value = new Intl.DateTimeFormat('en-CA', {
  timeZone:'America/Chicago',year:'numeric',month:'2-digit',day:'2-digit'
}).format(new Date());
entry.elements.session.onchange = updatePrompt;
document.querySelectorAll('[data-session]').forEach(link => {
  link.onclick = () => { entry.elements.session.value = link.dataset.session; updatePrompt(); };
});
entry.onsubmit = event => {
  event.preventDefault();
  const record = Object.fromEntries(new FormData(entry));
  record.reflection = record.reflection.trim();
  if (!record.reflection) { statusBox.textContent = 'Enter a reflection to save this session.'; return; }
  try {
    const sessions = getSessions();
    sessions.unshift(record);
    localStorage.setItem(sessionKey, JSON.stringify(sessions));
    entry.elements.reflection.value = entry.elements.action.value = '';
    renderHistory();
    statusBox.textContent = 'Session saved.';
  } catch { statusBox.textContent = 'Unable to save this session in this browser.'; }
};
window.addEventListener('storage', event => { if (event.key === sessionKey) renderHistory(); });
loadPlan();
renderHistory();

for (const panel of document.querySelectorAll('[data-book]')) {
  panel.addEventListener('toggle', () => {
    if (!panel.open) return;
    for (const other of document.querySelectorAll('[data-book][open]')) {
      if (other !== panel) other.open = false;
    }
    if (panel.querySelector('iframe')) return;
    const frame = document.createElement('iframe');
    frame.title = panel.querySelector('summary').textContent;
    frame.src = 'reader.html?book=' + encodeURIComponent(panel.dataset.book);
    panel.append(frame);
  });
}
