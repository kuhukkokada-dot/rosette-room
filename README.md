# Rosette Room

*Dressed in a little daydream.*

Rosette Room is a fictional coquette fashion boutique: part online shop, part Renaissance painting, part Pinterest board. You arrive through a fairytale tea party, browse clothes on a rail you can drag, and flick through a lookbook hosted by a lady clutching her pearls.

It is a front-end design project. The brand, products and prices are invented, and nothing is really for sale.

![A bunny at a tea party in front of a fairytale castle](docs/screenshots/film.jpg)

## Highlights

**An opening film you control.** Scrolling moves a six-second film forwards and backwards, frame by frame, as a bunny crosses the tea table. The scene then lifts away into the clouds to reveal the shop.

**A clothing rack you can drag.** Each garment hangs from its own hanger, slides along a gold rail and swings as it moves. Pick one to see its swing tag, sizes and price.

![The draggable clothing rack with a selected corset](docs/screenshots/rack.jpg)

**A lookbook with opinions.** Eight outfits appear one at a time with hand-drawn arrows and handwritten prices. Hover over a piece and the lady gasps, "Mon Dieu! I must have it!" You can buy a single garment or the entire look.

![A complete outfit with hand-drawn labels, and a Renaissance lady reaching for it](docs/screenshots/lookbook.jpg)

**A satin bow cursor.** It trails the mouse, leaves a little fairy dust, and changes colour to suit whatever is underneath it.

**A whole shop to wander through**

- 24 products with category and size filters, sorting and search
- Product pages with colours, sizes, care notes and related pieces
- A wishlist and shopping bag that are still there after a refresh
- Coupon codes, a free-shipping progress bar and a PIN code delivery estimate
- A five-step demo checkout with an order confirmation

![The homepage, with two painted angels looking up at an outfit](docs/screenshots/home.jpg)

## Run it on your computer

You need [Node.js](https://nodejs.org) 20.9 or newer.

```bash
git clone https://github.com/kuhukkokada-dot/rosette-room.git
cd rosette-room
npm install
npm run dev
```

Then open [http://localhost:3100](http://localhost:3100). No accounts, keys or database are needed.

| Command | What it does |
| --- | --- |
| `npm run dev` | Starts the site for development on port 3100 |
| `npm run build` | Builds the production version |
| `npm run start` | Serves that build on port 3101 |
| `npm run typecheck` | Checks the TypeScript |

Try the coupon code `LOVELETTER` in the bag for 10% off.

## Built with

- [Next.js](https://nextjs.org) (App Router), React and TypeScript
- [Tailwind CSS](https://tailwindcss.com) v4
- [GSAP](https://gsap.com) and ScrollTrigger for animation, with [Lenis](https://lenis.darkroom.engineering) for smooth scrolling
- [Zustand](https://zustand.docs.pmnd.rs) for the bag and wishlist, saved in the browser's local storage
- CSS 3D transforms for the rack, and a canvas for the film

## Where things are

```text
app/                 Pages, layout and global styles
components/
  intro/             The scroll-controlled film
  home/              Homepage sections
  rack/              The clothing rack
  lookbook/          The lookbook scene and outfit window
  shop/              Catalogue, product page, bag and checkout
  cursor/            The satin bow cursor
  layout/, ui/       Navigation, footer and shared pieces
lib/
  products.ts        The product catalogue
  outfits.ts         The lookbook outfits
  spreads.ts         Garment and arrow positions in the lookbook
  store.ts           Bag, wishlist, coupons and shipping
public/              Images and film frames
tools/               Python scripts used to prepare the artwork
```

To change a product, name or price, start with `lib/products.ts`.

The scripts in `tools/` need raw artwork that is not in this repository. You don't need them to run the site.

## Accessibility and devices

The layout adapts to phones, tablets and desktops. If a visitor has asked their device to reduce motion, the film becomes a still picture and the cursor drops its sparkles. The bow cursor stays off on touch-only devices.

The site has been tested in a Chromium-based browser, but not yet in Safari, Firefox or on a physical phone.

## Please note

- **The checkout is a demo.** No payment is taken and nothing is shipped. Please don't enter real details.
- **Image rights.** The hero angels and many of the clouds are adapted from public-domain works at The Metropolitan Museum of Art: Guido Reni's *The Immaculate Conception* and Giovanni Battista Tiepolo's *Allegory of the Planets and Continents*. Other artwork and garment photos were gathered as references, and their rights have not been confirmed. Please don't reuse the images, or use them commercially, without checking first.
