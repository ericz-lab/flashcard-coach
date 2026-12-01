# Flashcard Coach

An [ai-space](https://github.com/ericz-lab/ai-space) app that turns notes, articles, and study materials into spaced-repetition flashcards with interactive AI quizzes and daily review coaching.

## Features

- **SM-2 spaced repetition**: 3D flip study stage with keyboard shortcuts (`Space`, `1`–`4`, `H`), live next-interval previews, daily goal progress, and streak tracking.
- **AI deck generation**: Paste notes or drop `.txt` / `.md` / `.csv` files to generate structured flashcards in the same language as your material.
- **AI interactive coach**: Practice situational questions graded with constructive feedback, missed points, and on-demand mnemonics.
- **Local-first storage & portability**: Stored in SQLite under `SPACE_APP_DATA_DIR`, with JSON and Anki-compatible TSV import/export.
- **Panel widget**: Displays due cards, study streak, and daily progress on the ai-space home panel.

## Install

Install from the ai-space App Store or via CLI:

```sh
space app install flashcard-coach
```

## Privacy & Online Requirements

Deck management, SM-2 review, statistics, and import/export work completely offline and stay on your machine. AI card generation, interactive quizzes, grading, and mnemonic hints send the relevant study text to the model configured on your Space.

## Development

```sh
bun test
space app build flashcard-coach
```

## License

MIT
