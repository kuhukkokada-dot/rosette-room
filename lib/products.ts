export type Category = 'tops' | 'skirts' | 'knitwear' | 'outerwear' | 'lounge' | 'accessories' | 'denim'
export type Colour = { name: string; hex: string; filter?: string }
export type Product = {
  slug: string
  name: string
  price: number
  was?: number
  category: Category
  image: string
  w: number
  h: number
  blurb: string
  description: string
  material: string
  care: string
  fit: string
  sizes: string[]
  soldOut?: string[]
  colours: Colour[]
  badge?: 'New' | 'Bestseller' | 'Last few'
  /** Higher is newer. */
  added: number
  /** Demo units sold, used by the bestselling sort. */
  sold: number
}

const XS = ['XS', 'S', 'M', 'L', 'XL']
// Colourways are graded from the original photograph so one cut-out serves every swatch.
const ivory: Colour = { name: 'Ivory', hex: '#F7F1E6', filter: 'saturate(.22) sepia(.12) brightness(1.05)' }
const mauve: Colour = { name: 'Dusty mauve', hex: '#C79DAD', filter: 'saturate(1.25) hue-rotate(-14deg) brightness(.86)' }
const rose: Colour = { name: 'Deep rose', hex: '#D98CA1', filter: 'saturate(1.9) brightness(.93)' }
const petal: Colour = { name: 'Petal', hex: '#F1CFD8', filter: 'sepia(.45) saturate(1.5) hue-rotate(-52deg) brightness(1.01)' }
const butter: Colour = { name: 'Butter', hex: '#F3E9B5', filter: 'sepia(.5) saturate(1.45) hue-rotate(8deg) brightness(1.02)' }
const img = (n: string) => `/images/rack/${n}.png`

