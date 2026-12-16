<p align="center"><img src="Falzh.png" alt="FALZH Arabic and English logo" width="620"></p>

# FALZH

> **A WhatsApp travel assistant for passengers and drivers.**

FALZH turns everyday travel requests into searchable trips and driver listings. Passengers can describe where and when they want to go; drivers can publish and manage trips in the same chat interface.

**Status:** Work in progress · Main project not yet published

[Technology stack](technologies.md) · [Project links](links.md)

---

## At a glance

| Area | Details |
| --- | --- |
| Product | Conversational trip discovery and driver tools |
| Channel | WhatsApp Cloud API or a separate Baileys bridge |
| Search | Multilingual embeddings with PostgreSQL and pgvector |
| Status | Work in progress |

## A simple journey

1. A passenger describes a route and departure time in everyday language.
2. The assistant searches for matching trips, including flexible route descriptions.
3. The passenger can continue to contact an interested driver.
4. Drivers can publish, update, and remove trips, and receive interest notifications.

## System map

```text
WhatsApp → Cloud API or Baileys bridge → FastAPI assistant
                                               ├─ LLM tool routing
                                               ├─ Supabase + pgvector search
                                               └─ trip and driver actions
```

## Project notes

The assistant can also retrieve travel policies and company information from a small knowledge base. The backend is designed to work with either the official WhatsApp Cloud API or a separate Baileys bridge.

## Explore

- [Technology stack](technologies.md)
- [Related Baileys bridge](https://github.com/codeBOKER/wh_baileys)
- [Project links](links.md)
