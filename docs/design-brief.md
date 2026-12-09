# Tazki home: design brief for the live iftar centrepiece

## The one takeaway
**"Right now, iftar is happening in ___, and your dua travels with it."**
Everything on the screen serves that sentence or gets out of its way.

## What I learned (sources)
- GitHub globe (how-we-built-the-github-globe): land as a field of small dots, not textures or fills. A soft halo sphere behind the globe, tilted toward the top-left. Arcs only for real events, with draw-in and fade. Detail on hover, not on screen. Easing of 6% per frame.
- Stripe globe (stripe.com/blog/globe): they removed borders for the hero. Subtle twinkling dots, thin arcs (0.5px tubes) that draw in over 2.5s. No labels on the hero. Animation stops off screen.
- NN/g visual hierarchy: decide the takeaway before styling. At most 2 large elements and 3 type sizes. Contrast is relative: "if everything is contrasted, nothing stands out". Removing elements beats adding emphasis. Squint test.
- NN/g complex apps: staged disclosure. Precise values only when an item is in focus.

## Decisions
1. **Hierarchy.** Large: the headline, which names the city where iftar is happening now, and the globe. Everything else is small and quiet. Three type sizes only.
2. **The globe follows the sunset.** It turns with the real Earth so the Maghrib line is always in view, a little right of centre. Movement is honest: the planet turning, not a decorative spin. You can drag it; it eases back after a few seconds.
3. **Land is a dot field.** Dots are warm and dim on the day side, darker at night, and **lit amber-gold along the Maghrib line**. The wave is visible in the land itself.
4. **Two data colours only.**
   - Gold, glowing: iftar is happening now (within 25 minutes after Maghrib).
   - Amber ring: Maghrib within the hour.
   - Cities that are fasting or past iftar get no mark (staged disclosure).
5. **Labels: three at most** on the globe: the newest iftar city and the next two. Everything else appears on tap.
6. **Halo:** one soft, thin halo, warm on the sunlit side. No neon ring and no mist.
7. **Arcs:** only real carries from the last few hours, thin, drawn in and then fading. Twelve at most.
8. **One readout under the globe:** "Iftar now in Lahore, Islamabad +3 · Next: Peshawar in 4 min". Tapping a city replaces it with that city's Maghrib and the duas carried there.
9. **Secondary:** the Give/Journey and Carry cards on the right, as in the approved mockup.
10. **Respect:** pause when off screen, honour reduced motion, and keep accessible text for everything the globe shows.
