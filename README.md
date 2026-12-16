# Quick Notes

**Live app:** https://quick-notes-n2fy.onrender.com

A small notes app: an Express API that keeps notes in a JSON file, and a page that lists, adds and deletes them with fetch(), without reloading.

**Built for:** Workora Full Stack Development, Task 1 (Quick Note Application)

![Screenshot of the app](screenshot.png)

## What it does

- Add a note of up to 500 characters; it appears at the top straight away
- Delete a note
- Clear error messages from the server, shown on the page
- Works on phones and laptops

## Start it on your computer

1. Install Node.js 22 or newer.
2. In this folder, run `npm install`.
3. Run `npm run dev` and open http://localhost:3000.

## API

| Method | Address | What it does |
|---|---|---|
| GET | /api/notes | Every note, newest first |
| POST | /api/notes | Adds a note. Send `{ "text": "..." }`. Answers 201, or 400 with an error |
| DELETE | /api/notes/:id | Deletes a note. Answers 204, or 404 |

Every error comes back as JSON: `{ "error": "what went wrong" }`.

## How I checked it

- Ran `npm run check` against my local server and the live Render URL; all 11 checks passed both times.
- Tested by hand: added and deleted notes, tried an empty note, saved `<b>hi</b>` (shows as plain text), and checked the layout at phone width in DevTools.

## What this project taught me

I learned how an Express server and a web page talk through a REST API using fetch(), and how to validate input on the server. The hardest part was getting the terminal to run in the correct folder. Next I would replace the JSON file with a real database so notes are not lost when the server restarts.