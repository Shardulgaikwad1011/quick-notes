const path = require('node:path');
const crypto = require('node:crypto');
const express = require('express');
const { createStore } = require('./store');

const app = express();
const PORT = process.env.PORT || 3000;
const MAX_LENGTH = 500;
const notes = createStore(path.join(__dirname, 'data', 'notes.json'), []);

app.use(express.json({ limit: '10kb' }));
app.use(express.static(path.join(__dirname, 'public')));

function checkText(body) {
  const text = body?.text;
  if (typeof text !== 'string' || text.trim() === '') {
    return { error: 'Note cannot be empty.' };
  }
  if (text.trim().length > MAX_LENGTH) {
    return { error: `Note is too long (max ${MAX_LENGTH} characters).` };
  }
  return { text: text.trim() };
}

const router = express.Router();

router.get('/', (req, res) => {
  const list = notes.all().sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  res.json(list);
});

router.post('/', (req, res) => {
  const checked = checkText(req.body);
  if (checked.error) return res.status(400).json({ error: checked.error });

  const note = {
    id: crypto.randomUUID(),
    text: checked.text,
    createdAt: new Date().toISOString(),
  };
  const list = notes.all();
  list.push(note);
  notes.save(list);
  res.status(201).json(note);
});

router.put('/:id', (req, res) => {
  const checked = checkText(req.body);
  if (checked.error) return res.status(400).json({ error: checked.error });

  const list = notes.all();
  const note = list.find((n) => n.id === req.params.id);
  if (!note) return res.status(404).json({ error: 'Note not found.' });

  note.text = checked.text;
  note.updatedAt = new Date().toISOString();
  notes.save(list);
  res.json(note);
});

router.delete('/:id', (req, res) => {
  const list = notes.all();
  const remaining = list.filter((n) => n.id !== req.params.id);
  if (remaining.length === list.length) {
    return res.status(404).json({ error: 'Note not found.' });
  }
  notes.save(remaining);
  res.status(204).end();
});

app.use(['/api/notes', '/notes'], router);

app.use(['/api', '/notes'], (req, res) => {
  res.status(404).json({ error: 'There is no API route at this address.' });
});

app.use((err, req, res, next) => {
  const status = err.status || err.statusCode || 500;
  if (status >= 500) console.error(err);
  res.status(status).json({ error: status >= 500 ? 'Something went wrong on the server.' : err.message });
});

app.listen(PORT, () => {
  console.log(`Quick Notes is running at http://localhost:${PORT}`);
});