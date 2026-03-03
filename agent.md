# HomeoStudy - Project Conventions

## Architecture

- Two SQLite databases: `reference.db` (read-only asset) and `user.db` (read-write)
- Reference queries: `src/db/reference/*.ts`
- User queries: `src/db/user/*.ts`
- DB providers: `src/db/providers.tsx`
- NEVER write to reference.db at runtime

## Navigation

- Expo Router file-based routing
- 5 tabs: materia-medica, repertory, repertorization, reckeweg, more
- All routes in `app/` directory

## Code Style

- TypeScript strict mode
- DB row types in `src/db/types.ts`
- Data hooks: `src/hooks/use*.ts`
- Zustand stores: `src/store/*.ts`
- Components by feature: `src/components/<domain>/*.tsx`
- Shared UI: `src/components/ui/*.tsx`

## Database Rules

- Parameterized queries always (never string interpolation)
- `getFirstAsync<T>()` for single row, `getAllAsync<T>()` for multiple
- FTS: `SELECT * FROM table_fts WHERE table_fts MATCH ?`
- Cross-DB: query separately, join in TypeScript

## Styling

- NativeWind (Tailwind) for all styling
- Colors: `src/theme/colors.ts`
- Dark mode: `dark:` prefix
- Typography: `src/theme/typography.ts`

## Naming

- Route files: kebab-case
- Components: PascalCase
- DB tables: snake_case
- TS interfaces: PascalCase
- Zustand stores: camelCase + Store suffix

## Performance

- FlashList for lists > 50 items
- Paginate DB queries (LIMIT/OFFSET) for 100+ items
- Debounce search: 300ms
- React.memo for list row components
- FTS5 for all text search (never LIKE '%term%')

## Data Pipeline

- Parsers: `scripts/parsers/`
- Raw sources: `scripts/sources/` (gitignored)
- Build DB: `npx ts-node scripts/build-reference-db.ts`
- Validate: `npx ts-node scripts/validate-db.ts`

## Testing

- Unit tests: repertorization engine, parsers
- Component tests: critical UI
- Run: `npm test`
