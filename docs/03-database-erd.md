# Database Architecture & ERD (Supabase / PostgreSQL)

> Milestone 1 deliverable. The original brief listed Mongoose document models; this
> build maps them to a **relational PostgreSQL schema** on Supabase. The runnable
> schema is in [`supabase/migrations/0001_init.sql`](../supabase/migrations/0001_init.sql).
> Amounts are stored as **integer minor units** (cents/paise). All tables carry RLS.

## 1. Entity-relationship diagram

```mermaid
erDiagram
  USER ||--o| SELLER_PROFILE : "may own"
  USER ||--o{ ADDRESS : has
  USER ||--o{ CART_ITEM : has
  USER ||--o{ ORDER : places
  USER ||--o{ REVIEW : writes
  USER ||--o{ NOTIFICATION : receives
  USER ||--o{ AUDIT_LOG : "acts in"

  SELLER_PROFILE ||--o{ PRODUCT : lists
  SELLER_PROFILE ||--o{ SUB_ORDER : fulfills
  SELLER_PROFILE ||--o{ LEDGER_ENTRY : earns
  SELLER_PROFILE ||--o{ PAYOUT : requests

  CATEGORY ||--o{ CATEGORY : "parent of"
  CATEGORY ||--o{ PRODUCT : groups

  PRODUCT ||--o{ PRODUCT_VARIANT : "has"
  PRODUCT ||--o{ PRODUCT_IMAGE : "has"
  PRODUCT ||--o{ CART_ITEM : "in"
  PRODUCT ||--o{ ORDER_ITEM : "sold as"
  PRODUCT ||--o{ REVIEW : "reviewed in"

  ORDER ||--|{ SUB_ORDER : "splits into"
  ORDER ||--|| PAYMENT : "paid by"
  ORDER }o--o| COUPON : "may use"

  SUB_ORDER ||--|{ ORDER_ITEM : contains
  SUB_ORDER ||--o{ LEDGER_ENTRY : settles

  PAYOUT ||--o{ LEDGER_ENTRY : "settles"
```

## 2. Tables (summary)

| Table | Purpose | Key references |
|---|---|---|
| `profiles` | App user row, 1:1 with Supabase `auth.users`. Holds `role` (buyer/seller/admin), name, phone, status. | `id → auth.users.id` |
| `seller_profiles` | Store for an approved seller. | `user_id → profiles.id` |
| `addresses` | Buyer shipping/billing addresses. | `user_id → profiles.id` |
| `categories` | Self-referencing category tree. | `parent_id → categories.id` |
| `products` | Catalog item owned by a seller. | `seller_id → seller_profiles.id`, `category_id → categories.id` |
| `product_variants` | Optional variants (size/color) with own price/stock/SKU. | `product_id → products.id` |
| `product_images` | Image rows (Supabase Storage paths). | `product_id → products.id` |
| `cart_items` | A buyer's current cart (one row per product/variant). | `user_id`, `product_id`, `variant_id` |
| `orders` | A buyer's checkout. Totals, status, coupon, address snapshot. | `buyer_id → profiles.id`, `coupon_id → coupons.id` |
| `sub_orders` | Per-seller slice of an order; fulfillment unit. | `order_id → orders.id`, `seller_id → seller_profiles.id` |
| `order_items` | Line items inside a sub-order (price snapshot). | `sub_order_id → sub_orders.id`, `product_id`, `variant_id` |
| `payments` | Payment record for an order (provider, status, amount). | `order_id → orders.id` |
| `reviews` | One review per buyer per product, delivered only. | `product_id`, `user_id`, `sub_order_id` |
| `ledger_entries` | Seller credits/debits; balance = unsettled sum. | `seller_id`, `sub_order_id`, `payout_id` |
| `payouts` | Seller payout request + settlement. | `seller_id → seller_profiles.id` |
| `coupons` | Platform/seller discount codes. | `seller_id?` (null = platform-wide) |
| `notifications` | In-app notifications per user. | `user_id → profiles.id` |
| `audit_logs` | Immutable record of sensitive actions. | `actor_id → profiles.id` |

## 3. Key design decisions

- **`profiles` mirrors `auth.users`.** Supabase Auth owns credentials; our `profiles`
  table holds role and app data, created by a trigger on signup. `role` drives RLS.
- **Order → sub-order split.** One buyer order fans out into one `sub_order` per
  seller. Fulfillment, ledger, and payouts all operate at the sub-order level; the
  buyer still sees one order.
- **Price snapshots.** `order_items` copy the price/title at purchase time so later
  product edits never change historical orders.
- **Money as integers.** `*_minor` columns store cents/paise (`bigint`). Currency is
  a platform setting; one currency for M1.
- **Soft state via enums + timestamps**, not deletes, for orders/sub-orders/payouts so
  history and audit stay intact.
- **Indexes** on every foreign key and on common filters (`products(category_id,
  status)`, `products(seller_id)`, `orders(buyer_id)`, `sub_orders(seller_id,
  status)`, full-text on `products(title, description)`).

## 4. Enums

| Enum | Values |
|---|---|
| `user_role` | `buyer`, `seller`, `admin` |
| `account_status` | `active`, `suspended` |
| `seller_status` | `pending`, `approved`, `rejected`, `suspended` |
| `product_status` | `draft`, `pending_review`, `active`, `hidden`, `removed` |
| `order_status` | `pending_payment`, `paid`, `partially_fulfilled`, `fulfilled`, `cancelled`, `refunded` |
| `sub_order_status` | `processing`, `shipped`, `delivered`, `cancelled`, `refunded` |
| `payment_status` | `initiated`, `succeeded`, `failed`, `refunded` |
| `payout_status` | `requested`, `approved`, `paid`, `rejected` |
| `ledger_type` | `credit`, `debit` |
| `coupon_type` | `percent`, `fixed` |

See the SQL migration for exact columns, constraints, triggers, and RLS policies.
