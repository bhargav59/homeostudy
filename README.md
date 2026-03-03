# HomeoStudy

A mobile reference app for homeopathic practitioners and students. Built with React Native + Expo.

## Features

### Materia Medica

- Browse **2,809 remedies** across two classic texts
  - Boericke's _Materia Medica with Repertory_
  - Clarke's _Dictionary of Practical Materia Medica_
- Collapsible sections (Mind, Head, Stomach, Modalities, etc.)
- Full-text search across all MM content (FTS5)
- Alphabet index for fast scrolling

### Repertory

- **74,667 rubrics** across 41 chapters with **735,473 graded remedy entries**
- Navigate chapters → rubrics → sub-rubrics
- Graded remedy display (plain / italic / bold / bold-italic = grades 1–4)
- FTS5 search across all rubric names and paths

### Repertorisation

- Create and manage repertorisation sessions
- Add rubrics from the repertory with intensity (1–3) and eliminatory flag
- Three scoring methods:
  - **Sum of Degrees** — weighted totals
  - **Sum of Symptoms** — symptom count per remedy
  - **Kent's Eliminatory** — must-have rubrics first, then score
- Ranked results with score and symptom coverage

### Reckeweg

- **89 Dr. Reckeweg complex remedies** (R1–R89) with indications, composition, and dosage
- **840 ingredient entries** with potency data

### More

| Screen                   | Content                                         |
| ------------------------ | ----------------------------------------------- |
| **Keynotes**             | 1,376 Boericke keynote symptoms with FTS search |
| **Tissue Salts**         | 12 Schussler Biochemic Salts with indications   |
| **Bach Flowers**         | 38 Dr. Bach remedies with group color coding    |
| **Remedy Relationships** | 280 relationship entries (complementary, etc.)   |
| **Clinical Tips**        | 707 clinical tip entries per remedy              |
| **Cases**                | Patient management — add patients, record cases |
| **Bookmarks**            | Saved items (deletable)                         |
| **Settings**             | Font size preference                            |

---

## Getting Started

### Prerequisites

- Node.js 18+
- [Expo Go](https://expo.dev/go) on your Android or iOS device, **or** an iOS/Android simulator

### Install and run

```bash
git clone https://github.com/bhargav59/homeostudy.git
cd homeostudy
npm install
npx expo start
```

Scan the QR code with Expo Go. The reference database ships inside the app bundle — no internet connection is needed after install.

### Run on specific platform

```bash
npm run android   # Android emulator / device
npm run ios       # iOS simulator / device
```

---

## Tech Stack

| Layer            | Choice                                                       |
| ---------------- | ------------------------------------------------------------ |
| Framework        | React Native 0.83 + Expo SDK 55                              |
| Routing          | Expo Router (file-based)                                     |
| Database         | expo-sqlite (dual DB: read-only reference + read-write user) |
| Full-text search | SQLite FTS5 with porter tokenizer                            |
| Lists            | @shopify/flash-list                                          |
| Bottom sheet     | @gorhom/bottom-sheet                                         |
| Icons            | @expo/vector-icons (Ionicons)                                |
| Language         | TypeScript (strict, zero errors)                             |

---

## Database

The app uses two SQLite databases:

**`reference.db`** (read-only, bundled in `assets/databases/`)

- 2,809 remedies
- 1,698 materia medica entries (Boericke + Clarke)
- 3,355 structured MM sections
- 1,376 keynotes
- 74,667 repertory rubrics · 735,473 rubric-remedy grades (Repertorium Publicum)
- 89 Reckeweg remedies · 840 ingredients
- 280 remedy relationships
- 707 clinical tips
- 12 Tissue Salts · 38 Bach Flowers
- FTS5 indexes on MM content, keynotes, and rubric names

**`user.db`** (read-write, created on first launch)

- Repertorisation sessions + rubrics
- Patients + cases + case symptoms + prescriptions + follow-ups
- Bookmarks · Notes · User preferences

---

## Project Structure

```
homeostudy/
├── app/
│   ├── _layout.tsx              Root layout + DB providers
│   └── (tabs)/
│       ├── materia-medica/      MM browse + remedy detail
│       ├── repertory/           Chapter list → rubric tree → rubric detail
│       ├── repertorization/     Session list → session detail
│       ├── reckeweg/            Reckeweg complex remedies
│       └── more/
│           ├── keynotes/
│           ├── tissue-salts/
│           ├── bach-flowers/
│           ├── relationships/
│           ├── cases/           Patient list → case list
│           ├── bookmarks/
│           └── settings/
├── src/
│   ├── db/
│   │   ├── types.ts             All TypeScript interfaces
│   │   ├── providers.tsx        Dual SQLite provider + hooks
│   │   ├── reference/           Query functions for reference.db
│   │   └── user/                Query functions for user.db
│   ├── hooks/                   React hooks (data + UI)
│   ├── utils/                   Repertorisation scoring engine
│   ├── components/              Shared UI components
│   └── theme/                   Colors, typography, spacing
└── assets/
    └── databases/
        └── reference.db         Pre-populated reference database
```

---

## Data Sources

| Source                              | License                | Data                                 |
| ----------------------------------- | ---------------------- | ------------------------------------ |
| Boericke's Materia Medica (1927)    | Public domain          | 688 MM entries, keynotes             |
| Clarke's Dictionary (1902)          | Public domain          | 1,010 MM entries                     |
| Repertorium Publicum (oorep)        | GPL v3                 | 74,667 rubrics, 735,473 grades      |
| Schussler Tissue Salts (1873)       | Public domain          | 12 tissue salts                      |
| Bach Flower Remedies (1936)         | Public domain          | 38 flower remedies                   |
| Reckeweg complex remedies           | Compiled/public refs   | 89 remedies, 840 ingredients         |
| Clinical tips                       | Compiled from Boericke | 707 entries                          |

---

## What's Pending

- **Reckeweg Tab UI** — Data is imported, browsing UI needs building.
- **Remedy Relationships UI** — Data imported, browsing screen needs building.
- **Clinical Tips screen** — Data imported, screen needs building.
- **Dark mode** — Color scheme detection is wired, component theming pending.
