# Ecosystem Position: skintwin-ordering-agent

> This repository is part of the [SkinTwin-AI ecosystem](https://github.com/jax-a11y/skintwin-ecosystem-design). Its machine-readable manifest lives at [`.skintwin/manifest.json`](./.skintwin/manifest.json); the ecosystem-wide source of truth is the registry at `registry/ecosystem.json` in the hub repo.

**Layer:** cognitive · **Role:** ordering-agent

This repo is a conversational AI ordering agent built with [Mastra](https://mastra.ai/): customers browse a menu, place orders in natural language, and pay by card or Mobile Money via [Paystack](https://paystack.com/) payment links, with verification of the transaction before the order is confirmed. Within the SkinTwin-AI ecosystem it sits in the cognitive layer as an agent surface for natural-language ordering. It consumes the integration hub's unified API for commerce data and announces completed orders as `order.placed` events.

## Provides

Nothing — the agent is a conversational front-end and exposes no ecosystem contract of its own.

## Consumes

- `integration-api` — Unified gateway to Wix/OpenCart/Shopify B2B: health, sync (appointments/clients/products), B2B companies (provided by `jax-a11y/skintwin-integration-hub`)

## Events

| Topic | Direction |
|---|---|
| `order.placed` | publishes |

Payload schemas live at `contracts/events/<topic>.schema.json` in the hub repo.

## Service discovery

- `SKINTWIN_INTEGRATION_HUB_URL` — Base URL of the integration hub (default `http://localhost:5000`)

Services should be located via these environment variables, not hardcoded URLs.

## CI

This repo runs its own CI: `ci.yml` (tsc, vitest, mastra build); it does not yet call the ecosystem's reusable workflows. Reusable `workflow_call` templates are documented in the hub repo at `ci/README.md`.
