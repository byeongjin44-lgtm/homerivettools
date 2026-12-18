import { OPENING_SQ_FT, SQ_FT_PER_CU_YD_PER_INCH } from "@/lib/calc/common";
import {
  CONCRETE_BAG_YIELD_CU_FT,
  DECK_BOARD_WIDTH_IN,
  FLOORING_WASTE_PCT,
  GRAVEL_TONS_PER_CU_YD,
  PAINT_SQ_FT_PER_GALLON,
  TILE_WASTE_PCT,
} from "@/lib/calc/formulas";
import type { ToolCategory } from "@/lib/site-config";

/**
 * Short buying advice per category. Every figure is imported from the formula code, and the text
 * describes only what those formulas do (see src/lib/calc/formulas.ts).
 */
export const CATEGORY_GUIDANCE: Record<ToolCategory, string[]> = {
  "Walls & Floors": [
    `For paint and wallpaper, measure the length and width of the room and the wall height. The calculators work out the wall area from the perimeter, take off ${OPENING_SQ_FT} sq ft for each door and window, and divide by the coverage. Paint defaults to ${PAINT_SQ_FT_PER_GALLON} sq ft per gallon per coat, the low end of the Sherwin-Williams range, so you are less likely to run short; the most common mistake is forgetting that two coats need twice the paint.`,
    `For tile and flooring, measure the floor and read the square feet per box printed on the carton. Tile adds ${TILE_WASTE_PCT}% for cuts and breakage, flooring adds ${FLOORING_WASTE_PCT.straight}% for a straight layout or ${FLOORING_WASTE_PCT.diagonal}% for a diagonal one, and both round up to whole boxes. Buying the bare floor area with no extra is the mistake that most often means a second order from a different batch.`,
    "Wallpaper yield depends on the pattern repeat: the larger the repeat, the less usable paper each roll gives, so enter the repeat from the label. Yields are quoted per single roll, but most wallpaper is sold in double rolls, so the calculator shows both.",
  ],
  "Concrete & Landscaping": [
    `For a concrete slab or pad, measure the length and width in feet and the thickness in inches. The calculator turns that into cubic feet and cubic yards, then into bags using the Quikrete yield for each bag size — about ${CONCRETE_BAG_YIELD_CU_FT[80]} cu ft for an 80 lb bag. It adds no extra by default; enter your own percentage if your base is uneven.`,
    `Mulch, soil, gravel and sand all use the same rule: one cubic yard covers ${SQ_FT_PER_CU_YD_PER_INCH} sq ft one inch deep. Depth is where most estimates go wrong, because going from 2 to 3 inches needs half as much material again. Gravel is often sold by the ton, so the calculator converts at ${GRAVEL_TONS_PER_CU_YD} tons per cubic yard by default — ask your supplier for the weight of the stone you are buying and type it in.`,
  ],
  "Deck & Insulation": [
    `The deck board calculator counts surface boards only. Measure the deck in both directions, then enter the actual board width, not the nominal one: a "6 in" board is often ${DECK_BOARD_WIDTH_IN} in wide. It divides the width of the deck by the board width plus the 3/16 in gap Trex recommends, rounds up to whole rows, and multiplies by the boards needed to cover each row's length.`,
    "For insulation, enter the area, the R-value you are aiming for and the R-value per inch printed on the product. Thickness is the target R-value divided by the R-value per inch, and packages are the area divided by the coverage per package, rounded up. Different products give very different R-values per inch, so always use the figure on the package.",
  ],
  Measuring: [
    "Most material estimates start with square footage. Measure in feet; if a measurement is in inches, divide it by 12 first. The square footage calculator handles rectangles, triangles and circles and shows the result in sq ft, sq yd and square meters.",
    "For an L-shaped or irregular space, sketch it, split it into rectangles and triangles that do not overlap, find each area and add them up. Measuring each wall or edge twice is the cheapest way to avoid an expensive mistake.",
  ],
};
