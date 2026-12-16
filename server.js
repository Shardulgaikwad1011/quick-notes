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

// GET /api/notes: every note, newest first.
app.get('/api/notes', (req, res) => {
  const list = notes.all().sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  res.json(list);
});

// POST /api/notes: add a note.
app.post('/api/notes', (req, res) => {
  const text = req.body?.text;
  if (typeof text !== 'string' || text.trim() === '') {
    return res.status(400).json({ error: 'Note cannot be empty.' });
  }
  if (text.trim().length > MAX_LENGTH) {
    return res.status(400).json({ error: `Note is too long (max ${MAX_LENGTH} characters).` });
  }
  const note = {
    id: crypto.randomUUID(),
    text: text.trim(),
    createdAt: new Date().toISOString(),
  };
  const list = notes.all();
  list.push(note);
  notes.save(list);
  res.status(201).json(note);
});

// DELETE /api/notes/:id: remove one note.
app.delete('/api/notes/:id', (req, res) => {
  const list = notes.all();
  const remaining = list.filter((n) => n.id !== req.params.id);
  if (remaining.length === list.length) {
    return res.status(404).json({ error: 'Note not found.' });
  }
  notes.save(remaining);
  res.status(204).end();
});

// Any other /api address gets a JSON 404.
app.use('/api', (req, res) => {
  res.status(404).json({ error: 'There is no API route at this address.' });
});

// Errors also come back as JSON.
app.use((err, req, res, next) => {
  const status = err.status || err.statusCode || 500;
  if (status >= 500) console.error(err);
  res.status(status).json({ error: status >= 500 ? 'Something went wrong on the server.' : err.message });
});

app.listen(PORT, () => {
  console.log(`Quick Notes is running at http://localhost:${PORT}`);
});