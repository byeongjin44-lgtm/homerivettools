/**
 * Explanatory content for each calculator page. The "how it works" steps must describe exactly
 * what `src/lib/calc/formulas.ts` does — the worked example on each page is computed live from
 * the registry, so it can never drift from the formula.
 */
import { GRAVEL_TONS_PER_CU_YD, TILE_WASTE_PCT } from "@/lib/calc/formulas";
import { formatNumber, runCalculator } from "@/lib/calc/registry";

/** A quick-reference table. Every cell is computed from the calculator code at build time. */
export type QuickTable = {
  heading: string;
  intro: string;
  /** Header of the first column (the scenario). */
  rowHeader: string;
  rows: { label: string; input: Record<string, number | string> }[];
  /** Result row keys (from the registry) shown as columns, in order. */
  columns: string[];
  /** Optional column headers, same order as `columns`. Defaults to each result's unit. */
  columnLabels?: string[];
};

/** Id of the table section on every calculator page (old size-only posts redirect near it). */
export const QUICK_TABLE_ID = "common-sizes";

/**
 * The cells of a quick-reference table, computed with the calculator code (never typed by hand).
 * Used by the page and by the tests, so what is shown is what is tested.
 */
export function quickTableCells(slug: string, table: QuickTable) {
  const runs = table.rows.map((r) => ({ label: r.label, results: runCalculator(slug, r.input) }));
  const pick = (results: ReturnType<typeof runCalculator>, key: string) => {
    const found = results.find((x) => x.key === key);
    if (!found) throw new Error(`${slug} has no result "${key}"`);
    return found;
  };
  const headers = table.columns.map((key, i) => table.columnLabels?.[i] ?? pick(runs[0].results, key).unit);
  const rows = runs.map((run) => ({
    label: run.label,
    cells: table.columns.map((key) => {
      const r = pick(run.results, key);
      return { key, value: r.value, text: formatNumber(r.value, r.digits) };
    }),
  }));
  return { headers, rows };
}

/** The headline number of a calculator run, formatted as on the page (used in FAQ answers). */
function result(slug: string, input: Record<string, number | string>, key: string): string {
  const row = runCalculator(slug, input).find((r) => r.key === key);
  if (!row) throw new Error(`${slug} has no result "${key}"`);
  return `${formatNumber(row.value, row.digits)} ${row.unit}`;
}

/** Gravel for any area in sq ft (the gravel calculator with the area as length × 1 ft). */
const gravelFor = (areaSqFt: number, depthIn: number, key: "cuYd" | "tons") =>
  result("gravel-calculator", { lengthFt: areaSqFt, widthFt: 1, depthIn }, key);
/** Area of a circle by radius, from the square footage calculator. */
const circleSqFt = (radiusFt: number) => runCalculator("square-footage-calculator", { shape: "circle", radiusFt })[0].value;
/** Bags of a given volume in one cubic yard (27 cu ft), rounded up. */
const bagsPerCuYd = (bagCuFt: number) => formatNumber(Math.ceil(27 / bagCuFt), 0);
/** Area of one tile in sq ft from its size in inches. */
const tileSqFt = (wIn: number, hIn: number) => formatNumber((wIn * hIn) / 144, 2);

const tonsFor = (cuYd: number) => formatNumber(cuYd * GRAVEL_TONS_PER_CU_YD, 2);
const cuYdFor = (tons: number) => formatNumber(tons / GRAVEL_TONS_PER_CU_YD, 2);
const sqFtPerCuYdAt = (depthIn: number) => formatNumber(324 / depthIn, 0);

