# Quick Notes

A small notes app: an Express API that keeps notes in a JSON file, and a page that lists, adds and deletes them with fetch(), without reloading.

**Live app:** PASTE YOUR RENDER LINK HERE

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

- `npm run check` runs check-api.mjs against the running server (add a URL to test the live app).
- WRITE ONE OR TWO LINES ON WHAT ELSE YOU TESTED BY HAND.

## What this project taught me

WRITE TWO OR THREE SENTENCES IN YOUR OWN WORDS: WHAT WAS NEW, WHAT WAS HARD, WHAT YOU WOULD DO NEXT.
