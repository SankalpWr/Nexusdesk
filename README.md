# NexusDesk

NexusDesk is an AI-native IT service management workspace with transparent plans, human oversight, and simulated infrastructure operations.

## Local development

Install dependencies with `bun install`, then start the app with `bun run dev`.

Set `VITE_SUPABASE_URL`, `VITE_SUPABASE_PUBLISHABLE_KEY`, `SUPABASE_URL`, and `SUPABASE_PUBLISHABLE_KEY` for authentication and persistence. AI planning uses an OpenAI-compatible provider configured with `AI_API_KEY`, and optionally `AI_API_URL` and `AI_MODEL`.

## Development

Prefer working locally? You need Node.js and npm — [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating).

```sh
git clone <this-repository-url>
cd <repository-name>
npm i
npm run dev
```

## Built with

- TanStack Start
- TypeScript
- React
- Tailwind CSS
