# puzzle-solution-optimization

Playable puzzles inspired by the Bulgarian TV show „Игри на волята“ (*Games of Will*). Every puzzle has hints and a step-by-step solution. The repo also holds a catalogue of the Season 8 arena.

## What's here

- `igri/` – the puzzle site „Пъзелите на волята“. `index.html` is the hub, and each game is a module in `igri/js/`. All pictures are drawn in code; none come from the show.
- `igri/Katalog_Igri_na_volyata_Sezon8.md` – a catalogue of the Season 8 (2026) arena components by episode, in Bulgarian.
- `klotski/index.html` – a step-by-step player for the shortest (81-move) solution of the classic Klotski puzzle.

## Run locally

From the repo folder run `python3 -m http.server 8000`, then open http://localhost:8000/igri/.

This is a fan project. It is not affiliated with the show or its broadcaster.