export const products: Product[] = [
  { slug: 'sweetheart-ribbon-top', name: 'Sweetheart Ribbon Top', price: 1890, category: 'tops', image: img('sweetheart-ribbon'), w: 900, h: 985, badge: 'Bestseller', added: 18, sold: 412,
    blurb: 'Ribbed, off the shoulder, with a lace fold and one small bow.', description: 'A fold of floral lace runs along the neckline and meets at a satin bow. The sleeves flare just past the wrist, so they show under a coat. Slim straps keep everything where it should be.',
    material: '94% ribbed modal, 6% elastane. Cotton-blend lace.', care: 'Cold hand wash. Dry flat, bow untied.', fit: 'Close through the body, flared sleeve', sizes: XS, colours: [{ name: 'Rosewood', hex: '#DDAFAF' }, ivory, mauve] },
  { slug: 'ribbon-detail-corset', name: 'Ribbon Detail Corset', price: 2690, category: 'tops', image: img('ribbon-corset'), w: 862, h: 1000, badge: 'New', added: 24, sold: 288,
    blurb: 'Rosebud cotton, tiers of lace, and satin ribbon laced all the way down.', description: 'Printed with tiny rosebuds and laced with satin ribbon you can pull as snug or as soft as you like. Sheer cap sleeves, a ruffled hem and light boning that bends when you do.',
    material: '100% cotton body, polyester satin ribbon, flexible boning.', care: 'Hand wash. Remove the ribbon first and press it cool.', fit: 'Fitted, adjustable lacing', sizes: XS, soldOut: ['XL'], colours: [{ name: 'Rosebud', hex: '#F1DCDD' }, rose, ivory] },
  { slug: 'love-letter-knit', name: 'Love Letter Knit', price: 2990, category: 'knitwear', image: img('love-letter'), w: 900, h: 985, badge: 'Bestseller', added: 15, sold: 501,
    blurb: 'Cream cable knit with a satin ribbon threaded through the collar.', description: 'Cables, bobbles and a wide fold-over collar threaded with pink satin. Wear it off both shoulders or pull it up when it gets cold. The ribbon comes out for washing.',
    material: '60% cotton, 40% acrylic. Polyester satin ribbon.', care: 'Hand wash cold. Dry flat, never hang wet.', fit: 'Relaxed, blouson sleeve', sizes: ['S', 'M', 'L'], colours: [{ name: 'Clotted cream', hex: '#F2E7D3' }, petal, butter] },
  { slug: 'sugar-dot-baby-tee', name: 'Sugar Dot Baby Tee', price: 1290, category: 'tops', image: img('sugar-dot'), w: 843, h: 1000, badge: 'Bestseller', added: 9, sold: 634,
    blurb: 'Flocked polka dots, lace edges, ruched sides.', description: 'Raised white dots on soft pink jersey, with scalloped lace at the neck, sleeves and hem. Ruching at the sides means it moves with you instead of riding up.',
    material: '95% cotton, 5% elastane. Flocked dots.', care: 'Machine wash cold, inside out.', fit: 'Fitted, hip length', sizes: XS, colours: [{ name: 'Sugar pink', hex: '#EFB3C2' }, mauve, ivory] },
  { slug: 'pirouette-off-shoulder-top', name: 'Pirouette Off-Shoulder Top', price: 2290, category: 'tops', image: img('pirouette'), w: 842, h: 1000, badge: 'New', added: 23, sold: 197,
    blurb: 'Crinkled jacquard, bell sleeves and a long satin sash.', description: 'A draped neckline, shimmering blossom jacquard and sleeves made for turning around in. The satin sash ties at the side and trails as long as you let it.',
    material: '78% viscose, 22% polyester jacquard.', care: 'Hand wash. Steam, do not iron.', fit: 'Ruched waist, wide sleeve', sizes: XS, colours: [{ name: 'Ballet pink', hex: '#F0D5D7' }, rose, ivory] },
  { slug: 'milkmaid-ruffle-top', name: 'Milkmaid Ruffle Top', price: 1690, category: 'tops', image: img('milkmaid'), w: 900, h: 934, added: 12, sold: 344,
    blurb: 'Puff sleeves, a gathered inset and pearl-finish buttons.', description: 'Two tops in one: soft pink jersey over a gathered white cotton panel. Six pearl-finish buttons down the front and a ruffle that peeks out over a skirt.',
    material: '92% cotton, 8% elastane. Cotton voile trim.', care: 'Machine wash cold in a bag.', fit: 'Fitted, puff sleeve', sizes: XS, colours: [{ name: 'Milk pink', hex: '#F4E3E6' }, rose, butter] },
  { slug: 'first-snow-knit', name: 'First Snow Knit', price: 2790, category: 'knitwear', image: img('first-snow'), w: 838, h: 1000, badge: 'Last few', added: 20, sold: 266,
    blurb: 'Fine cable knit with a cloud of faux fur and a dusty bow.', description: 'A square neckline trimmed in very soft faux fur, finished with a dusty pink velvet bow. The knit is fine enough to layer under a jacket.',
    material: '70% viscose, 30% nylon. Faux fur trim.', care: 'Hand wash. Brush the trim when dry.', fit: 'Close, long sleeve', sizes: ['XS', 'S', 'M', 'L'], soldOut: ['XS'], colours: [{ name: 'Snow', hex: '#FAF8F6' }, petal, butter] },
  { slug: 'rosette-lace-blouse', name: 'Rosette Lace Blouse', price: 2190, category: 'tops', image: img('rosette-lace'), w: 832, h: 1000, badge: 'New', added: 22, sold: 231,
    blurb: 'Pintucks, puff sleeves and a panel of rosette lace.', description: 'The piece the shop is named for. Rosette lace shows at the neck and down the open front, held by a narrow ribbon tie. Pintucks shape the waist without squeezing it.',
    material: '100% cotton poplin, cotton lace.', care: 'Machine wash cold in a bag. Warm iron.', fit: 'Shaped waist, puff sleeve', sizes: XS, colours: [{ name: 'Powder pink', hex: '#F5DADC' }, ivory, rose] },
  { slug: 'velvet-keepsake-top', name: 'Velvet Keepsake Top', price: 1790, category: 'tops', image: img('velvet-keepsake'), w: 900, h: 978, added: 7, sold: 178,
    blurb: 'Crushed velour, crochet lace and a tiny heart clasp.', description: 'It looks like something you found at the back of a very good vintage shop. Powdery velour, an empire line picked out in lace, and a silver clasp shaped like two hearts.',
    material: '90% polyester velour, 10% elastane.', care: 'Hand wash cold. Dry flat.', fit: 'Empire line, easy body', sizes: ['S', 'M', 'L', 'XL'], colours: [{ name: 'Antique rose', hex: '#DCC8C3' }, mauve] },
  { slug: 'petit-fleur-layered-tee', name: 'Petit Fleur Layered Tee', price: 1390, category: 'tops', image: img('petit-fleur'), w: 885, h: 1000, added: 10, sold: 389,
    blurb: 'A ribbed henley with a floral cami already tucked inside.', description: 'The layered look, minus the layering. A ribbed pink henley is sewn over a ditsy floral cami, so the lace edge and hem always sit exactly right.',
    material: '95% cotton rib, 5% elastane.', care: 'Machine wash cold.', fit: 'Fitted, short sleeve', sizes: XS, colours: [{ name: 'Tea rose', hex: '#E9D6D7' }, rose, ivory] },
  { slug: 'ballerina-cable-top', name: 'Ballerina Cable Top', price: 2090, category: 'knitwear', image: img('cable-ballerina'), w: 734, h: 1000, badge: 'New', added: 21, sold: 156,
    blurb: 'Fold-over ribbed collar, laced with ballet ribbon.', description: 'A sculpted knit with a deep folded collar, two pearl buttons and pale pink lacing borrowed from a pointe shoe. Pair it with a very small skirt.',
    material: '52% viscose, 28% polyester, 20% nylon.', care: 'Hand wash cold. Dry flat.', fit: 'Contoured, off the shoulder', sizes: ['XS', 'S', 'M', 'L'], colours: [{ name: 'Swan white', hex: '#F8F6F3' }, petal, butter] },
  { slug: 'rehearsal-wrap-top', name: 'Rehearsal Layered Top', price: 1990, category: 'tops', image: img('rehearsal'), w: 900, h: 829, badge: 'New', added: 25, sold: 122,
    blurb: 'A slouchy cream layer over a striped pink halter.', description: 'Made for the walk home from class. The batwing layer is cut wide and gathered at the waist over a striped halter that shows at the neck and hem.',
    material: '68% modal, 27% cotton, 5% elastane.', care: 'Machine wash cold, gentle.', fit: 'Batwing, gathered waist', sizes: ['XS', 'S', 'M', 'L'], colours: [{ name: 'Cream and pink', hex: '#F3EFE8' }, butter] },
  { slug: 'big-bow-cami', name: 'Big Bow Cami', price: 1490, category: 'tops', image: img('big-bow'), w: 611, h: 1000, badge: 'Bestseller', added: 11, sold: 447,
    blurb: 'Printed satin with one gloriously oversized bow.', description: 'A swingy little camisole in heart-spotted satin with lace at the hem and a bow that takes up most of the front. The bow is stitched down, so it stays perfect.',
    material: '100% polyester satin, lace trim.', care: 'Hand wash. Cool iron on reverse.', fit: 'Swing, adjustable straps', sizes: XS, colours: [{ name: 'Candy heart', hex: '#EFB9C2' }, mauve] },
  { slug: 'pretty-in-pink-puffer', name: 'Pretty in Pink Puffer', price: 4490, was: 4990, category: 'outerwear', image: img('puffer'), w: 900, h: 882, badge: 'Bestseller', added: 14, sold: 398,
    blurb: 'Cropped, glossy and trimmed with faux fur.', description: 'A nipped waist, two deep pockets and a hood edged in faux fur that comes off when you want it plainer. Warm enough for a hill station, cropped enough for a mini skirt.',
    material: 'Recycled nylon shell and fill. Faux fur trim.', care: 'Machine wash cold, tumble dry low.', fit: 'Cropped, nipped waist', sizes: XS, colours: [{ name: 'Powder pink', hex: '#EBCFD0' }, ivory, mauve] },
  { slug: 'sugarplum-quilted-jacket', name: 'Sugarplum Quilted Jacket', price: 3790, category: 'outerwear', image: img('quilted'), w: 900, h: 760, badge: 'New', added: 26, sold: 141,
    blurb: 'Cloud quilting, ruffled edges and four little ties.', description: 'Like wearing the nicest quilt in the house. Washed cotton, scalloped quilting and a cream ruffle that runs around the neck and hem. It fastens with four bows.',
    material: '100% washed cotton, light recycled fill.', care: 'Machine wash cold. Dry flat.', fit: 'Boxy, balloon sleeve', sizes: ['S', 'M', 'L'], colours: [{ name: 'Sugarplum', hex: '#E8CCC8' }, ivory, mauve] },
  { slug: 'cloud-nine-knit', name: 'Cloud Nine Slouchy Knit', price: 2890, category: 'knitwear', image: img('cloud-nine'), w: 900, h: 993, added: 8, sold: 302,
    blurb: 'A deep ribbed collar and very good sleeves.', description: 'Slouchy in the sleeve, neat at the hem. The wide ribbed collar sits off the shoulders and stays there. Best with bare collarbones and one pearl necklace.',
    material: '55% cotton, 45% recycled polyamide.', care: 'Hand wash cold. Dry flat.', fit: 'Slouchy, cropped hem', sizes: ['S', 'M', 'L'], colours: [{ name: 'Oat milk', hex: '#E9E1CC' }, petal] },
  { slug: 'sunday-morning-shrug', name: 'Sunday Morning Shrug', price: 1890, category: 'knitwear', image: img('shrug'), w: 643, h: 1000, added: 13, sold: 219,
    blurb: 'A wrapped mohair-feel layer with lace underneath.', description: 'Soft, a little sheer and wrapped to one side, with lace showing where it opens. The extra-long sleeves are meant to be bunched up.',
    material: '40% acrylic, 35% nylon, 25% viscose.', care: 'Hand wash cold. Store folded.', fit: 'Wrapped, extra-long sleeve', sizes: ['XS', 'S', 'M', 'L'], colours: [{ name: 'Dove', hex: '#CFCDCC' }, petal] },
  { slug: 'ballet-slipper-mini-skirt', name: 'Ballet Slipper Mini Skirt', price: 1790, category: 'skirts', image: img('slipper-skirt'), w: 900, h: 552, badge: 'Bestseller', added: 16, sold: 521,
    blurb: 'Crinkled satin on a soft fold-over waistband.', description: 'A bouncy satin skirt on a jersey waistband, with a drawstring that ties in a bow. Fully lined, with built-in shorts, so you can actually sit down.',
    material: '100% polyester satin, cotton jersey band.', care: 'Machine wash cold in a bag.', fit: 'Low waist, flared', sizes: XS, colours: [{ name: 'Slipper pink', hex: '#E3CDD3' }, rose, ivory] },
  { slug: 'black-swan-mini-skirt', name: 'Black Swan Mini Skirt', price: 1690, category: 'skirts', image: img('swan-skirt'), w: 900, h: 505, added: 6, sold: 367,
    blurb: 'Four sharp pleats and a clean waist.', description: 'Every pink wardrobe needs one black skirt. Matte suiting with a flat yoke, crisp box pleats, a hidden zip and built-in shorts.',
    material: '64% polyester, 32% viscose, 4% elastane.', care: 'Machine wash cold. Warm iron the pleats.', fit: 'Mid waist, box pleat', sizes: XS, colours: [{ name: 'Ink', hex: '#26242A' }] },
  { slug: 'backstage-flared-jeans', name: 'Backstage Flared Jeans', price: 2790, category: 'denim', image: img('jeans'), w: 339, h: 1000, added: 5, sold: 276,
    blurb: 'A worn-in wash with a proper flare.', description: 'Low on the hip, straight to the knee, then out over your shoes. The wash is already faded in the right places.',
    material: '98% cotton, 2% elastane.', care: 'Wash rarely, cold, inside out.', fit: 'Low rise, long flare', sizes: ['24', '26', '28', '30', '32'], colours: [{ name: 'Vintage blue', hex: '#64798B' }, { name: 'Washed grey', hex: '#7D7F84', filter: 'saturate(.15) brightness(1.08)' }] },
  { slug: 'blush-lounge-pants', name: 'Blush Lounge Pants', price: 1990, category: 'lounge', image: img('lounge'), w: 381, h: 1000, badge: 'New', added: 19, sold: 333,
    blurb: 'Fold the waist down, tie the string, stay home.', description: 'Brushed jersey with a fold-over waistband and a kick flare. Soft enough to sleep in, and good-looking enough to answer the door.',
    material: '66% cotton, 30% modal, 4% elastane.', care: 'Machine wash cold.', fit: 'Fold-over waist, kick flare', sizes: XS, colours: [{ name: 'Blush oat', hex: '#D5C6BA' }, petal] },
  { slug: 'satin-rosette-bow', name: 'Satin Rosette Bow', price: 590, category: 'accessories', image: img('satin-bow'), w: 900, h: 921, badge: 'New', added: 17, sold: 588,
    blurb: 'A generous satin bow on a snap clip.', description: 'Clip it to a half-up style, a bag strap or a present. Pleated by hand, with tails cut on the diagonal.',
    material: 'Polyester satin, steel clip.', care: 'Steam to refresh.', fit: 'About 14 cm wide', sizes: ['One size'], colours: [{ name: 'Rose satin', hex: '#E3A3B4' }, ivory] },
  { slug: 'pearl-heart-choker', name: 'Pearl Heart Choker', price: 990, category: 'accessories', image: img('pearl-choker'), w: 900, h: 975, badge: 'Bestseller', added: 4, sold: 476,
    blurb: 'Glass pearls and one small golden heart.', description: 'Forty-three glass pearls, knotted one at a time, meeting at a warm gold heart. It sits right at the collarbone and goes with everything here.',
    material: 'Glass pearl, gold-tone brass.', care: 'Keep dry. Store flat.', fit: '36 cm plus 5 cm extender', sizes: ['One size'], colours: [{ name: 'Pearl and gold', hex: '#F2E3D9' }] },
  { slug: 'encore-bow-earrings', name: 'Encore Bow Earrings', price: 790, category: 'accessories', image: img('bow-earrings'), w: 900, h: 456, added: 3, sold: 254,
    blurb: 'Satin bows with three graduated pearls.', description: 'Little satin bows that finish in a drop of pearls. Light enough to forget about until someone compliments them.',
    material: 'Satin, glass pearl, sterling silver posts.', care: 'Keep dry. Wipe the posts clean.', fit: 'About 4 cm drop', sizes: ['One size'], colours: [{ name: 'Rose satin', hex: '#E8B3C1' }, ivory] },
]

