# Bike Shop – React Web App

A single-page web application for a bicycle store, built with **React 19**, **React Router 7** and **Vite**. It covers the full customer journey (browsing, comparing, choosing a bike, booking a service and checking out) together with an administration area for products, orders, promotions and content.

This is a **front-end project**: there is no back-end server. Product, store and article data come from local JavaScript modules, and user actions (cart, wishlist, comparison, reviews, bookings) are saved in the browser with `localStorage`, so the app behaves like a real store without a database.

---

## Table of contents

1. [Features](#features)
2. [Tech stack](#tech-stack)
3. [Getting started](#getting-started)
4. [Project structure](#project-structure)
5. [Routes](#routes)
6. [How data is handled](#how-data-is-handled)
7. [Implementation notes](#implementation-notes)
8. [Roadmap](#roadmap)
9. [Team](#team)

---

## Features

### Shopping
- **Home page** with banners, featured categories, articles from the journal and a "recently viewed" section (the last 4 bikes the user opened, with a button to clear the history).
- **Shop** with keyword search over bike names and descriptions, category filters through the URL, price filtering, sorting by name and price, product counts per category, and average review scores on each product card.
- **Product detail** with an image gallery, quantity selector, technical specifications, related bikes from the same category, wishlist button and customer reviews.
- **Reviews**: customers rate bikes from 1 to 5 stars and leave a comment; the page shows the average score and can filter reviews by star count.
- **Wishlist**: save bikes, add them to the cart directly from the wishlist, and clear the list after a confirmation.
- **Comparison**: compare up to 3 bikes side by side by specification, with the cheapest bike highlighted and an "add to cart" button in the table.
- **Cart and checkout** with an order success page.

### Advice and services
- **Bike advisor**: suggests a bike type from the rider's purpose and filters suitable models within a chosen budget.
- **Store locator**: lists every branch with its address and opening hours, shows whether each store is open right now based on the current time, and offers call and map links; stores can be filtered by area.
- **Service booking**: book a maintenance appointment by choosing a service, branch, date and time slot. The form validates required fields and the phone number, disables time slots already booked at the same branch on the same day, and lets the customer view and cancel their appointments. Opening the page from a store pre-selects that branch.
- **Journal**: articles with search and links to the advisor page; unknown article IDs show a 404 page instead of a wrong article.
- **Information pages**: about, FAQ, shipping policy, returns and warranty, contact.

### Administration (`/admin`)
- Dashboard and reports.
- Product, category and inventory management.
- Order list and order detail.
- Promotions (campaigns, discounted products, vouchers).
- User management and journal management.

---

## Tech stack

| Area | Technology |
|---|---|
| UI library | React 19 (function components, hooks) |
| Routing | React Router 7 (`react-router-dom`) |
| Build tool | Vite 8 |
| Language | JavaScript (ES modules), JSX |
| Styling | CSS |
| Persistence | Browser `localStorage` |
| Code quality | ESLint with React Hooks rules |
| Version control | Git and GitHub, feature branches and pull requests |

---

## Getting started

### Prerequisites
- **Node.js 20** or newer
- npm

### Run locally
```bash
git clone https://github.com/Lam-Gia-Bao/FrontEnd_AppBanXeDap.git
cd FrontEnd_AppBanXeDap
npm install
npm run dev
```
Then open the address printed by Vite (usually `http://localhost:5173`).

### Other scripts
| Command | Description |
|---|---|
| `npm run build` | Build an optimized production bundle into `dist/` |
| `npm run preview` | Serve the production build locally |
| `npm run lint` | Run ESLint |

---

## Project structure

```
FrontEnd_AppBanXeDap/
├── public/
│   └── images/products/      # Product photos
├── src/
│   ├── assets/banners/       # Home page banners
│   ├── components/           # Shared UI: Header, Footer, ProductReviews, ProductPrice,
│   │                         # ProductRating, CartToast, FeedbackBar
│   ├── data/                 # Mock data: bikes, stores, reviews, promotions, admin data
│   ├── pages/                # One component per route (Shop, ProductDetail, Compare, ...)
│   ├── App.jsx               # Route table and layout
│   ├── main.jsx              # Entry point
│   └── index.css, App.css    # Global styles
├── index.html
├── vite.config.js
└── package.json
```

---

## Routes

| Path | Page |
|---|---|
| `/` | Home |
| `/shop` | Shop (supports query parameters for category and search) |
| `/categories` | All categories |
| `/product/:id` | Product detail |
| `/compare` | Product comparison |
| `/wishlist` | Wishlist |
| `/advisor` | Bike advisor |
| `/stores` | Store locator |
| `/service` | Service booking |
| `/journal`, `/journal/:id` | Journal list and article |
| `/cart`, `/checkout`, `/checkout/success` | Cart and checkout |
| `/login`, `/register`, `/account`, `/account/orders`, `/account/password` | Account |
| `/about`, `/faq`, `/contact`, `/shipping-policy`, `/returns-warranty` | Information pages |
| `/admin/...` | Administration area |
| `*` | 404 page |

---

## How data is handled

| Data | Source | Storage key |
|---|---|---|
| Bikes, specifications, images | `src/data/bikesData.js` | – |
| Stores and opening hours | `src/data/storesData.js` | – |
| Sample reviews and promotions | `src/data/reviewsData.js`, `src/data/promotions.js` | – |
| Cart | user actions | `bikeTrendCart` |
| Wishlist | user actions | `wishlistBikes` |
| Comparison list (max 3) | user actions | `compareBikes` |
| Recently viewed (last 4) | user actions | `recentBikes` |
| Reviews written by users | user actions | `bikeReviews_<productId>` |
| Service bookings | user actions | `serviceBookings` |

Because everything is stored in the browser, data is kept per device and is cleared when the browser storage is cleared.

---

## Implementation notes

- **Routing**: React Router handles every page on the client; product and article pages read their ID with `useParams`, and the shop reads its filters from the URL with `useSearchParams`, so filtered views can be bookmarked and shared.
- **State**: pages use React hooks (`useState`, `useEffect`, `useRef`, `useMemo`); saved data is loaded from `localStorage` when a page mounts and written back whenever it changes.
- **Form validation**: the booking and review forms trim input, reject empty fields, check the phone number format (10 digits starting with 0) and prevent double-booking of the same time slot.
- **Rendering safety**: all user text is rendered through JSX, which escapes HTML by default; the app does not use `dangerouslySetInnerHTML`.
- **State reset**: moving from one product to another resets the selected image and quantity, and destructive actions (such as clearing the wishlist) ask for confirmation.

---

## Roadmap

- Connect the app to a REST API and a real database.
- Add authentication and protect the `/admin` routes.
- Wrap `localStorage` access in a small helper with error handling.
- Add unit tests with Vitest and React Testing Library.

---

## Team

| Member | Main contributions |
|---|---|
| Lâm Gia Bảo ([@Lam-Gia-Bao](https://github.com/Lam-Gia-Bao)) | Project setup, administration area, authentication and account, categories, cart, checkout and information pages |
| Lương Hoàng Long ([@hl-205](https://github.com/hl-205)) | Home, shop, comparison, wishlist, bike advisor, store locator, service booking, journal and 404 pages; reviews and recently viewed items |

*Built as a university course project, Ho Chi Minh City, 2026.*
