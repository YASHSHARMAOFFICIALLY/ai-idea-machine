# Idea Machine

A small tool for an AI film and music studio. Type a song or film topic and get five YouTube titles, a description with a credits/links block, and hashtags.

## How it works
- Plain HTML, CSS and JavaScript. No build step, no backend.
- Without a key it uses built-in templates, so it always works.
- With an OpenAI-compatible API key (any base URL and model) it asks the model for JSON and renders it. The key stays in the browser and goes only to the API URL you set. If the call fails it falls back to templates.

## Run
Open `index.html` in a browser, or run `python3 -m http.server` in this folder and visit http://localhost:8000.

## Next
- Per-platform output (Shorts vs long video length rules)
- Save past releases and reuse the credits block
- A thumbnail text idea per title