export const bySlug = (slug: string) => products.find((p) => p.slug === slug)
export const pick = (...slugs: string[]) => slugs.map((s) => bySlug(s)!).filter(Boolean)

/** Navigation groups map to one or more catalogue categories. */
export const groups: Record<string, { label: string; cats: Category[]; line: string }> = {
  tops: { label: 'Tops', cats: ['tops'], line: 'Lace, ribbon, puff sleeves and one very big bow.' },
  bottoms: { label: 'Bottoms', cats: ['skirts', 'denim', 'lounge'], line: 'Mini skirts, flares and pants for staying in.' },
  skirts: { label: 'Skirts', cats: ['skirts'], line: 'Small, swishy and secretly shorts.' },
  knitwear: { label: 'Knitwear', cats: ['knitwear'], line: 'Cables, collars and sleeves to hide your hands in.' },
  outerwear: { label: 'Outerwear', cats: ['outerwear'], line: 'Coats that count as the outfit.' },
  lounge: { label: 'Lounge', cats: ['lounge'], line: 'For slow mornings and cancelled plans.' },
  accessories: { label: 'Accessories', cats: ['accessories'], line: 'Bows, pearls and finishing touches.' },
}

export const related = (p: Product, n = 4) => {
  const cat = products.filter((q) => q.slug !== p.slug && q.category !== p.category).sort((a, b) => b.sold - a.sold)
  const same = products.filter((q) => q.slug !== p.slug && q.category === p.category).sort((a, b) => b.sold - a.sold)
  return [...same.slice(0, 2), ...cat].slice(0, n)
}

