import { bySlug, type Product } from './products'

/** Where a garment lies in the 3:4 flat-lay: centre, top and width in percent of the box. */
export type Laid = { slug: string; colour?: number; x: number; y: number; w: number; r?: number; z?: number }
export type Outfit = { id: string; name: string; laid: Laid[] }

const laid = (slug: string, x: number, y: number, w: number, r = 0, z = 1, colour = 0): Laid => ({ slug, x, y, w, r, z, colour })
export const outfits: Outfit[] = [
  { id: 'duchess', name: 'The Duchess Slips Out',
    laid: [laid('ribbon-detail-corset', 47, 1, 62, -2, 2), laid('ballet-slipper-mini-skirt', 51, 49, 74, 2, 1), laid('satin-rosette-bow', 80, 75, 30, 12, 3)] },
  { id: 'skating', name: 'Scandal at the Skating Pond',
    laid: [laid('pretty-in-pink-puffer', 33, 0, 64, -6, 1), laid('big-bow-cami', 70, 17, 35, 4, 3), laid('backstage-flared-jeans', 66, 50, 22, 2, 2)] },
  { id: 'contessa', name: 'Tea with the Contessa',
    laid: [laid('rosette-lace-blouse', 47, 6, 59, 2, 2), laid('ballet-slipper-mini-skirt', 50, 56, 72, -2, 1, 1), laid('pearl-heart-choker', 83, 1, 29, 10, 3)] },
  { id: 'swan', name: 'Swan, Interrupted',
    laid: [laid('first-snow-knit', 50, 2, 64, -2, 2), laid('black-swan-mini-skirt', 48, 53, 70, 2, 1), laid('encore-bow-earrings', 78, 83, 34, -6, 3)] },
  { id: 'letter', name: 'The Unanswered Letter',
    laid: [laid('love-letter-knit', 42, 0, 68, -3, 2), laid('blush-lounge-pants', 60, 41, 29, 3, 1), laid('satin-rosette-bow', 23, 66, 29, -12, 3, 1)] },
  { id: 'twirl', name: 'Exit, Twirling',
    laid: [laid('pirouette-off-shoulder-top', 50, 3, 64, 2, 2), laid('black-swan-mini-skirt', 49, 49, 68, -2, 1), laid('pearl-heart-choker', 18, 69, 29, -8, 3)] },
  { id: 'picnic', name: 'A Picnic, Allegedly',
    laid: [laid('sugarplum-quilted-jacket', 35, 1, 68, -5, 1), laid('sugar-dot-baby-tee', 69, 19, 42, 4, 3), laid('backstage-flared-jeans', 64, 50, 22, 1, 2, 1)] },
  { id: 'second-act', name: 'Second Act, in White',
    laid: [laid('ballerina-cable-top', 63, 2, 50, 3, 3), laid('ballet-slipper-mini-skirt', 58, 52, 70, -2, 2, 2), laid('sunday-morning-shrug', 23, 13, 41, -7, 1)] },
]
export const wear = (o: Outfit) => o.laid.map((l) => ({ ...l, p: bySlug(l.slug)! as Product }))
export const priceOf = (o: Outfit) => wear(o).reduce((n, l) => n + l.p.price, 0)
