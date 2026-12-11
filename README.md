# J's Beauty Salon website

One-page site for **J's Beauty Salon** (Jodine Swartz): professional hair care and styling, appointments only, booked on WhatsApp **081 491 9771**.

Built by [Mr. H Digital](https://mrhdigital.co.za). It's plain static HTML, CSS and JS, with no build step. Any static host works (GitHub Pages, Netlify, cPanel).

## What's on the page

- **Hero**: the logo wordmark and "Healthy Hair, Beautiful You". Behind it, a live 3D ribbon of hair in the brand colours (plum-brown, rose, blush, gold).
- **Scroll story**: the hair starts wavy. As you scroll to the price list it straightens, a nod to the flat iron. Then it drifts aside and fades so the rest of the page stays easy to read.
- **Prices**: wash, blow and flat iron by length, plus treatments, Botox and trims.
- **Specials**: R50 for pensioners (indefinitely) and R50 for students (Thursdays).
- **Why J's**: the five promises from the flyer.
- **Meet Jodine**: her portrait in a gold arch, with a short intro in her voice.
- **Gallery**: salon photos that start as a fanned deck and spread out as you scroll (a swipeable strip on phones). Tap one to enlarge it.
- **Month-end promo**: "Bring a friend and pop a balloon". The balloons pop with confetti.
- **Booking form**: no backend. It opens WhatsApp with a message ready to send.
- **On phones**: a bottom dock (Prices, Specials, Gallery, Book) within thumb reach that highlights the section you're in. The gallery becomes a swipe strip, and every tap target is at least 44px.

## Editing

| To change… | Edit |
|---|---|
| A price | `index.html`, in the `#prices` section. Each row looks like `<span>Short Hair</span><i></i><b>R60</b>`. Also update the row's `data-service` label, which is what appears in the booking dropdown. |
| The WhatsApp number | `js/booking.js` (`NUMBER`, in international format, no `+`) **and** every `wa.me/` link and the displayed number in `index.html`. The tests check these all match. |
| Hide the balloon promo (outside month end) | Add `hidden` to `<section id="promo" …>` in `index.html`. Remove it to bring the promo back. |
| Gallery photos | Save as `images/gallery-<name>.webp` (800×1000, portrait), then copy a `<figure class="shot">` block in `#gallery`. Only use photos where clients are happy to appear. |
| Jodine's intro | `#meet` in `index.html`. |
| Specials | `#specials` in `index.html`. |
| Colours and fonts | The variables at the top of `css/styles.css` (`--rose`, `--plum`, `--gold`, …). |

The booking dropdown is built automatically from the price list and specials. You don't need to edit it separately.

## Motion and accessibility

- The 3D scene (`js/hair-scene.js`, three.js) only loads when WebGL is available and data saver is off.
- With **reduced motion** turned on, the hair renders as one still frame and nothing animates.
- The pause button in the hero stops the animation. It also pauses by itself when the tab is hidden.
- Without JavaScript, all content is visible, and the WhatsApp links still work.

## Tests

```sh
node --test tests/*.cjs
```

The tests check:
- the WhatsApp number (and that the outdated number printed on the old logo never appears);
- the booking message;
- that the prices match the flyer.

## Still to confirm with Jodine

- Salon address or area, and whether to show it.
- Opening hours, or days she takes bookings.
- Domain name.
- That the "Meet Jodine" intro sounds like her.
- More gallery photos, especially finished looks. Get clients' permission for any that show their faces.

## Credits and licences

- [three.js](https://threejs.org) r170: MIT, see `js/vendor/three.LICENSE.txt`.
- Fonts: Great Vibes, Cormorant Garamond and Jost. All are self-hosted from @fontsource under the SIL Open Font License, see `fonts/OFL.txt`.
- Logo and flyer content © J's Beauty Salon.
