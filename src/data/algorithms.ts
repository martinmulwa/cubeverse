/**
 * CUBEVERSE — Built by MULWA
 * @author MULWA
 */
export type AlgorithmCategory =
  | 'Beginner'
  | 'Triggers'
  | 'F2L'
  | 'OLL'
  | 'PLL'
  | 'Commutators'
  | 'Advanced';

export interface AlgorithmEntry {
  id: string;
  name: string;
  category: AlgorithmCategory;
  difficulty: 'Beginner' | 'Intermediate' | 'Advanced';
  purpose: string;
  recognition: string;
  sequence: string;
  fingerTrickTip: string;
  highlightStage?: string;
}

export const ALGORITHM_CATEGORIES: AlgorithmCategory[] = [
  'Beginner',
  'Triggers',
  'F2L',
  'OLL',
  'PLL',
  'Commutators',
  'Advanced',
];

export const ALGORITHMS: AlgorithmEntry[] = [
  // Triggers
  {
    id: 'sexy-move',
    name: 'Righty Trigger (Sexy Move)',
    category: 'Triggers',
    difficulty: 'Beginner',
    purpose: 'The foundational 4-move trigger used to insert white corners, solve middle edges, and build dozens of CFOP algorithms.',
    recognition: 'Repeating this 6 times returns a solved cube to its exact starting state.',
    sequence: "R U R' U'",
    fingerTrickTip: 'Flick U with your right index finger and push U′ with your left index finger without regripping.',
    highlightStage: 'white-corners',
  },
  {
    id: 'lefty-trigger',
    name: 'Lefty Trigger',
    category: 'Triggers',
    difficulty: 'Beginner',
    purpose: 'The mirror image of the righty trigger, used for left-slot insertions and symmetric last-layer cases.',
    recognition: 'Repeating 6 times restores the cube. Pairs naturally with F and F′.',
    sequence: "L' U' L U",
    fingerTrickTip: 'Use your left index finger to pull U′ and your right index finger for U.',
    highlightStage: 'white-corners',
  },
  {
    id: 'sledgehammer',
    name: 'Sledgehammer',
    category: 'Triggers',
    difficulty: 'Beginner',
    purpose: 'Rotates and inserts front-right pairs while orienting last-layer edges simultaneously.',
    recognition: 'Useful whenever inserting an F2L pair would leave a yellow dot or improve OLL.',
    sequence: "R' F R F'",
    fingerTrickTip: 'Push F with your right index finger and lift F′ with your right thumb.',
    highlightStage: 'middle-layer',
  },
  {
    id: 'hedgeslammer',
    name: 'Hedgeslammer',
    category: 'Triggers',
    difficulty: 'Intermediate',
    purpose: 'The inverse of Sledgehammer; great for preserving yellow edge orientation during F2L.',
    recognition: 'Use when front-right pair is connected on top and F needs to kick it in.',
    sequence: "F R' F' R",
    fingerTrickTip: 'Push F with your right index, drop R′, thumb-push F′, and recover R.',
  },

  // Beginner
  {
    id: 'mid-right',
    name: 'Middle Layer Right Insert',
    category: 'Beginner',
    difficulty: 'Beginner',
    purpose: 'Moves a top-layer edge directly into the front-right middle-layer slot without breaking the white layer.',
    recognition: 'Front sticker of the top edge matches the front centre; top sticker matches the right centre.',
    sequence: "U R U' R' U' F' U F",
    fingerTrickTip: 'Break it into two smooth halves: (U R U′ R′) then (U′ F′ U F).',
    highlightStage: 'middle-layer',
  },
  {
    id: 'mid-left',
    name: 'Middle Layer Left Insert',
    category: 'Beginner',
    difficulty: 'Beginner',
    purpose: 'Moves a top-layer edge directly into the front-left middle-layer slot without breaking the white layer.',
    recognition: 'Front sticker of the top edge matches the front centre; top sticker matches the left centre.',
    sequence: "U' L' U L U F U' F'",
    fingerTrickTip: 'Break it into (U′ L′ U L) followed by (U F U′ F′).',
    highlightStage: 'middle-layer',
  },
  {
    id: 'yellow-cross-line',
    name: 'Yellow Cross (FRUR′U′F′)',
    category: 'Beginner',
    difficulty: 'Beginner',
    purpose: 'Advances the top yellow edges through Dot → L-shape → Line → Cross.',
    recognition: 'Hold a Line horizontally (Left–Right), or hold an L-shape in the Back–Left corner (9 o’clock).',
    sequence: "F R U R' U' F'",
    fingerTrickTip: 'Wrap the righty trigger between F and F′ for effortless speed.',
    highlightStage: 'yellow-cross',
  },
  {
    id: 'corner-cycle-a',
    name: 'Beginner Corner Swap (A-Perm)',
    category: 'Beginner',
    difficulty: 'Beginner',
    purpose: 'Cycles three top-layer corners into their correct positions relative to adjacent side centres.',
    recognition: 'Place a matching pair of corner stickers (headlights) facing the Back face.',
    sequence: "R' F R' B2 R F' R' B2 R2",
    fingerTrickTip: 'Keep the wrist relaxed on B2 using a left ring-pinky double flick.',
    highlightStage: 'yellow-corners',
  },

  // F2L
  {
    id: 'f2l-basic-insert-r',
    name: 'F2L Basic Pair Insert (Right)',
    category: 'F2L',
    difficulty: 'Intermediate',
    purpose: 'Inserts an already-paired white corner and middle edge into the front-right slot in 3 moves.',
    recognition: 'White sticker faces Right, top colours on corner and edge match and are opposite Front.',
    sequence: "U R U' R'",
    fingerTrickTip: 'Execute continuously as a single flick motion into the back-right or front-right slot.',
    highlightStage: 'middle-layer',
  },
  {
    id: 'f2l-split-pair',
    name: 'F2L Split & Pair (White Up)',
    category: 'F2L',
    difficulty: 'Intermediate',
    purpose: 'Connects a corner whose white sticker faces upward with its matching edge in the top layer.',
    recognition: 'Corner white sticker points Up; align the edge’s top colour with its matching side centre first.',
    sequence: "R U2 R' U' R U R'",
    fingerTrickTip: 'Use a smooth right-hand index-middle double flick for U2.',
    highlightStage: 'middle-layer',
  },
  {
    id: 'f2l-same-color',
    name: 'F2L Hide Corner & Join',
    category: 'F2L',
    difficulty: 'Intermediate',
    purpose: 'Pairs two pieces whose top colours match by hiding the corner while repositioning the edge.',
    recognition: 'Both corner and edge show the same colour on top, white faces Front or Right.',
    sequence: "U' F' U F U R U' R'",
    fingerTrickTip: 'Practice recognising matching top colours immediately after finishing the cross.',
  },

  // OLL
  {
    id: 'oll-sune',
    name: 'Sune (OLL 27)',
    category: 'OLL',
    difficulty: 'Beginner',
    purpose: 'Orients three yellow corners clockwise while keeping the front-left corner fixed.',
    recognition: 'One yellow corner faces up at Front-Left; the yellow sticker of the Front-Right corner faces Front.',
    sequence: "R U R' U R U2 R'",
    fingerTrickTip: 'One of the fastest triggers in cubing — keep your right thumb glued to the front face.',
    highlightStage: 'yellow-face',
  },
  {
    id: 'oll-antisune',
    name: 'Antisune (OLL 26)',
    category: 'OLL',
    difficulty: 'Intermediate',
    purpose: 'Orients three yellow corners counterclockwise — the exact inverse of Sune.',
    recognition: 'One yellow corner faces up at Front-Right; the yellow sticker on the back-right faces right.',
    sequence: "R U2 R' U' R U' R'",
    fingerTrickTip: 'Flick U2 with index-middle right hand, then flow straight down through R′ U′.',
    highlightStage: 'yellow-face',
  },
  {
    id: 'oll-headlights',
    name: 'Headlights (OLL 23)',
    category: 'OLL',
    difficulty: 'Intermediate',
    purpose: 'Solves the yellow face when two solved corners are on the back and two front corners point forward.',
    recognition: 'Two matching yellow headlights point straight at you on the Front face.',
    sequence: "R2 D R' U2 R D' R' U2 R'",
    fingerTrickTip: 'Push D with your left ring finger while preparing the right-hand U2 double flick.',
    highlightStage: 'yellow-face',
  },
  {
    id: 'oll-t-shape',
    name: 'T-Shape (OLL 33)',
    category: 'OLL',
    difficulty: 'Intermediate',
    purpose: 'A fast 8-move OLL combining the righty trigger and sledgehammer.',
    recognition: 'Yellow forms a T on top with two matching stickers on the front corners.',
    sequence: "R U R' U' R' F R F'",
    fingerTrickTip: 'Transition directly from R′ into the next R′ using a quick wrist bounce.',
    highlightStage: 'yellow-face',
  },
  {
    id: 'oll-l-shape-2look',
    name: 'Wide Yellow Cross (f R U R′ U′ f′)',
    category: 'OLL',
    difficulty: 'Intermediate',
    purpose: 'Solves the L-shape yellow cross case in a single algorithm instead of repeating F R U R′ U′ F′ twice.',
    recognition: 'Yellow L-shape sits in the Front-Right corner (or 6 and 3 o’clock).',
    sequence: "f R U R' U' f'",
    fingerTrickTip: 'Turn both front layers together with your right index finger.',
    highlightStage: 'yellow-cross',
  },

  // PLL
  {
    id: 'pll-ua',
    name: 'Ua-Perm (3-Edge CCW)',
    category: 'PLL',
    difficulty: 'Beginner',
    purpose: 'Cycles three top-layer edges counterclockwise while keeping all corners and one side bar solved.',
    recognition: 'Put the single solved side bar at the Back; the Front edge needs to go to the Right.',
    sequence: "R U' R U R U R U' R' U' R2",
    fingerTrickTip: 'Keep the rhythm crisp and steady — pause-free turning makes Ua sub-1 second.',
    highlightStage: 'yellow-edges',
  },
  {
    id: 'pll-ub',
    name: 'Ub-Perm (3-Edge CW)',
    category: 'PLL',
    difficulty: 'Beginner',
    purpose: 'Cycles three top-layer edges clockwise — the exact inverse of Ua-Perm.',
    recognition: 'Put the single solved side bar at the Back; the Front edge needs to go to the Left.',
    sequence: "R2 U R U R' U' R' U' R' U R'",
    fingerTrickTip: 'Great for learning how inverse algorithms mirror each other on the cube.',
    highlightStage: 'yellow-edges',
  },
  {
    id: 'pll-h',
    name: 'H-Perm (Opposite Edge Swap)',
    category: 'PLL',
    difficulty: 'Intermediate',
    purpose: 'Swaps opposite pairs of top-layer edges (Front↔Back and Left↔Right) using fast slice moves.',
    recognition: 'Every face has matching corners with the opposite edge colour in between.',
    sequence: "M2 U M2 U2 M2 U M2",
    fingerTrickTip: 'Flick M2 with your left ring finger followed immediately by your left middle finger.',
    highlightStage: 'yellow-edges',
  },
  {
    id: 'pll-z',
    name: 'Z-Perm (Adjacent Edge Swap)',
    category: 'PLL',
    difficulty: 'Intermediate',
    purpose: 'Swaps two adjacent pairs of edges (Front↔Right and Back↔Left) via pure M and U moves.',
    recognition: 'Checkerboard pattern on adjacent side edges with all corners already aligned.',
    sequence: "M' U M2 U M2 U M' U2 M2",
    fingerTrickTip: 'Use your right ring finger to push M′ cleanly upward from the back-down edge.',
    highlightStage: 'yellow-edges',
  },
  {
    id: 'pll-t',
    name: 'T-Perm (Adjacent Corner & Edge Swap)',
    category: 'PLL',
    difficulty: 'Intermediate',
    purpose: 'One of the most iconic speedcubing algorithms; swaps the two right corners and two side edges.',
    recognition: 'Headlights sit on the Left face with matching 2-sticker blocks on Front and Back.',
    sequence: "R U R' U' R' F R2 U' R' U' R U R' F'",
    fingerTrickTip: 'T-Perm is literally the first 4 moves of OLL-33 rearranged around R2.',
    highlightStage: 'yellow-corners',
  },
  {
    id: 'pll-y',
    name: 'Y-Perm (Diagonal Corner Swap)',
    category: 'PLL',
    difficulty: 'Advanced',
    purpose: 'Swaps two diagonally opposite corners and two adjacent edges — essential for 2-look PLL.',
    recognition: 'No headlights on any face; two solid 2-sticker blocks meet diagonally.',
    sequence: "F R U' R' U' R U R' F' R U R' U' R' F R F'",
    fingerTrickTip: 'Think of Y-Perm as two modified OLL triggers joined by F′.',
    highlightStage: 'yellow-corners',
  },

  // Commutators & Advanced
  {
    id: 'niklas',
    name: 'Niklas Commutator',
    category: 'Commutators',
    difficulty: 'Intermediate',
    purpose: 'Pure 3-cycle commutator [R, U′ L′ U] that cycles three top corners without disturbing edges.',
    recognition: 'Teaches the fundamental A B A′ B′ logic behind blindfolded and few-move solving.',
    sequence: "R U' L' U R' U' L U",
    fingerTrickTip: 'Watch how the single piece at Front-Right travels around the top layer.',
  },
  {
    id: 'checkerboard',
    name: 'Super Checkerboard Pattern',
    category: 'Commutators',
    difficulty: 'Beginner',
    purpose: 'Transforms a solved cube into a symmetrical six-sided checkerboard in just 6 slice/double turns.',
    recognition: 'Repeating the exact same 6 moves restores the solved cube.',
    sequence: 'M2 E2 S2',
    fingerTrickTip: 'Try performing it using outer double turns: R2 L2 U2 D2 F2 B2.',
  },
  {
    id: 'cube-in-cube',
    name: 'Cube in a Cube Pattern',
    category: 'Advanced',
    difficulty: 'Advanced',
    purpose: 'A classic showcase pattern framing an isolated 2×2 sub-cube inside two opposite corners.',
    recognition: 'Perform from a solved cube; reverse the algorithm to restore.',
    sequence: "F L F U' R U F2 L2 U' L' B D' B' L2 U",
    fingerTrickTip: 'Great exercise for practising clean, mistake-free notation reading.',
  },
  {
    id: 'pll-jb',
    name: 'Jb-Perm (Fast Block Swap)',
    category: 'Advanced',
    difficulty: 'Advanced',
    purpose: 'Swaps two adjacent right corners and front/right edges — one of the fastest PLLs in existence.',
    recognition: 'Solid 3-sticker bar on the Left face; matching 2-sticker block on Front-Right.',
    sequence: "R U R' F' R U R' U' R' F R2 U' R' U'",
    fingerTrickTip: 'Starts with a sexy move into F′ and ends with a smooth T-Perm finish.',
    highlightStage: 'yellow-corners',
  },
];