const rect = (lengthFt: number, widthFt: number) => ({
  label: `${lengthFt} × ${widthFt} ft`,
  input: { shape: "rectangle", lengthFt, widthFt },
});
const pad = (lengthFt: number, widthFt: number, depthIn: number) => ({
  label: `${lengthFt} × ${widthFt} ft, ${depthIn} in deep`,
  input: { lengthFt, widthFt, depthIn },
});
/** A room with 8 ft walls, one door and one window (paint and wallpaper tables). */
const room = (lengthFt: number, widthFt: number, extra: Record<string, number> = {}) => ({
  label: `${lengthFt} × ${widthFt} ft room`,
  input: { lengthFt, widthFt, heightFt: 8, doors: 1, windows: 1, ...extra },
});
const slab = (lengthFt: number, widthFt: number, thicknessIn: number) => ({
  label: `${lengthFt} × ${widthFt} ft, ${thicknessIn} in thick`,
  input: { lengthFt, widthFt, thicknessIn, bagLb: "80" },
});
const floor = (lengthFt: number, widthFt: number, extra: Record<string, number | string> = {}) => ({
  label: `${lengthFt} × ${widthFt} ft`,
  input: { lengthFt, widthFt, ...extra },
});
const bed = (lengthFt: number, widthFt: number, depthIn: number) => ({
  label: `${lengthFt} × ${widthFt} ft, ${depthIn} in deep`,
  input: { lengthFt, widthFt, depthIn, bagCuFt: "2" },
});
/** Deck boards run along the length; the board length is the one that fits it best. */
const deck = (deckLengthFt: number, deckWidthFt: number, boardLengthFt: string) => ({
  label: `${deckWidthFt} × ${deckLengthFt} ft deck, ${boardLengthFt} ft boards`,
  input: { deckLengthFt, deckWidthFt, boardLengthFt },
});
const rValue = (targetR: number, rPerInch: number, material: string) => ({
  label: `R-${targetR}, ${material} (R-${rPerInch} per inch)`,
  input: { areaSqFt: 1000, targetR, rPerInch },
});

export type CalculatorContent = {
  /** "How to measure" steps, shown before the explanation of the formula. */
  measure?: string[];
  howItWorks: string[];
  tips: string[];
  faq: { q: string; a: string }[];
  /** What the calculator deliberately does not cover. */
  scope?: string;
  quickTable?: QuickTable;
};

