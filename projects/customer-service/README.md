<p align="center"><img src="customer_service.png" alt="Hadhramout Bank Customer Service Assistant illustration" width="720"></p>

# Hadhramout Bank Customer Service Assistant

> **Banking answers and guided transfers, delivered through chat.**

This conversational assistant helps customers find clear answers to support questions and move through transfer steps. Isolated test-account flows let teams exercise conversations without changing real balances.

[Open the Telegram assistant](https://t.me/@M_ItAiBot) · [Technology stack](technologies.md) · [Project links](links.md)

---

## At a glance

| Area | Details |
| --- | --- |
| Channel | Telegram webhook and bot |
| Assistant | FastAPI with AI responses and banking tools |
| Knowledge | Pinecone search over banking information |
| Data | Supabase operations and isolated test accounts |

## Support flows

- Answer common banking questions with a searchable knowledge base.
- Guide customers through transfer preparation, confirmation, or cancellation.
- Keep recent conversation context and record activity for review.
- Provide controlled test accounts for validating transfer conversations.

## System map

```text
Telegram webhook → FastAPI assistant → AI response and banking tools
                                          ├─ Pinecone knowledge search
                                          ├─ Supabase data operations
                                          └─ transfer service + test accounts
```

## Transfer safeguards

Transfers use explicit preparation and confirmation steps. Tool calls are bound to the current Telegram user, rather than an identity supplied by the model.

## Explore

- [Telegram assistant](https://t.me/@M_ItAiBot)
- [Technology stack](technologies.md)
- [Project links](links.md)
