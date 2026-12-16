<p align="center"><img src="hala-logo.svg" alt="HALA mark" width="150"></p>

# HALA

> **One conversation layer for customer service, sales, and voice.**

HALA is a self-hosted, WhatsApp-first platform for configurable AI agents. It brings messaging channels, searchable knowledge, contact memory, and operator tools into one modular system.

[Live demo](https://hala-nexus.vercel.app/) · [Technology stack](technologies.md) · [Project links](links.md)

---

## At a glance

| Area | Details |
| --- | --- |
| Product | AI customer-service and sales agents |
| Channels | WhatsApp Cloud API and self-hosted WhatsApp Web |
| Core | FastAPI, PostgreSQL, and pgvector |
| Operations | React console for agents, conversations, leads, and handoff |

## Built for real conversations

- Answer questions using FAQ and document search, with long-term contact memory.
- Let operators configure agents, review conversations, capture leads, and take over chats.
- Keep channel gateways replaceable while the agent core and operator workflows share one backend.
- Support live voice calls through the WhatsApp Cloud API integration.

## System map

```text
WhatsApp channels → channel gateways → FastAPI agent core
                                           ├─ PostgreSQL + pgvector
                                           ├─ LLM providers + tools
                                           └─ React operator console
```

## Platform notes

The core, channel gateways, admin panel, and optional voice worker run as separate services. This keeps integrations independently deployable and lets teams tune agent behavior and knowledge without coupling them to a single messaging provider.

## Explore

- [Technology stack](technologies.md)
- [Live demo](https://hala-nexus.vercel.app/)
- [Project links](links.md)
