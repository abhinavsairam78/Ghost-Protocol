# Ghost Protocol

Ghost Protocol is a browser detective game set on a missing archivist’s workstation. Across three connected cases, you search files, interview staff, and piece together what happened by checking each claim against the evidence.

Live demo: [Play Ghost Protocol](https://abhinavsairam78.github.io/Ghost-Protocol/)


## Features

- Investigate three connected cases and unlock the next case by submitting a report.
- Use Files, Messages, Calendar, and Personnel to find clues and question staff.
- Drag clues around the Evidence Board, propose connections, and check which ones the records support.
- Reconstruct events on a timeline and save interview responses as testimony.
- Hear synthesized workstation sounds, with a mute control.
- Resume your investigation with evidence, transcripts, and reports saved in your browser.

## Tech Stack

- [React](https://react.dev/) 19 and [TypeScript](https://www.typescriptlang.org/)
- [Vite](https://vite.dev/) 8 and CSS
- Web Audio API for sound effects
- `localStorage` for saved progress
- GitHub Actions and GitHub Pages for deployment

## How It Was Made

I wanted the player to feel like they’d sat down at someone else’s computer and had to work out what happened from the files left behind. I started with one interaction: opening a note unlocks a message. From there, I built cases around cross-checking different sources. A badge number gives you a lead, for example, and a separate record can tell you who actually made the delivery. Two tricky parts were making collected clues and reports survive a refresh and fixing a blank GitHub Pages deploy that was serving the source HTML. The deployment workflow now builds the app and publishes Vite’s `dist/` output.

## How to Run Locally

Install [Node.js](https://nodejs.org/), then run:

```sh
git clone https://github.com/abhinavsairam78/Ghost-Protocol.git
cd Ghost-Protocol
npm install
npm run dev
```

Open the local URL printed by Vite. To build for production, run `npm run build`. The output goes into `dist/`.

## AI Disclosure

I used ChatGPT to troubleshoot TypeScript and JSX errors and debug the GitHub Pages deployment.