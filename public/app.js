const MAX = 500;
const form = document.querySelector('#note-form');
const input = document.querySelector('#note-text');
const saveButton = document.querySelector('#save');
const list = document.querySelector('#notes');
const empty = document.querySelector('#empty');
const noMatch = document.querySelector('#no-match');
const count = document.querySelector('#count');
const chars = document.querySelector('#chars');
const formError = document.querySelector('#form-error');
const loadError = document.querySelector('#load-error');
const search = document.querySelector('#search');
const themeButton = document.querySelector('#theme');

const NO_SERVER = 'Could not reach the server. Check your connection and try again.';

let allNotes = [];
let query = '';
let editingId = null;
let editDraft = '';

async function loadNotes() {
  try {
    const res = await fetch('/api/notes');
    if (!res.ok) throw new Error(`The server answered ${res.status}`);
    allNotes = await res.json();
    loadError.hidden = true;
    render();
  } catch (err) {
    loadError.textContent = NO_SERVER;
    loadError.hidden = false;
    count.textContent = 'Notes unavailable';
  }
}

function render() {
  const q = query.trim().toLowerCase();
  const shown = q ? allNotes.filter((n) => n.text.toLowerCase().includes(q)) : allNotes;
  list.replaceChildren(...shown.map(noteItem));

  empty.hidden = allNotes.length > 0;
  noMatch.hidden = allNotes.length === 0 || shown.length > 0;

  const total = allNotes.length === 1 ? '1 note' : `${allNotes.length} notes`;
  count.textContent = q ? `${shown.length} of ${total}` : total;
}

function makeButton(label, action, extraClass) {
  const button = document.createElement('button');
  button.type = 'button';
  button.textContent = label;
  button.dataset.action = action;
  if (extraClass) button.className = extraClass;
  return button;
}

function noteItem(note) {
  const item = document.createElement('li');
  item.className = 'note';
  item.dataset.id = note.id;
  if (note.id === editingId) {
    const box = document.createElement('textarea');
    box.className = 'edit-box';
    box.maxLength = MAX;
    box.value = editDraft;
    box.setAttribute('aria-label', 'Edit note');

    const error = document.createElement('p');
    error.className = 'error edit-error';
    error.setAttribute('role', 'alert');
    error.hidden = true;

    const actions = document.createElement('div');
    actions.className = 'note-actions';
    actions.append(makeButton('Cancel', 'cancel'), makeButton('Save changes', 'save', 'primary'));

    item.append(box, error, actions);
    return item;
  }

  const text = document.createElement('p');
  text.textContent = note.text;

  const meta = document.createElement('div');
  meta.className = 'note-meta';

  const when = document.createElement('span');
  const time = document.createElement('time');
  time.dateTime = note.createdAt;
  time.textContent = new Date(note.createdAt).toLocaleString([], { dateStyle: 'medium', timeStyle: 'short' });
  when.append(time);
  if (note.updatedAt) when.append(' (edited)');

  const actions = document.createElement('div');
  actions.className = 'note-actions';
  const edit = makeButton('Edit', 'edit');
  edit.setAttribute('aria-label', 'Edit this note');
  const del = makeButton('Delete', 'delete', 'delete');
  del.setAttribute('aria-label', 'Delete this note');
  actions.append(edit, del);

  meta.append(when, actions);
  item.append(text, meta);
  return item;
}

function focusEditor() {
  const box = list.querySelector('.edit-box');
  if (!box) return;
  box.focus();
  box.setSelectionRange(box.value.length, box.value.length);
}

function showError(message) {
  formError.textContent = message;
  formError.hidden = !message;
}

input.addEventListener('input', () => {
  chars.textContent = `${input.value.length} / ${MAX}`;
});

input.addEventListener('keydown', (event) => {
  if (event.key === 'Enter' && (event.ctrlKey || event.metaKey)) form.requestSubmit();
});

form.addEventListener('submit', async (event) => {
  event.preventDefault();
  saveButton.disabled = true;
  try {
    const res = await fetch('/api/notes', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ text: input.value }),
    });
    if (!res.ok) {
      const data = await res.json().catch(() => ({}));
      showError(data.error || 'Could not save the note.');
    } else {
      input.value = '';
      chars.textContent = `0 / ${MAX}`;
      query = '';
      search.value = '';
      showError('');
      await loadNotes();
    }
  } catch (err) {
    showError(NO_SERVER);
  } finally {
    saveButton.disabled = false;
  }
});

async function saveEdit(item, id, saveBtn) {
  const error = item.querySelector('.edit-error');
  error.hidden = true;
  saveBtn.disabled = true;
  try {
    const res = await fetch(`/api/notes/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ text: editDraft }),
    });
    if (res.status === 404) {
      editingId = null;
      await loadNotes();
      return;
    }
    if (!res.ok) {
      const data = await res.json().catch(() => ({}));
      error.textContent = data.error || 'Could not save your changes.';
      error.hidden = false;
      return;
    }
    editingId = null;
    await loadNotes();
  } catch (err) {
    error.textContent = NO_SERVER;
    error.hidden = false;
  } finally {
    saveBtn.disabled = false;
  }
}

async function deleteNote(id) {
  try {
    const res = await fetch(`/api/notes/${id}`, { method: 'DELETE' });
    if (res.ok || res.status === 404) {
      if (editingId === id) editingId = null;
      showError('');
      loadNotes();
    } else {
      showError('Could not delete the note. Please try again.');
    }
  } catch (err) {
    showError(NO_SERVER);
  }
}

list.addEventListener('click', (event) => {
  const button = event.target.closest('button[data-action]');
  if (!button) return;
  const item = button.closest('.note');
  const id = item.dataset.id;

  if (button.dataset.action === 'edit') {
    const note = allNotes.find((n) => n.id === id);
    if (!note) return;
    editingId = id;
    editDraft = note.text;
    render();
    focusEditor();
  } else if (button.dataset.action === 'cancel') {
    editingId = null;
    render();
  } else if (button.dataset.action === 'save') {
    saveEdit(item, id, button);
  } else if (button.dataset.action === 'delete') {
    deleteNote(id);
  }
});

list.addEventListener('input', (event) => {
  if (event.target.matches('.edit-box')) editDraft = event.target.value;
});

list.addEventListener('keydown', (event) => {
  if (!event.target.matches('.edit-box')) return;
  if (event.key === 'Escape') {
    editingId = null;
    render();
  } else if (event.key === 'Enter' && (event.ctrlKey || event.metaKey)) {
    const item = event.target.closest('.note');
    saveEdit(item, item.dataset.id, item.querySelector('[data-action="save"]'));
  }
});

search.addEventListener('input', () => {
  query = search.value;
  render();
});

function currentTheme() {
  return document.documentElement.dataset.theme
    || (window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
}

function paintThemeButton() {
  const dark = currentTheme() === 'dark';
  themeButton.textContent = dark ? 'Light mode' : 'Dark mode';
  themeButton.setAttribute('aria-label', dark ? 'Switch to light mode' : 'Switch to dark mode');
}

try {
  const saved = localStorage.getItem('theme');
  if (saved === 'dark' || saved === 'light') document.documentElement.dataset.theme = saved;
} catch (err) {}

themeButton.addEventListener('click', () => {
  const next = currentTheme() === 'dark' ? 'light' : 'dark';
  document.documentElement.dataset.theme = next;
  try { localStorage.setItem('theme', next); } catch (err) {}
  paintThemeButton();
});

paintThemeButton();
loadNotes();