export type Look = { id: string; image: string; w: number; h: number; title: string; caption: string; pieces: string[] }
const ed = (n: string) => `/images/editorial/${n}.jpg`
export const looks: Look[] = [
  { id: 'lace', image: ed('a-little-lace'), w: 1500, h: 1050, title: 'A little lace never hurt.', caption: 'A laced corset with your oldest jeans.', pieces: ['ribbon-detail-corset', 'backstage-flared-jeans', 'satin-rosette-bow'] },
  { id: 'pink', image: ed('meet-me-in-pink'), w: 1100, h: 1400, title: 'Meet me in pink.', caption: 'Rib, satin and pearls, all one shade.', pieces: ['sweetheart-ribbon-top', 'ballet-slipper-mini-skirt', 'pearl-heart-choker'] },
  { id: 'dressed', image: ed('getting-dressed'), w: 1500, h: 1050, title: 'The art of getting dressed.', caption: 'Start with dots. Finish with a puffer.', pieces: ['pretty-in-pink-puffer', 'sugar-dot-baby-tee', 'backstage-flared-jeans'] },
  { id: 'sweet', image: ed('sweet-things'), w: 1100, h: 1400, title: 'Sweet things for everyday.', caption: 'The knit you never take off.', pieces: ['love-letter-knit', 'blush-lounge-pants'] },
  { id: 'snow', image: ed('first-snow'), w: 1100, h: 1400, title: 'White swan, black swan.', caption: 'Faux fur at the neck, pleats at the knee.', pieces: ['first-snow-knit', 'black-swan-mini-skirt', 'encore-bow-earrings'] },
  { id: 'after', image: ed('after-class'), w: 1200, h: 1200, title: 'Bows after dark.', caption: 'One big bow, one gold heart.', pieces: ['big-bow-cami', 'ballet-slipper-mini-skirt', 'pearl-heart-choker'] },
]
