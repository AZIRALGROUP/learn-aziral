# AZIRAL Learn

Production: https://learn.aziral.com/, Cloudflare Pages project `learn-aziral`.

## Deployment

Every push to `main` runs the existing frontend and Telegram tests and builds
once. GitHub Actions uploads that tested `dist/` artifact to Cloudflare Pages,
including the repository's `functions/` API proxy. PRs run checks without
production credentials or publication. Superseded main commits cannot publish.

Repository Actions secrets: `CLOUDFLARE_API_TOKEN` (Pages Edit for the owning
Cloudflare account) and `CLOUDFLARE_ACCOUNT_ID`. The token is dedicated to this
repository; rotate it in Cloudflare and update the encrypted GitHub secret
before expiry. Never commit credentials. Old SSH secrets are no longer used.

The deploy job verifies the exact source commit at `/deployment.json`, the
delivered JavaScript bytes, SPA pages, robots/sitemap, private `noindex`, and
the `/api/courses` and anonymous `/api/auth/me` response contracts. A failed
check remains a failed deployment. Cloudflare's managed robots prefix is
preserved; our own robots directives must still match the build.
API/Telegram server releases on Netcup
are separate; this workflow publishes the Learn frontend and Pages Functions.

Local release checks: `node --test scripts/*.test.mjs`, `npm test`,
`npm run telegram:test`, `npm run build`.

## Cryptography progress

The public course at `/courses/cryptography` keeps guests' progress in the browser.
Signed-in learners sync completed lessons, answer choices and the current unit
through GET and PUT at `/api/learning/cryptography`. The first load merges legacy
account data. Guest imports require an explicit click. The authenticated user
owns the row in `learn_crypto_progress`. A stale revision returns 409 and the
client reconciles its pending edits against a fresh snapshot.

Deploy `telegram/learnLearningStore.cjs` to the API as
`server/routes/learnLearningStore.cjs` before changes to the accepted IDs or
payload. Keep this file in sync on subsequent API rebuilds. The contract test
in `telegram/test/cryptography.test.mjs` checks all current course IDs.

## OS Security progress

The standalone course at `/courses/oss` keeps guest progress in the browser. Signed-in
learners sync lessons, answers, review card schedules, quiz attempts (including
question order and partial answers) and the current unit through GET and PUT
at `/api/learning/oss`. The API stores a separate revisioned
`learn_oss_progress` row owned by the authenticated user. Existing account-local
OSS progress is merged on first load. Guest transfer is explicit. Initial
snapshots can also include old OSS case results from the original cryptography
course.

Publish the updated canonical `telegram/learnLearningStore.cjs` to the API
before publishing the frontend, and preserve that file in subsequent API
rebuilds. The contract test in `telegram/test/oss-progress.test.mjs` covers
the accepted IDs and question counts.

## Premium weeks and Halyk invoices

Both built-in courses have free weeks 1-2 and an individually purchased
curriculum for weeks 3-10 (1990 KZT per course). Titles and lesson counts live in
`src/learning/premium/preview.ts`. The actual premium texts, tests and solutions
are private server files `telegram/course-content/oss.json` and
`telegram/course-content/cryptography.json`. Keep them outside Git and the
public frontend build. The repository is public; previous published material
cannot be made private retroactively.

Publish `telegram/learnLearningStore.cjs`, `telegram/paidCourses.cjs` and the
private `course-content/` directory into the shared API's `server/routes/`
before publishing the frontend. Preserve the private content directory in
future API builds. Use the production database and verified backup of the
private content. Paid progress and order APIs require an authenticated account.
Each confirmed bank reference can grant access once.

Sales default to disabled. After the business's Halyk QR application has been
approved and invoices have been verified in Onlinebank, an administrator can
enable requests at `/course-payments`. The administrator sends each invoice
through Onlinebank, checks the bank's actual receipt and confirms the unique
payment reference. The site does not automatically charge a card, send an
invoice to the bank or verify transactions with a bank API.

## Frontend development

This template provides a minimal setup to get React working in Vite with HMR and some ESLint rules.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Oxc](https://oxc.rs)
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/)

## React Compiler

The React Compiler is not enabled on this template because of its impact on dev & build performances. To add it, see [this documentation](https://react.dev/learn/react-compiler/installation).

## Expanding the ESLint configuration

If you are developing a production application, we recommend updating the configuration to enable type-aware lint rules:

```js
export default defineConfig([
  globalIgnores(['dist']),
  {
    files: ['**/*.{ts,tsx}'],
    extends: [
      // Other configs...

      // Remove tseslint.configs.recommended and replace with this
      tseslint.configs.recommendedTypeChecked,
      // Alternatively, use this for stricter rules
      tseslint.configs.strictTypeChecked,
      // Optionally, add this for stylistic rules
      tseslint.configs.stylisticTypeChecked,

      // Other configs...
    ],
    languageOptions: {
      parserOptions: {
        project: ['./tsconfig.node.json', './tsconfig.app.json'],
        tsconfigRootDir: import.meta.dirname,
      },
      // other options...
    },
  },
])
```

You can also install [eslint-plugin-react-x](https://github.com/Rel1cx/eslint-react/tree/main/packages/plugins/eslint-plugin-react-x) and [eslint-plugin-react-dom](https://github.com/Rel1cx/eslint-react/tree/main/packages/plugins/eslint-plugin-react-dom) for React-specific lint rules:

```js
// eslint.config.js
import reactX from 'eslint-plugin-react-x'
import reactDom from 'eslint-plugin-react-dom'

export default defineConfig([
  globalIgnores(['dist']),
  {
    files: ['**/*.{ts,tsx}'],
    extends: [
      // Other configs...
      // Enable lint rules for React
      reactX.configs['recommended-typescript'],
      // Enable lint rules for React DOM
      reactDom.configs.recommended,
    ],
    languageOptions: {
      parserOptions: {
        project: ['./tsconfig.node.json', './tsconfig.app.json'],
        tsconfigRootDir: import.meta.dirname,
      },
      // other options...
    },
  },
])
```
