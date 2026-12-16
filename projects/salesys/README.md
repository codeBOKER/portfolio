<p align="center"><img src="salesys_img.png" alt="Sales System project illustration" width="720"></p>

# Salesys

> **A clear view of sales, collections, and balances across every shop.**

Salesys is a sales and accounts-receivable workspace for teams serving multiple shops. Representatives manage day-to-day sales while managers and accountants work with permissions enforced in the database.

[Open Salesys](https://nakhlah.pages.dev/signin) · [Technology stack](technologies.md) · [Project links](links.md)

---

## At a glance

| Area | Details |
| --- | --- |
| Product | Shop, catalog, invoice, and receivables management |
| Users | Representatives, managers, accountants, and guests |
| Data | Supabase Auth and PostgreSQL |
| Core workflow | Create invoices, record receipts, recalculate balances |

## From sale to settled balance

- Keep a searchable directory of shops and products.
- Create cash or deferred invoices for each shop.
- Allocate one receipt across several invoices.
- Recalculate outstanding balances through transactional database functions.
- Apply role-based access rules at the data layer.

## System map

```text
React web app → Supabase Auth → PostgreSQL
                                ├─ row-level access policies
                                ├─ invoice and receipt RPCs
                                └─ guest-login Edge Function
```

## Engineering focus

Payment allocation and access rules live in PostgreSQL, keeping totals and permissions consistent across the interface.

## Explore

- [Live demo](https://nakhlah.pages.dev/signin)
- [Technology stack](technologies.md)
- [Project links](links.md)
