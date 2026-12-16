<p align="center"><img src="logo.PNG" alt="Electron Store circuit logo" width="180"></p>

# Electron Store · متجر إلكترون

> **Electronics essentials, kits, and quick WhatsApp checkout.**

Electron Store is an Arabic online shop for electronics parts, Arduino kits, and curated bundles. Shoppers can browse as guests, build a cart, and send the order through WhatsApp.

[Open the store](https://electronyem.pythonanywhere.com/) · [Technology stack](technologies.md) · [Project links](links.md)

---

## At a glance

| Area | Details |
| --- | --- |
| Storefront | Arabic-first, right-to-left Django site |
| Catalog | Electronics, categories, new arrivals, and kits |
| Cart | Guest checkout with session storage and AJAX updates |
| Handoff | Pre-filled WhatsApp order message |

## From browse to message

- Explore products, categories, new arrivals, and ready-made kits.
- Search products and bundles, then adjust cart quantities in place.
- Send the completed cart as a pre-filled WhatsApp order.
- Manage products, reviews, and store messages through the Arabic admin area.

## System map

```text
Arabic storefront → Django views and templates → MySQL catalog
                           ├─ session-based cart + AJAX updates
                           ├─ ImgBB product media
                           └─ WhatsApp order message
```

## Checkout approach

Customers do not need an account or online payment gateway. The order moves to WhatsApp for follow-up with the store.

## Explore

- [Live store](https://electronyem.pythonanywhere.com/)
- [Technology stack](technologies.md)
- [Project links](links.md)
