# IMANTAS Home

The central app dashboard deployed at `https://home.imantas.de`.

## Responsibilities

- Show public apps without an account.
- Read the shared Better Auth session from `auth.imantas.de`.
- Show private apps only after successful authentication.
- Provide one sign-in and sign-out entry point.
- Keep product functionality inside each independent repository.

## Local development

The central auth Worker must run at `http://localhost:8788`. Then start this project:

```bash
pnpm install
pnpm dev
```

Open `http://localhost:8789`.

## Deploy

```bash
pnpm install
pnpm build
pnpm deploy
```

Add `home.imantas.de` as a custom Worker domain in Cloudflare. The auth Worker must include
`https://home.imantas.de` in `AUTH_ALLOWED_ORIGINS`.