export const CALCULATOR_CONTENT: Record<string, CalculatorContent> = {
  "paint-calculator": {
    howItWorks: [
      "Wall area = (room length + room width) × 2 × wall height.",
      "Each door and each window is deducted as 20 sq ft, the standard allowance in Sherwin-Williams' estimating guide.",
      "Gallons = paintable area × number of coats ÷ coverage per gallon, rounded up to a whole gallon.",
      "The default coverage is 350 sq ft per gallon, the low end of the 350–400 sq ft range Sherwin-Williams gives, so you are less likely to run short.",
    ],
    tips: [
      "Rough, porous or textured walls and big color changes use more paint than the label suggests.",
      "Check the coverage printed on your paint can and enter it if it differs from 350 sq ft.",
      "Ceilings and trim are not included — measure them separately.",
    ],
    faq: [
      {
        q: "Should I count one coat or two?",
        a: "Two coats is the common choice for repainting, and it is the default here. If your product label says one coat covers, you can change it.",
      },
      {
        q: "Why round up?",
        a: "Paint is sold in whole cans, and buying the same batch at once keeps the color consistent. A partly used gallon is better than a second trip.",
      },
    ],
    quickTable: {
      heading: "Paint for common room sizes",
      intro: "Walls only, 8 ft high, one door and one window deducted, two coats at 350 sq ft per gallon. Use the calculator above for your own room and the coverage on your can.",
      rowHeader: "Room",
      rows: [room(10, 10), room(10, 12), room(12, 12), room(12, 14), room(12, 15), room(14, 16), room(16, 20)],
      columns: ["paintableSqFt", "gallons"],
      columnLabels: ["Wall area (sq ft)", "Gallons (2 coats)"],
    },
  },
  "concrete-calculator": {
    howItWorks: [
      "Volume in cubic feet = length × width × thickness in inches ÷ 12.",
      "Cubic yards = cubic feet ÷ 27 — the unit ready-mix suppliers sell by.",
      "Bags = cubic feet ÷ the yield of one bag, rounded up. Yields are from the Quikrete Concrete Mix data sheet: 40 lb 0.30, 50 lb 0.375, 60 lb 0.45, 80 lb 0.60 and 90 lb 0.675 cu ft.",
      "An optional extra percentage adds a margin for spillage and uneven ground. It is 0% unless you set it.",
    ],
    tips: [
      "Measure thickness in several places; a slightly deeper base adds up quickly.",
      "Yields differ between products — check the yield printed on the bag you buy.",
      "For large pours, compare the bag count with ordering ready-mix by the cubic yard.",
    ],
    faq: [
      {
        q: "How many 80 lb bags make a cubic yard?",
        a: "27 cu ft ÷ 0.60 cu ft per bag = 45 bags of 80 lb mix per cubic yard.",
      },
      {
        q: "Does this cover rebar or slab design?",
        a: "No. This calculator estimates material quantity only. Reinforcement, base preparation and slab design are outside its scope.",
      },
    ],
    scope: "Material quantity only — not reinforcement or slab design.",
    quickTable: {
      heading: "Concrete for common slab sizes",
      intro: "Bag counts use 80 lb bags (0.60 cu ft each) with no extra added. Use the calculator above for other bag sizes or to add a margin.",
      rowHeader: "Size and thickness",
      rows: [slab(4, 4, 4), slab(8, 10, 4), slab(10, 10, 4), slab(10, 10, 6), slab(12, 12, 4), slab(10, 20, 4), slab(20, 20, 4)],
      columns: ["cuYd", "bags"],
      columnLabels: ["Cubic yards", "80 lb bags"],
    },
  },
  "tile-calculator": {
    measure: [
      "Measure only the surface that will be tiled. On a bathroom floor, leave out the footprint of the tub, shower base and any vanity or cabinet that sits on the floor.",
      "For an L-shaped or irregular floor, split it into rectangles, find each area (the square footage calculator helps) and add them.",
      "For walls, measure each wall's width and the height you will tile to, and add the walls together. Leave out windows and the tub opening.",
      "Measure in feet and inches, then convert inches to feet by dividing by 12 (6 in = 0.5 ft).",
      "Note the coverage per box printed on the box you plan to buy — it differs between tile sizes and brands.",
    ],
    howItWorks: [
      "Floor area = length × width.",
      "Tile needed = floor area × 1.10, adding the 10% extra that Lowe's and Daltile recommend for cuts and breakage.",
      "Boxes = tile needed ÷ coverage per box (printed on the box), rounded up.",
    ],
    tips: [
      "Use more extra for diagonal or herringbone layouts and for large tiles in small rooms.",
      "Daltile suggests keeping leftover tile as attic stock for future repairs from the same dye lot.",
      "Check that every box has the same shade and lot number.",
    ],
    faq: [
      {
        q: "Why add 10%?",
        a: "Edge tiles are cut and some break. Extra tile from the same lot also means repairs will match later.",
      },
      {
        q: "Can I use this for wall tile?",
        a: "Yes — enter the wall's width and height instead of the floor's length and width.",
      },
      {
        q: "How do I turn square feet into a number of tiles?",
        a: `Divide the tile to buy by the area of one tile. One tile's area is its width × height in inches ÷ 144: a 12 × 12 in tile covers ${tileSqFt(12, 12)} sq ft, a 12 × 24 in tile ${tileSqFt(12, 24)} sq ft and a 6 × 24 in plank ${tileSqFt(6, 24)} sq ft. For a 5 × 8 ft floor the calculator gives ${result("tile-calculator", floor(5, 8).input, "neededSqFt")} with the extra included, which is ${formatNumber(Math.ceil(runCalculator("tile-calculator", floor(5, 8).input).find((r) => r.key === "neededSqFt")!.value / ((12 * 24) / 144)), 0)} tiles of 12 × 24 in.`,
      },
      {
        q: "Do I subtract the vanity, tub or toilet?",
        a: "Subtract fixtures that sit on the floor and will not have tile under them, such as a tub or a built-in vanity. Tile usually runs under a toilet, so keep that area in.",
      },
      {
        q: "How much extra tile for a backsplash or shower wall?",
        a: `The same ${TILE_WASTE_PCT}% default works for most straight layouts on walls. Small areas with many cuts around outlets, niches and corners can need more, so consider raising the extra in the calculator.`,
      },
    ],
    quickTable: {
      heading: "Tile for common floor sizes",
      intro: "Includes the default 10% extra for cuts. Divide the tile needed by the coverage printed on your box, or enter it in the calculator above to get boxes.",
      rowHeader: "Floor size",
      rows: [floor(5, 8), floor(6, 8), floor(8, 10), floor(10, 10), floor(10, 12), floor(12, 12), floor(12, 14)],
      columns: ["areaSqFt", "neededSqFt"],
      columnLabels: ["Floor area (sq ft)", "Tile to buy (sq ft)"],
    },
  },
  "flooring-calculator": {
    howItWorks: [
      "Floor area = length × width.",
      "Flooring needed = floor area × (1 + extra). Lowe's recommends 5–7% extra for a standard layout and 10–15% for a diagonal one; this calculator uses the high end of each, 7% and 15%.",
      "Boxes = flooring needed ÷ coverage per box, rounded up.",
    ],
    tips: [
      "Choose a custom percentage for character-grade boards, which have more pieces you will cut out.",
      "Add up each room's area when the floor runs through several rooms.",
      "Check the installation instructions on the box for the manufacturer's own overage advice.",
    ],
    faq: [
      {
        q: "Is the extra for a diagonal layout really double?",
        a: "Diagonal layouts create a cut at every wall, so more boards are trimmed. That is why the recommended extra rises to 10–15%.",
      },
    ],
    quickTable: {
      heading: "Flooring for common room sizes",
      intro: "Straight layout with the default 7% extra. Box counts assume 20 sq ft per box — enter the coverage printed on your box in the calculator above.",
      rowHeader: "Room size",
      rows: [floor(10, 10), floor(10, 12), floor(12, 12), floor(12, 14), floor(12, 15), floor(14, 16), floor(15, 20)],
      columns: ["areaSqFt", "neededSqFt", "boxes"],
      columnLabels: ["Floor area (sq ft)", "Flooring to buy (sq ft)", "Boxes (20 sq ft)"],
    },
  },
  "mulch-calculator": {
    howItWorks: [
      "Bed area = length × width.",
      "Cubic yards = area × depth in inches ÷ 324. One cubic yard covers 324 sq ft one inch deep, because 27 cu ft × 12 = 324; supplier coverage charts such as Mulch Pros list 1 cu yd at about 162 sq ft 2 in. deep and 108 sq ft 3 in. deep.",
      "Bags = cubic yards × 27 ÷ bag size in cubic feet, rounded up.",
    ],
    tips: [
      "Mulch settles, so measure depth after raking it level.",
      "Bulk delivery by the yard is usually cheaper than bags for large beds.",
      "The same formula works for topsoil and compost.",
    ],
    faq: [
      {
        q: "What depth should I enter?",
        a: "Enter the finished depth you want after spreading. For the right depth for your plants, check your local extension service.",
      },
    ],
    quickTable: {
      heading: "Mulch and soil for common bed sizes",
      intro: "Bag counts use 2 cu ft bags. A 4 × 8 ft raised bed filled 12 in deep is shown for soil. Use the calculator above for other bag sizes.",
      rowHeader: "Bed size and depth",
      rows: [bed(4, 8, 12), bed(10, 10, 2), bed(10, 10, 3), bed(10, 20, 2), bed(10, 20, 3), bed(20, 20, 3), bed(20, 50, 3)],
      columns: ["cuYd", "bags"],
      columnLabels: ["Cubic yards", "2 cu ft bags"],
    },
  },
  "square-footage-calculator": {
    measure: [
      "Measure wall to wall at floor level with a tape measure, and write down both length and width.",
      "Measure to the nearest inch and convert to feet by dividing the inches by 12 (10 ft 6 in = 10.5 ft).",
      "For an L-shaped or irregular room, sketch it, split it into rectangles that do not overlap, and add the areas.",
      "For a triangle, the height is measured at a right angle to the base, not along the sloping side.",
      "For a circle, measure across the middle (the diameter) and halve it to get the radius.",
      "Decide what you are measuring for: flooring usually includes closets, while paint or wallpaper needs wall area instead (use those calculators).",
    ],
    howItWorks: [
      "Rectangle or square: length × width.",
      "Triangle: ½ × base × height.",
      "Circle: π × radius².",
      "Square yards = square feet ÷ 9; square meters = square feet × 0.0929.",
    ],
    tips: [
      "Split an L-shaped room into two rectangles and add the results.",
      "Measure to the nearest inch and convert: 6 inches = 0.5 ft.",
    ],
    faq: [
      {
        q: "How do I convert inches to feet?",
        a: "Divide by 12. For example, 10 ft 6 in is 10.5 ft.",
      },
      {
        q: "How many square feet is 12x60?",
        a: `12 ft × 60 ft = ${result("square-footage-calculator", rect(12, 60).input, "sqFt")}, which is ${result("square-footage-calculator", rect(12, 60).input, "sqYd")} or ${result("square-footage-calculator", rect(12, 60).input, "sqM")}.`,
      },
      {
        q: "How do I convert square feet to square yards?",
        a: "Divide by 9, because one square yard is 3 ft × 3 ft. Carpet and some sod are sold by the square yard.",
      },
      {
        q: "How do I convert square feet to square meters?",
        a: "Multiply by 0.0929 (the NIST conversion factor, rounded). The calculator shows square meters for every shape.",
      },
      {
        q: "How do I find the square footage of an L-shaped room?",
        a: "Split the room into two rectangles that do not overlap, work out each one with length × width, and add the two areas together.",
      },
      {
        q: "What is the square footage of a circle 10 ft across?",
        a: `A circle 10 ft across has a 5 ft radius, so its area is π × 5² = ${result("square-footage-calculator", { shape: "circle", radiusFt: 5 }, "sqFt")}. A circle 20 ft across (10 ft radius) is ${result("square-footage-calculator", { shape: "circle", radiusFt: 10 }, "sqFt")}.`,
      },
      {
        q: "How do I find the square footage of a triangle?",
        a: `Multiply the base by the height and halve it. A triangle with a 6 ft base and 4 ft height is ${result("square-footage-calculator", { shape: "triangle", baseFt: 6, heightFt: 4 }, "sqFt")}.`,
      },
      {
        q: "Should closets be included in a room's square footage?",
        a: "For flooring and carpet, yes — measure each closet as its own rectangle and add it, because the floor continues into it. Leave out areas you will not cover, such as built-in cabinets.",
      },
    ],
    quickTable: {
      heading: "Square footage of common sizes",
      intro: "Rectangles measured in feet. Use the calculator above for any other size or shape.",
      rowHeader: "Size",
      rows: [rect(10, 10), rect(10, 12), rect(12, 12), rect(12, 14), rect(12, 60), rect(14, 70), rect(16, 80), rect(20, 20), rect(24, 24), rect(30, 40)],
      columns: ["sqFt", "sqYd", "sqM"],
    },
  },
  "wallpaper-calculator": {
    howItWorks: [
      "Wall area = (room length + room width) × 2 × wall height.",
      "Each door and window is deducted as 20 sq ft.",
      "Single rolls = wall area ÷ usable area per single roll, rounded up. Following Sherwin-Williams' estimating guide, a single roll gives 25 sq ft for repeats up to 6 in, 22 sq ft up to 12 in, 20 sq ft up to 18 in and 18 sq ft up to 23 in — figures that already allow for matching the pattern.",
      "Double rolls = single rolls ÷ 2, rounded up, since most wallpaper is sold in double rolls.",
    ],
    tips: [
      "Sherwin-Williams suggests buying one extra roll for repairs.",
      "Make sure every roll has the same run or lot number.",
      "For repeats over 23 inches, use the yield printed on the wallpaper label.",
    ],
    faq: [
      {
        q: "Where do I find the pattern repeat?",
        a: "It is printed on the label or product page, usually in inches. Use 0 for a plain or random-match paper.",
      },
    ],
    quickTable: {
      heading: "Wallpaper for common room sizes",
      intro: "Walls 8 ft high, one door and one window deducted, plain or random-match paper (no pattern repeat). A pattern repeat needs more rolls — enter it in the calculator above.",
      rowHeader: "Room",
      rows: [room(8, 10, { repeatIn: 0 }), room(10, 10, { repeatIn: 0 }), room(10, 12, { repeatIn: 0 }), room(12, 12, { repeatIn: 0 }), room(12, 15, { repeatIn: 0 }), room(14, 16, { repeatIn: 0 })],
      columns: ["netSqFt", "doubleRolls"],
      columnLabels: ["Wall area (sq ft)", "Double rolls"],
    },
  },
  "gravel-calculator": {
    measure: [
      "Measure the length and width of the area in feet. For a curved or irregular area, split it into rectangles, triangles or circles, find each area with the square footage calculator, and add them.",
      "Decide the finished depth of the gravel layer in inches and measure it in several places — a small difference in depth changes the amount a lot.",
      "For an edged path or bed, measure inside the edging.",
      "Ask your supplier for the weight per cubic yard of the exact stone you are buying and enter it in the calculator. The default is a typical figure.",
      "Check whether your supplier sells by the ton, by the cubic yard or in bags, and order in that unit.",
    ],
    howItWorks: [
      "Area = length × width.",
      "Cubic yards = area × depth in inches ÷ 324.",
      "Tons = cubic yards × weight per cubic yard. The default is 1.4 tons (2,800 lb); supplier weight tables list most gravels at about 2,600–2,800 lb per cubic yard and sand at 2,600–2,900 lb.",
    ],
    tips: [
      "Weight depends on the stone type and moisture, so ask your supplier for the figure for the exact material.",
      "Suppliers sell by the ton or by the yard — compare both prices.",
    ],
    faq: [
      {
        q: "How many tons is a cubic yard of gravel?",
        a: "Roughly 1.3–1.4 tons for typical gravel, but it varies by material. Use your supplier's figure when you have it.",
      },
      {
        q: "How do I convert cubic yards of gravel to tons?",
        a: `Multiply cubic yards by the weight per cubic yard. At the default ${GRAVEL_TONS_PER_CU_YD} tons, 1 cubic yard is ${tonsFor(1)} tons, 5 cubic yards are ${tonsFor(5)} tons and 10 cubic yards are ${tonsFor(10)} tons. If your supplier gives a different weight, enter it in the weight field.`,
      },
      {
        q: "How do I convert tons of gravel to cubic yards?",
        a: `Divide tons by the weight per cubic yard. At ${GRAVEL_TONS_PER_CU_YD} tons per cubic yard, 10 tons is about ${cuYdFor(10)} cubic yards and 20 tons is about ${cuYdFor(20)} cubic yards.`,
      },
      {
        q: "How many square feet does a cubic yard of gravel cover?",
        a: `One cubic yard covers 324 sq ft at 1 inch deep, so about ${sqFtPerCuYdAt(2)} sq ft at 2 in, ${sqFtPerCuYdAt(3)} sq ft at 3 in and ${sqFtPerCuYdAt(4)} sq ft at 4 in.`,
      },
      {
        q: "Should I order by the ton or by the yard?",
        a: "Either works — suppliers quote one or the other. The calculator gives both, so you can compare prices and order in the unit your supplier uses.",
      },
      {
        q: "How many bags of gravel make a cubic yard?",
        a: `A cubic yard is 27 cu ft. With 0.5 cu ft bags that is ${bagsPerCuYd(0.5)} bags, and with 1 cu ft bags ${bagsPerCuYd(1)} bags. Check the volume printed on the bag; for more than a cubic yard or so, bulk delivery is usually easier.`,
      },
      {
        q: "How much gravel do I need for a round area?",
        a: `Find the area first with π × radius². A circle 10 ft across is ${formatNumber(circleSqFt(5), 2)} sq ft; at 3 in deep that needs ${gravelFor(circleSqFt(5), 3, "cuYd")}, or ${gravelFor(circleSqFt(5), 3, "tons")} at the default weight.`,
      },
      {
        q: "Why does my supplier's amount differ from the calculator?",
        a: "Stone type, size and moisture change the weight of a cubic yard, and some suppliers round up to their minimum load. Enter your supplier's weight per cubic yard to match their figure.",
      },
    ],
    quickTable: {
      heading: "Gravel for common areas and depths",
      intro: `Tons use the default ${GRAVEL_TONS_PER_CU_YD} tons per cubic yard. Your stone may weigh more or less — ask your supplier and use the calculator above with their figure.`,
      rowHeader: "Area and depth",
      rows: [
        pad(10, 10, 2),
        pad(10, 10, 3),
        pad(3, 20, 3),
        pad(12, 12, 4),
        pad(10, 20, 3),
        pad(10, 20, 4),
        pad(20, 20, 3),
        pad(20, 20, 4),
        pad(24, 24, 4),
        pad(12, 50, 4),
      ],
      columns: ["cuYd", "tons"],
    },
  },
  "deck-board-calculator": {
    howItWorks: [
      "Rows of boards = deck width in inches ÷ (actual board width + gap), rounded up.",
      "Boards per row = deck length ÷ board length, rounded up.",
      "Boards = rows × boards per row, plus any extra percentage you add.",
      "The default gap is 3/16 in between boards, as Trex recommends for its composite decking.",
    ],
    tips: [
      "Use the actual board width from the product page — a nominal 6 in board is often 5.5 in wide.",
      "Pick a board length that divides your deck length evenly to cut less waste.",
      "Follow your board manufacturer's gap and fastening instructions.",
    ],
    faq: [
      {
        q: "Does this include the deck frame?",
        a: "No. It counts surface boards only. The frame underneath is structural and outside the scope of this calculator.",
      },
    ],
    scope: "Surface boards only — not the deck frame or its supports.",
    quickTable: {
      heading: "Deck boards for common deck sizes",
      intro: "Surface boards only, 5.5 in actual board width, 3/16 in gaps and no extra boards added. Use the calculator above for your board width and length.",
      rowHeader: "Deck size",
      rows: [deck(10, 10, "10"), deck(12, 10, "12"), deck(12, 12, "12"), deck(16, 12, "16"), deck(16, 16, "16"), deck(20, 12, "20"), deck(20, 16, "20")],
      columns: ["rows", "boards"],
      columnLabels: ["Rows", "Boards"],
    },
  },
  "insulation-calculator": {
    howItWorks: [
      "Thickness = target R-value ÷ the R-value per inch printed on your product.",
      "Packages = area ÷ coverage per package (printed on the package for that thickness), rounded up.",
      "The reference table below shows approximate R-values per inch from U.S. Department of Energy data. Values vary by product, so always use the product label.",
    ],
    tips: [
      "Recommended R-values depend on your climate zone and where the insulation goes.",
      "Compressed insulation loses R-value, so do not squeeze batts into a thinner space.",
    ],
    faq: [
      {
        q: "Why does R-value per inch vary so much?",
        a: "Density, material and installation all change it. Loose-fill settles over time and batts lose R-value when compressed.",
      },
    ],
    quickTable: {
      heading: "Thickness for common R-value targets",
      intro: "Thickness = target R-value ÷ R-value per inch. The per-inch figures are examples from the range below; use the figure on your product label, and the coverage on its package to get packages.",
      rowHeader: "Target and material",
      rows: [rValue(13, 3.7, "fiberglass batts"), rValue(19, 3.2, "fiberglass batts"), rValue(30, 2.5, "loose-fill"), rValue(38, 2.5, "loose-fill"), rValue(49, 2.5, "loose-fill"), rValue(15, 5, "XPS board")],
      columns: ["thicknessIn"],
      columnLabels: ["Thickness (in)"],
    },
  },
};
