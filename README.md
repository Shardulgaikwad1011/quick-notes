# Quick Notes

**Live app:** https://quick-notes-n2fy.onrender.com

A small full-stack notes app: an Express API that keeps notes in a JSON file, and a page that lists, adds, edits, searches and deletes them with fetch(), without reloading.

**Built for:** Workora Full Stack Development, Task 1 (Quick Note Application)

![Screenshot of the app](screenshot.png)

## What it does

- Add a note of up to 500 characters; it appears at the top straight away
- Edit a note in place, or delete it
- Search notes as you type
- Light and dark theme (follows your device, with a button to switch)
- Clear error messages from the server, shown on the page, including when the server cannot be reached
- Works on phones and laptops

## Project structure

- `server.js` and `store.js`: the Express server and the JSON file store
- `public/`: the page (`index.html`, `style.css`, `app.js`)
- `check-api.mjs`: a script that tests the API

## Start it on your computer

1. Install Node.js 22 or newer.
2. In this folder, run `npm install`.
3. Run `npm run dev` and open http://localhost:3000.
4. Run `npm run check` in a second terminal to test the API.

## API

The same routes answer at `/api/notes` (used by the page) and at `/notes`.

| Method | Address | What it does |
|---|---|---|
| GET | /api/notes | Every note, newest first |
| POST | /api/notes | Adds a note. Send `{ "text": "..." }`. Answers 201, or 400 with an error |
| PUT | /api/notes/:id | Changes the text of a note. Answers 200, 400 or 404 |
| DELETE | /api/notes/:id | Deletes a note. Answers 204, or 404 |

Every error comes back as JSON: `{ "error": "what went wrong" }`.

## How I checked it

- Ran `npm run check` against my local server and the live Render URL; all 11 checks passed both times.
- Tested by hand: added, edited and deleted notes, tried an empty note, saved `<b>hi</b>` (shows as plain text), searched notes, switched themes, and checked the layout at phone width in DevTools.

## What this project taught me

I learned how an Express server and a web page talk through a REST API using fetch(), and how to validate input on the server. The hardest part was getting the terminal to run in the correct folder. Notes are saved in a JSON file, which free hosting can reset after a restart, so next I would move them to a real database.