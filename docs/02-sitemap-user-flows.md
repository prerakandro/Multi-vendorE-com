# Sitemap & User Flows

> Milestone 1 deliverable. Diagrams use Mermaid — they render on GitHub and in most
> Markdown viewers. Routes marked 🔒 require auth; 🧑‍💼 seller role; 🛡️ admin role.

## 1. Sitemap

```mermaid
graph TD
  Root["/ (Marketplace)"]

  subgraph Public / Buyer
    Home["/"]
    List["/products (listing + search + filters)"]
    PDP["/products/:slug (product detail)"]
    Cat["/category/:slug"]
    Cart["/cart"]
    Checkout["/checkout 🔒"]
    OrderOk["/checkout/success 🔒"]
    Login["/login"]
    Register["/register"]
    Forgot["/forgot-password"]
    Account["/account 🔒"]
    Addresses["/account/addresses 🔒"]
    Orders["/account/orders 🔒"]
    OrderDetail["/account/orders/:id 🔒"]
    BecomeSeller["/sell (apply) 🔒"]
  end

  subgraph Seller 🧑‍💼
    SDash["/seller (dashboard)"]
    SProducts["/seller/products"]
    SProductEdit["/seller/products/:id/edit"]
    SOrders["/seller/orders"]
    SEarnings["/seller/earnings"]
    SPayouts["/seller/payouts"]
    SSettings["/seller/settings"]
  end

  subgraph Admin 🛡️
    ADash["/admin (dashboard)"]
    ASellers["/admin/sellers"]
    ABuyers["/admin/buyers"]
    AProducts["/admin/products"]
    ACats["/admin/categories"]
    AOrders["/admin/orders"]
    ACommission["/admin/commission"]
    APayouts["/admin/payouts"]
    ACoupons["/admin/coupons"]
    ASettings["/admin/settings"]
  end

  Root --> Home --> List --> PDP
  Home --> Cat --> List
  PDP --> Cart --> Checkout --> OrderOk
  Home --> Login --> Register
  Login --> Forgot
  Account --> Addresses & Orders & BecomeSeller
  Orders --> OrderDetail
  BecomeSeller --> SDash
  SDash --> SProducts --> SProductEdit
  SDash --> SOrders & SEarnings & SPayouts & SSettings
  ADash --> ASellers & ABuyers & AProducts & ACats & AOrders & ACommission & APayouts & ACoupons & ASettings
```

## 2. Buyer — browse to delivered order

```mermaid
flowchart TD
  A[Land on homepage] --> B[Search / filter products]
  B --> C[Open product detail]
  C --> D{In stock?}
  D -- No --> C
  D -- Yes --> E[Add to cart]
  E --> F[Open cart]
  F --> G{Logged in?}
  G -- No --> H[Login / Register] --> I
  G -- Yes --> I[Checkout: pick address]
  I --> J[Apply coupon optional]
  J --> K[Pay]
  K --> L{Payment ok?}
  L -- No --> I
  L -- Yes --> M[Order created, split into sub-orders per seller]
  M --> N[Buyer sees order; each seller is notified]
  N --> O[Seller ships sub-order]
  O --> P[Buyer marks received / auto-delivered]
  P --> Q[Buyer can review delivered products]
```

## 3. Seller — apply, list, fulfill, get paid

```mermaid
flowchart TD
  A[Buyer opens /sell] --> B[Submit store application]
  B --> C[Status: pending]
  C --> D{Admin decision}
  D -- Reject --> E[Notified, can reapply]
  D -- Approve --> F[Seller role granted]
  F --> G[Create products in Supabase Storage + DB]
  G --> H{Needs review?}
  H -- Yes --> I[Admin approves product] --> J
  H -- No --> J[Product live]
  J --> K[Buyer orders -> sub-order to seller]
  K --> L[Seller updates status: processing/shipped/delivered]
  L --> M[On settle: ledger credit = price*qty*(1-commission)]
  M --> N[Seller requests payout of balance]
  N --> O{Admin approves}
  O -- Yes --> P[Marked paid; ledger entries settled]
  O -- No --> N
```

## 4. Admin — seller approval & payout

```mermaid
flowchart TD
  A[Admin dashboard] --> B[Review seller applications]
  B --> C{Approve?}
  C -- Yes --> D[Seller activated + notified]
  C -- No --> E[Rejected + reason]
  A --> F[Review payout requests]
  F --> G[Verify balance vs ledger]
  G --> H{Approve?}
  H -- Yes --> I[Mark paid, write payout + settle ledger]
  H -- No --> J[Reject with note]
  A --> K[Moderate products / categories / commission / settings]
```

## 5. Auth & role gating (high level)

```mermaid
flowchart LR
  R[Request] --> MW[Next.js middleware + Supabase session]
  MW --> Pub{Public route?}
  Pub -- Yes --> OK[Serve]
  Pub -- No --> Auth{Session valid?}
  Auth -- No --> Login[Redirect /login]
  Auth -- Yes --> Role{Role allows route?}
  Role -- No --> Deny[403 / redirect]
  Role -- Yes --> RLS[DB access filtered again by RLS]
  RLS --> OK
```

> **Defense in depth:** route gating in middleware is convenience; **RLS on every
> table is the real enforcement**, so a leaked anon key can never read another
> seller's or buyer's private rows.
