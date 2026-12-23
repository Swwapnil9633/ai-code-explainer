# AI Code Explainer

The NestJS API accepts Python and JavaScript snippets and sends them to OpenAI for a short explanation. See the [project README](../README.md) for the React editor and session history.

## Run locally

Use Node.js 26 (the version used for local checks) and npm. From the repository root in PowerShell, run

~~~powershell
cd backend
npm ci
Copy-Item .env.example .env
~~~

Skip the copy if you already have a .env file. Set OPENAI_API_KEY in backend/.env, then run `npm run start:dev`. The server listens on PORT, defaulting to 3000. Restart after changing configuration. Without a key, the server starts and valid explanation requests return 503.

Keep the key on the server. Git ignores backend/.env. Submitted code goes to OpenAI, so remove secrets before submitting. The API sets store to false and has no local database. CORS is open for development. Restrict origins and add access controls and rate limits before exposing a paid endpoint publicly.

## POST /explain

~~~powershell
$body = @{ language = 'python'; code = 'print(42)' } | ConvertTo-Json
Invoke-RestMethod -Method Post -Uri http://localhost:3000/explain -ContentType application/json -Body $body
~~~

Use lowercase `python` or `javascript` and a nonblank string of up to 10,000 characters. The limit bounds request costs for an interactive snippet tool. Validation preserves indentation and strips unknown properties.

An illustrative HTTP 201 response looks like this

~~~json
{
  "success": true,
  "language": "python",
  "explanation": "This calls Python's print function with the integer 42. It writes 42 followed by a newline to standard output."
}
~~~

Errors use Nest's statusCode, message and error fields. Validation messages can be an array.

| Status | Meaning |
| --- | --- |
| 400 | Invalid request fields or unsupported language |
| 502 | Provider failure or empty or incomplete output |
| 503 | Missing configuration or provider rate limit |
| 504 | Provider timeout (20 seconds) |

## Design

The global ValidationPipe checks ExplainDto. ExplainerController delegates to ExplainerService, which calls the OpenAI Responses API. The SDK has automatic retries disabled to bound the wait for an interactive request. Provider errors stay out of client responses.

The default model is gpt-4.1-mini. Short explanations are a good starting point for a small model because latency and cost matter for repeated submissions. This choice has not been benchmarked. Set OPENAI_MODEL to compare compatible models using the same snippets.

The instructions ask for two to four sentences and complexity only when justified. The snippet is JSON data separate from the instructions. No code is executed and no tools are enabled. Syntax issues and complexity are model judgments, so accuracy and sentence count are not guaranteed. A future parser can add function names and source ranges alongside language and code in the model input.

## Checks

Run these from backend. The service tests mock OpenAI and require no credentials. Controller tests exercise HTTP validation. The end-to-end suite currently covers the starter GET / route.

~~~powershell
npm run build
npx tsc --noEmit
npm run lint
npm test
npm run test:e2e
~~~
