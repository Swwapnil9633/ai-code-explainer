# CodeLens

Paste JavaScript or Python into Monaco and choose **Explain Code**. The editor starts with a Fibonacci example. Switching languages updates the untouched example and preserves custom code.

## Local setup

Use Node.js 26 and npm. In one terminal, follow the [backend setup](backend/README.md) to configure backend/.env and start NestJS on port 3000. Keep OPENAI_API_KEY in the backend only.

In a second terminal from the repository root, run

~~~sh
cd frontend
npm ci
npm run dev
~~~

Open the URL printed by Vite, normally http://localhost:5173. Vite forwards POST /explain to NestJS. Set BACKEND_URL in frontend/.env.local if the API runs elsewhere. For deployment, run npm run build in frontend, serve dist and route /explain to NestJS on the same origin.

## How it works

React sends the selected language and source text to the [explanation API](backend/README.md). The editor locks during a request so the result stays paired with its input. Monaco provides syntax highlighting locally. Its editor bundle loads separately and is the largest download. The app does not execute snippets or perform AST analysis.

History stores the 30 most recent distinct successful snippets and explanations in sessionStorage. Reopening a snippet restores both panes. Editing the source hides stale results. Clear history removes the saved entries and leaves the current editor text in place. If browser storage is blocked, history lasts until refresh.

Remove sensitive data before submitting. Source text is sent to OpenAI through the backend. See the backend README for API errors, model selection and test commands.

## Frontend checks

Run npm run build in frontend for TypeScript and production bundling. To check the UI manually, submit one snippet per language, refresh, and reopen both from History. Clear the editor and verify that Explain Code is disabled. Stop NestJS and submit a snippet to check the error state.
