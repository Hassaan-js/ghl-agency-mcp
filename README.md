# GHL Agency MCP Server

Agency-grade Model Context Protocol (MCP) server for HighLevel (GoHighLevel) agencies.

## What this gives you

- Multi-functional GHL operations from MCP tools.
- Safety confirmation for destructive and write operations.
- Sub-account management helpers.
- Contact tags and bulk tag updates.
- Generic GHL API passthrough tools so you can expand to "almost anything" without code changes.

## Features

### Safety-first mutations
All mutation tools require:
- `confirm: true`
- `confirmationText: "CONFIRM"`

This avoids accidental destructive actions.

### Agency operations included
- Create sub-account (location)
- Delete sub-account (location)
- Add/remove contact tags
- Update contact core fields
- Generic GET/POST/PUT/DELETE to any GHL API path

## Prerequisites

- Node.js 18+
- GHL PIT token with required scopes

## Setup

```bash
npm install
cp .env.example .env
# Fill GHL_PIT_TOKEN and optionally GHL_BASE_URL
npm run build
npm start
```

## Environment variables

- `GHL_PIT_TOKEN` (required)
- `GHL_BASE_URL` (optional, defaults to `https://services.leadconnectorhq.com`)

## MCP tools exposed

- `ghl_create_subaccount`
- `ghl_delete_subaccount`
- `ghl_add_contact_tags`
- `ghl_remove_contact_tags`
- `ghl_update_contact`
- `ghl_get`
- `ghl_post`
- `ghl_put`
- `ghl_delete`

## Usage notes

- Keep your PIT token private.
- Give the token only minimum required scopes.
- For dangerous requests (`DELETE`, destructive changes), the tools enforce explicit confirmation.
- You can orchestrate complex, multi-step agency workflows from your MCP client by chaining these tools.

## Example: delete a sub-account

Call `ghl_delete_subaccount` with:

```json
{
  "locationId": "abc123",
  "confirm": true,
  "confirmationText": "CONFIRM"
}
```

## Disclaimer

Endpoint shapes can vary by API version and account capabilities. This server includes both focused tools and generic HTTP tools to stay flexible for as many agency workflows as possible.
