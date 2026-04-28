# LingoCross 🧩

AI-powered Spanish crossword generator. Paste a vocabulary list, pick a difficulty, and get an interactive crossword with clues generated automatically by GPT-4o mini.

## Features

- **AI-generated clues** — three difficulty levels (Básico, Intermedio, Avanzado) with tailored prompts
- **Interactive grid** — keyboard navigation, arrow keys, Tab to cycle words, Backspace to erase
- **Answer checker** — highlights correct and incorrect letters
- **PDF export** — download a printable version with blank grid and clues
- **Rate limited** — 8 requests per IP per minute to protect your API quota

## Tech stack

- [Next.js 14](https://nextjs.org/) (App Router)
- [OpenAI API](https://platform.openai.com/) — `gpt-4o-mini`
- [crossword-layout-generator](https://www.npmjs.com/package/crossword-layout-generator) — grid placement
- [Tailwind CSS](https://tailwindcss.com/) + [Nunito](https://fonts.google.com/specimen/Nunito)
- [html2canvas](https://html2canvas.hertzen.com/) + [jsPDF](https://github.com/parallax/jsPDF) — PDF export

## Getting started

### 1. Clone and install

```bash
git clone https://github.com/your-username/lingocross.git
cd lingocross
npm install
```

### 2. Set up environment variables

```bash
cp .env.example .env.local
```

Open `.env.local` and add your OpenAI API key:

```
OPENAI_API_KEY=sk-...
```

Get a key at [platform.openai.com/api-keys](https://platform.openai.com/api-keys).

### 3. Run locally

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Deployment

The easiest way is [Vercel](https://vercel.com):

1. Push the repo to GitHub
2. Import the project on Vercel
3. Add `OPENAI_API_KEY` in **Settings → Environment Variables**
4. Deploy

## Usage

1. Enter your vocabulary words, one per line (3–25 words, max 15 letters each)
2. Choose a clue difficulty level
3. Click **¡Generar Crucigrama!**
4. Solve the crossword or download it as a PDF for classroom use

## License

MIT
