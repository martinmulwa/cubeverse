/**
 * CUBEVERSE — Built by MULWA
 * @author MULWA
 */
export interface KnowledgeCheck {
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface LessonData {
  id: string;
  courseId: string;
  number: string;
  title: string;
  duration: string;
  difficulty: 'Beginner' | 'Intermediate' | 'Advanced';
  objective: string;
  explanation: string[];
  steps: string[];
  demoAlgorithm?: string;
  setupAlgorithm?: string;
  highlightStage?: string;
  explodedDefault?: number;
  commonMistakes: string[];
  troubleshooting: string[];
  exercisePrompt: string;
  exerciseTarget?: {
    type: 'perform-alg' | 'stage' | 'moves-count';
    algorithm?: string;
    stage?: 'whiteCross' | 'whiteCorners' | 'middleLayer' | 'yellowCross' | 'yellowFace' | 'yellowCorners' | 'solved';
    minMoves?: number;
  };
  knowledgeCheck: KnowledgeCheck;
  xp: number;
}

export interface CourseData {
  id: string;
  number: string;
  title: string;
  subtitle: string;
  level: 'Beginner' | 'Intermediate' | 'Advanced' | 'Mastery' | 'Variants' | 'Explorer' | 'Hero' | 'Fast Cuber' | 'Champion' | 'Racer' | 'Adventurer';
  description: string;
  accentColor: string;
  skills: string[];
  lessons: LessonData[];
}

export const COURSES: CourseData[] = [
  {
    id: 'course-1',
    number: '01',
    title: 'Meet Your Magic Cube!',
    subtitle: 'Secrets, parts, and easy move codes',
    level: 'Explorer',
    description:
      'Discover how the 26 spinning blocks work together and learn the super-easy letter codes before solving!',
    accentColor: '#3B82F6',
    skills: ['Piece anatomy', 'Face orientation', 'Standard notation', 'Trigger intuition'],
    lessons: [
      {
        id: 'c1-l1',
        courseId: 'course-1',
        number: '1.1',
        title: 'Introduction to the 3×3×3',
        duration: '3 min',
        difficulty: 'Beginner',
        objective: 'Understand how 26 visible pieces orbit a fixed 6-axis core to create 43 quintillion positions.',
        explanation: [
          'The standard Rubik’s Cube looks like 54 stickers on 27 small blocks, yet the centre block is actually a solid spherical core attached to 6 rotating spindles.',
          'Because the 6 centre caps are bolted to those spindles, they never change position relative to one another. White is always opposite Yellow, Blue opposite Green, and Red opposite Orange.',
          'Thinking in terms of 3D pieces (centres, edges, corners) instead of individual flat stickers makes solving dramatically easier and faster.',
        ],
        steps: [
          'Drag outside the cube to orbit around all six faces.',
          'Drag the Exploded View slider below to inspect the internal spherical core and spindles.',
          'Click any piece to see its classification and home position.',
        ],
        highlightStage: 'centers',
        explodedDefault: 0.45,
        commonMistakes: [
          'Trying to solve one colour face by face without matching side colours.',
          'Assuming stickers can be solved independently of the piece carrying them.',
        ],
        troubleshooting: [
          'If you lose track of orientation, press Reset View to return to the standard front-top-right angle.',
        ],
        exercisePrompt: 'Rotate at least 3 faces on the 3D cube to feel how layers carry attached edge and corner pieces.',
        exerciseTarget: { type: 'moves-count', minMoves: 3 },
        knowledgeCheck: {
          question: 'How many visible cubies make up a standard 3×3×3 Rubik’s Cube?',
          options: ['27 visible cubies', '26 visible cubies surrounding an internal core', '54 individual blocks', '20 moving pieces plus 1 core'],
          correctIndex: 1,
          explanation: 'There are 3×3×3 = 27 grid positions, minus the 1 hidden centre core, leaving 26 visible cubies (6 centres, 12 edges, 8 corners).',
        },
        xp: 40,
      },
      {
        id: 'c1-l2',
        courseId: 'course-1',
        number: '1.2',
        title: 'How the Cube Works & Colour Scheme',
        duration: '3 min',
        difficulty: 'Beginner',
        objective: 'Recognise the three fixed opposite colour pairs and standard solving orientation.',
        explanation: [
          'In the standard Western (WCA) colour scheme used throughout CUBEVERSE, we hold Yellow on top (Up), White on the bottom (Down), Blue on Front, Green on Back, Red on Right, and Orange on Left.',
          'Opposite faces always share the same relationship regardless of how thoroughly the cube is scrambled.',
          'Remembering these opposite pairs lets you deduce hidden back stickers without constantly rotating the cube.',
        ],
        steps: [
          'Locate the Yellow centre on top (U) and White centre on the bottom (D).',
          'Orbit to verify Blue (F) is directly opposite Green (B).',
          'Check that Red (R) sits opposite Orange (L).',
        ],
        highlightStage: 'centers',
        commonMistakes: [
          'Mixing up Red and Orange when checking right/left faces under warm lighting.',
        ],
        troubleshooting: [
          'Use the colour-blind High Contrast palette in Settings if any shades feel too similar.',
        ],
        exercisePrompt: 'Inspect the cube by making 2 moves and noticing that the 6 centre caps stay fixed in space.',
        exerciseTarget: { type: 'moves-count', minMoves: 2 },
        knowledgeCheck: {
          question: 'On a standard WCA cube, which colour is always opposite Blue?',
          options: ['Red', 'Orange', 'Green', 'Yellow'],
          correctIndex: 2,
          explanation: 'Opposite pairs on a standard cube are always White/Yellow, Blue/Green, and Red/Orange.',
        },
        xp: 40,
      },
      {
        id: 'c1-l3',
        courseId: 'course-1',
        number: '1.3',
        title: 'Centre, Edge, and Corner Pieces',
        duration: '4 min',
        difficulty: 'Beginner',
        objective: 'Distinguish the 6 centres, 12 edges, and 8 corners and know why each behaves differently.',
        explanation: [
          'Centre pieces have 1 coloured sticker and establish the solved colour for their entire face.',
          'Edge pieces sit between two centres and carry exactly 2 coloured stickers. They can never land in a corner slot.',
          'Corner pieces carry 3 coloured stickers and only move between the 8 outer corner positions.',
        ],
        steps: [
          'Notice the highlighted edge pieces connecting adjacent faces.',
          'Try turning R and U — watch how edges only trade places with edges, and corners only with corners.',
        ],
        highlightStage: 'edges',
        explodedDefault: 0.25,
        commonMistakes: [
          'Confusing a matching centre with a solved edge sticker.',
          'Attempting to twist a single corner mentally without accounting for the other corners.',
        ],
        troubleshooting: [
          'Click any piece in the 3D viewport during the Cube Lab to inspect its exact colour count.',
        ],
        exercisePrompt: 'Perform R then U to watch how edges and corners stay strictly inside their own piece types.',
        exerciseTarget: { type: 'perform-alg', algorithm: 'R U' },
        knowledgeCheck: {
          question: 'How many edge pieces exist on a standard 3×3×3 cube?',
          options: ['6', '8', '12', '16'],
          correctIndex: 2,
          explanation: 'A cube has 12 edges, each carrying 2 coloured stickers.',
        },
        xp: 50,
      },
      {
        id: 'c1-l4',
        courseId: 'course-1',
        number: '1.4',
        title: 'Understanding Piece Orientation',
        duration: '4 min',
        difficulty: 'Beginner',
        objective: 'Separate the idea of permutation (right slot) from orientation (correct twist/flip).',
        explanation: [
          'A piece can sit in its exact home slot yet still look wrong because it is rotated incorrectly.',
          'Permutation answers: "Is this piece in the right spot?" Orientation answers: "Are its stickers facing the right way?"',
          'In the Beginner Method and CFOP, we solve orientation and permutation in clean separate stages to dramatically cut memorisation.',
        ],
        steps: [
          'Watch the demo apply R U R′ U′ once — notice the corner positions and twists change.',
          'Repeat the same trigger to explore how pieces cycle through orientation states.',
        ],
        demoAlgorithm: "R U R' U'",
        highlightStage: 'corners',
        commonMistakes: [
          'Thinking a yellow corner is solved just because it touches the yellow face.',
        ],
        troubleshooting: [
          'Always match all visible stickers of a piece against adjacent centres before calling it solved.',
        ],
        exercisePrompt: 'Execute R U R′ U′ on the cube to observe piece permutation and twist simultaneously.',
        exerciseTarget: { type: 'perform-alg', algorithm: "R U R' U'" },
        knowledgeCheck: {
          question: 'What does "orientation" refer to on a Rubik’s Cube?',
          options: ['Which slot a piece occupies', 'How a piece is twisted or flipped in its slot', 'The brand logo angle', 'Speed of turning'],
          correctIndex: 1,
          explanation: 'Permutation is position (which slot); orientation is rotation (which way the stickers point).',
        },
        xp: 50,
      },
      {
        id: 'c1-l5',
        courseId: 'course-1',
        number: '1.5',
        title: 'Standard Cube Notation (R L U D F B)',
        duration: '5 min',
        difficulty: 'Beginner',
        objective: 'Read and execute single letters, primes (′), and doubles (2) effortlessly.',
        explanation: [
          'Each face is named by its position relative to you: R (Right), L (Left), U (Up), D (Down), F (Front), B (Back).',
          'A plain letter like R means turn that face 90° clockwise AS IF you were staring straight at that face.',
          'An apostrophe (R′) means 90° counterclockwise (often pronounced "R prime"). A 2 (R2) means a 180° half-turn in either direction.',
        ],
        steps: [
          'Hit Demo to watch R, U, R′, U′ execute in sequence.',
          'Remember the classic trap: L′ rotates upward on the left face because clockwise is viewed from the left side.',
        ],
        demoAlgorithm: "R U R' U' F R2 D'",
        commonMistakes: [
          'Turning L or B clockwise from the Front perspective instead of facing that side directly.',
          'Forgetting that R2 and R2′ land in the exact same position.',
        ],
        troubleshooting: [
          'Whenever unsure about L′, B, or D, orbit the camera straight onto that face and turn clockwise/counterclockwise.',
        ],
        exercisePrompt: 'Perform the sequence R U R′ U′ using the face controls or keyboard (R, U, Shift+R, Shift+U).',
        exerciseTarget: { type: 'perform-alg', algorithm: "R U R' U'" },
        knowledgeCheck: {
          question: 'What does the notation F′ tell you to do?',
          options: ['Turn Front 90° clockwise', 'Turn Front 90° counterclockwise', 'Turn Front 180°', 'Rotate the whole cube'],
          correctIndex: 1,
          explanation: 'The prime symbol (′) always means a 90° counterclockwise turn when looking straight at that face.',
        },
        xp: 60,
      },
      {
        id: 'c1-l6',
        courseId: 'course-1',
        number: '1.6',
        title: 'Introduction to Algorithms & Triggers',
        duration: '4 min',
        difficulty: 'Beginner',
        objective: 'Learn why short muscle-memory triggers like R U R′ U′ unlock the entire cube.',
        explanation: [
          'An algorithm is simply a repeatable sequence of face turns that produces a predictable change while preserving pieces you already solved.',
          'Great cubers don’t memorise 12 individual letters — they group moves into fluid 4-move "triggers" like the Righty Trigger (R U R′ U′).',
          'Remarkably, applying R U R′ U′ six consecutive times brings every single piece right back to its starting spot!',
        ],
        steps: [
          'Watch the Righty Trigger demonstration execute smoothly.',
          'Notice how it affects only the right-front column and top layer.',
        ],
        demoAlgorithm: "R U R' U' R U R' U' R U R' U'",
        commonMistakes: [
          'Stopping halfway through an algorithm when the bottom layer temporarily looks broken.',
        ],
        troubleshooting: [
          'Trust the final move — the first layer snaps back together at the end of the sequence.',
        ],
        exercisePrompt: 'Perform R U R′ U′ twice (or explore how 6 repeats return to solved).',
        exerciseTarget: { type: 'perform-alg', algorithm: "R U R' U'" },
        knowledgeCheck: {
          question: 'How many times must you repeat R U R′ U′ to return a solved cube back to solved?',
          options: ['2 times', '4 times', '6 times', '12 times'],
          correctIndex: 2,
          explanation: 'The Righty Trigger (Sexy Move) has mathematical order 6.',
        },
        xp: 60,
      },
    ],
  },
  {
    id: 'course-2',
    number: '02',
    title: 'Solve Your First Cube!',
    subtitle: '7 easy floors from messy to solved',
    level: 'Hero',
    description:
      'Go step by step with Cuby to build the White Cross, Sunny Top Face, and solve the whole cube!',
    accentColor: '#10B981',
    skills: ['White Cross', 'White Corners', 'Middle Edges', 'Yellow Cross & OLL', 'PLL Finish'],
    lessons: [
      {
        id: 'c2-l1',
        courseId: 'course-2',
        number: '2.1',
        title: 'Stage 1: The White Cross',
        duration: '6 min',
        difficulty: 'Beginner',
        objective: 'Solve all 4 white edges on the bottom (D) face with matching side colours.',
        explanation: [
          'Start with the Yellow centre on top and White on the bottom. Find the 4 edge pieces that contain a White sticker.',
          'Each white edge has a second colour (Blue, Red, Green, or Orange). Before dropping it onto the bottom face, align that second colour with its matching side centre.',
          'A true white cross isn’t just a plus sign on the bottom — each edge’s side colour must form a vertical two-sticker match with its centre.',
        ],
        steps: [
          'Find a white edge in the top layer with white facing upward.',
          'Turn U until its side colour matches the centre directly below it.',
          'Execute F2 (or R2/B2/L2) to flip it straight down into the solved white cross.',
        ],
        setupAlgorithm: 'F2 R2',
        demoAlgorithm: 'R2 F2',
        highlightStage: 'white-cross',
        commonMistakes: [
          'Creating a white plus sign without aligning the side colours with their centres.',
          'Breaking an already placed cross edge while inserting a new one.',
        ],
        troubleshooting: [
          'If an edge lands flipped (white on the side), execute U′ R′ F R relative to that front face to flip it cleanly into place.',
        ],
        exercisePrompt: 'Complete the missing Front and Right white cross edges to verify the stage turns green.',
        exerciseTarget: { type: 'stage', stage: 'whiteCross' },
        knowledgeCheck: {
          question: 'When is a white cross edge truly solved?',
          options: [
            'Whenever its white sticker touches the white face',
            'When white touches the white centre AND its second colour matches the adjacent side centre',
            'When all 4 edges sit on top next to yellow',
            'Only after the corners are inserted',
          ],
          correctIndex: 1,
          explanation: 'Every cross edge must match both the white bottom centre and its corresponding side centre.',
        },
        xp: 80,
      },
      {
        id: 'c2-l2',
        courseId: 'course-2',
        number: '2.2',
        title: 'Stage 2: White Corners',
        duration: '6 min',
        difficulty: 'Beginner',
        objective: 'Insert all 4 white corners into the bottom layer using the Righty Trigger.',
        explanation: [
          'With the white cross complete on the bottom, look in the top layer for corner pieces carrying a White sticker.',
          'Move the target corner directly above the bottom slot where it belongs (between the two side centres that match its other two colours).',
          'Hold that slot on your Front-Right, then repeat R U R′ U′ (1, 3, or 5 times) until the white sticker faces straight down and side colours align.',
        ],
        steps: [
          'Locate a white corner in the top layer (U).',
          'Turn U to place it directly above its matching pair of side centres.',
          'Repeat R U R′ U′ until it locks cleanly into the bottom-right slot.',
        ],
        setupAlgorithm: "R U R' U'",
        demoAlgorithm: "R U R' U' R U R' U' R U R' U' R U R' U' R U R' U'",
        highlightStage: 'white-corners',
        commonMistakes: [
          'Skipping the final U′ at the end of the trigger.',
          'Inserting a corner into a slot that does not match its two non-white colours.',
        ],
        troubleshooting: [
          'If a white corner is trapped in the wrong bottom slot, hold it at Front-Right and run R U R′ U′ once to pop it out to the top layer.',
        ],
        exercisePrompt: 'Insert the front-right white corner using R U R′ U′ (repeat until White Corners stage completes).',
        exerciseTarget: { type: 'stage', stage: 'whiteCorners' },
        knowledgeCheck: {
          question: 'Which trigger inserts any white corner positioned above the Front-Right slot?',
          options: ['R U R′ U′', 'F2 U2', 'M2 E2', 'R2 B2'],
          correctIndex: 0,
          explanation: 'Repeating R U R′ U′ cleanly inserts and orients the corner above Front-Right in at most 5 repetitions.',
        },
        xp: 90,
      },
      {
        id: 'c2-l3',
        courseId: 'course-2',
        number: '2.3',
        title: 'Stage 3: Middle Layer Edges',
        duration: '7 min',
        difficulty: 'Beginner',
        objective: 'Solve all 4 middle-layer edges without breaking your completed white first layer.',
        explanation: [
          'Look strictly in the top layer (U) for edge pieces that do NOT contain Yellow.',
          'Turn U until the front sticker of that edge matches its front centre, forming a short vertical bar.',
          'Look at the edge’s top sticker: if it belongs on the Right, push it away with U and run the Right Insert (U R U′ R′ U′ F′ U F). If Left, push away with U′ and run the Left Insert (U′ L′ U L U F U′ F′).',
        ],
        steps: [
          'Align a non-yellow top edge with its matching front centre.',
          'Push it away from its destination side.',
          'Execute the Right or Left insertion algorithm smoothly.',
        ],
        setupAlgorithm: "F' U' F U R U R' U'",
        demoAlgorithm: "U R U' R' U' F' U F",
        highlightStage: 'middle-layer',
        commonMistakes: [
          'Accidentally picking an edge that contains a Yellow sticker.',
          'Turning toward the target slot instead of away on the first U / U′ move.',
        ],
        troubleshooting: [
          'If no non-yellow edges remain on top but the middle layer isn’t solved, insert any top edge into an unsolved slot to eject the trapped edge.',
        ],
        exercisePrompt: 'Use U R U′ R′ U′ F′ U F to insert the front-right middle edge and complete the first two layers.',
        exerciseTarget: { type: 'stage', stage: 'middleLayer' },
        knowledgeCheck: {
          question: 'Which edge pieces do you look for during Stage 3 (Middle Layer)?',
          options: ['Edges with Yellow', 'Edges with White', 'Top-layer edges WITHOUT Yellow', 'Corner pieces'],
          correctIndex: 2,
          explanation: 'Middle-layer edges never contain White (bottom) or Yellow (top).',
        },
        xp: 100,
      },
      {
        id: 'c2-l4',
        courseId: 'course-2',
        number: '2.4',
        title: 'Stage 4: The Yellow Cross',
        duration: '6 min',
        difficulty: 'Beginner',
        objective: 'Recognise the Dot, L-Shape, and Line patterns and form a Yellow Cross on top.',
        explanation: [
          'Ignore the corners and side colours for now — focus solely on the 4 top edges showing Yellow.',
          'You will always see one of four states: Dot (0 yellow edges), L-shape (2 adjacent), Line (2 opposite), or Cross (all 4 solved).',
          'Apply F R U R′ U′ F′ with the Line held horizontally (Left–Right) or the L-shape in the Back-Left corner (9 o’clock).',
        ],
        steps: [
          'Dot → run F R U R′ U′ F′ from any angle to reach the L-shape.',
          'L-shape → rotate U so it sits at Back–Left, then run F R U R′ U′ F′ to reach the Line.',
          'Line → rotate U so it runs Left–Right horizontally, then run F R U R′ U′ F′ to complete the Cross.',
        ],
        setupAlgorithm: "F U R U' R' F'",
        demoAlgorithm: "F R U R' U' F'",
        highlightStage: 'yellow-cross',
        commonMistakes: [
          'Holding the Line vertically (Front–Back) instead of horizontally (Left–Right).',
          'Getting distracted by yellow corner stickers when identifying the edge pattern.',
        ],
        troubleshooting: [
          'Always re-check strictly the 4 edge positions around the yellow centre after each algorithm.',
        ],
        exercisePrompt: 'Execute F R U R′ U′ F′ to turn the line into a completed yellow cross.',
        exerciseTarget: { type: 'stage', stage: 'yellowCross' },
        knowledgeCheck: {
          question: 'How should you hold the yellow L-shape before running F R U R′ U′ F′?',
          options: ['Front-Right', 'Back-Left (9 o’clock)', 'Front-Left', 'Any angle works'],
          correctIndex: 1,
          explanation: 'Placing the L-shape in the Back-Left converts it cleanly into the horizontal Line on the next step.',
        },
        xp: 100,
      },
      {
        id: 'c2-l5',
        courseId: 'course-2',
        number: '2.5',
        title: 'Stage 5: Orienting the Yellow Face',
        duration: '6 min',
        difficulty: 'Beginner',
        objective: 'Use Sune (R U R′ U R U2 R′) to turn all 4 yellow corners upward.',
        explanation: [
          'Count how many yellow corner stickers currently point straight up on the U face.',
          'If 0 corners point up, rotate U until a yellow sticker faces Left on the Front-Left corner. If 1 corner (Fish/Sune), place it at Front-Left. If 2 corners, place a corner with yellow facing Front at Front-Left.',
          'Execute Sune: R U R′ U R U2 R′. Repeat checking the count until all 9 top stickers are solid Yellow.',
        ],
        steps: [
          'Position the target corner according to the 0 / 1 / 2 rule.',
          'Perform R U R′ U R U2 R′.',
          'Re-count top yellow corners and repeat if needed.',
        ],
        setupAlgorithm: "R U2 R' U' R U' R'",
        demoAlgorithm: "R U R' U R U2 R'",
        highlightStage: 'yellow-face',
        commonMistakes: [
          'Confusing R U R′ U′ (righty trigger) with R U R′ U R U2 R′ (Sune).',
          'Forgetting the final R′ at the end of Sune.',
        ],
        troubleshooting: [
          'As long as your first two layers stay intact, keep applying the 0 / 1 / 2 placement rule — Sune is guaranteed to reach a solid yellow face.',
        ],
        exercisePrompt: 'Execute Sune (R U R′ U R U2 R′) to finish the solid yellow top face.',
        exerciseTarget: { type: 'stage', stage: 'yellowFace' },
        knowledgeCheck: {
          question: 'When exactly 1 yellow corner points up on the top face, where should you place it before executing Sune?',
          options: ['Front-Left', 'Back-Right', 'Front-Right', 'Back-Left'],
          correctIndex: 0,
          explanation: 'Placing the single oriented yellow corner at Front-Left sets up Sune correctly.',
        },
        xp: 110,
      },
      {
        id: 'c2-l6',
        courseId: 'course-2',
        number: '2.6',
        title: 'Stage 6: Positioning Yellow Corners',
        duration: '6 min',
        difficulty: 'Beginner',
        objective: 'Permute all 4 top corners so every pair of corners matches its adjacent side colours.',
        explanation: [
          'Check the 4 top side faces for "headlights" — two corner stickers of the same colour on the same face.',
          'If you find headlights, rotate U to put them on the Back face. (If none exist, run the algorithm once from any angle to create them.)',
          'Execute A-Perm: R′ F R′ B2 R F′ R′ B2 R2. All 4 faces will now have matching headlights; align U to match centres.',
        ],
        steps: [
          'Rotate U until matching headlights sit on the Back face.',
          'Run R′ F R′ B2 R F′ R′ B2 R2.',
          'Turn U so every corner aligns with its side centre.',
        ],
        setupAlgorithm: "R2 B2 R F R' B2 R F' R",
        demoAlgorithm: "R' F R' B2 R F' R' B2 R2",
        highlightStage: 'yellow-corners',
        commonMistakes: [
          'Putting headlights in Front instead of on the Back face.',
          'Performing B instead of B2.',
        ],
        troubleshooting: [
          'Remember: B2 is a full 180° turn of the back face. Go slowly until the motion feels natural.',
        ],
        exercisePrompt: 'Run R′ F R′ B2 R F′ R′ B2 R2 to align the top corners.',
        exerciseTarget: { type: 'stage', stage: 'yellowCorners' },
        knowledgeCheck: {
          question: 'Where should matching corner headlights be positioned before executing R′ F R′ B2 R F′ R′ B2 R2?',
          options: ['Front face', 'Back face', 'Left face', 'Right face'],
          correctIndex: 1,
          explanation: 'Keeping headlights at the Back preserves those two solved corners while cycling the other pair.',
        },
        xp: 120,
      },
      {
        id: 'c2-l7',
        courseId: 'course-2',
        number: '2.7',
        title: 'Stage 7: Positioning Yellow Edges & Complete Solve',
        duration: '5 min',
        difficulty: 'Beginner',
        objective: 'Cycle the final top edges with Ua-Perm and finish the entire Rubik’s Cube.',
        explanation: [
          'You are one algorithm away from your first complete solve! Look for one completely solved top side bar (3 matching stickers in a row).',
          'Place that solved bar on the Back face (if none exist yet, run Ua-Perm once from any angle).',
          'Run Ua-Perm: R U′ R U R U R U′ R′ U′ R2 once or twice until every single sticker aligns!',
        ],
        steps: [
          'Align the single solved side face to the Back.',
          'Execute R U′ R U R U R U′ R′ U′ R2.',
          'Celebrate your solved cube — or run Ua-Perm once more if it cycles the other way.',
        ],
        setupAlgorithm: "R2 U R U R' U' R' U' R' U R'",
        demoAlgorithm: "R U' R U R U R U' R' U' R2",
        highlightStage: 'yellow-edges',
        commonMistakes: [
          'Accidentally skipping the middle U or mixing up U and U′.',
        ],
        troubleshooting: [
          'If you prefer to solve the opposite cycle in one shot, learn Ub-Perm (the exact inverse) in the Algorithm Lab.',
        ],
        exercisePrompt: 'Execute R U′ R U R U R U′ R′ U′ R2 to solve the entire 3×3×3 cube!',
        exerciseTarget: { type: 'stage', stage: 'solved' },
        knowledgeCheck: {
          question: 'When executing Ua-Perm to finish the cube, where does the solved side bar go?',
          options: ['Front', 'Left', 'Right', 'Back'],
          correctIndex: 3,
          explanation: 'Ua-Perm holds the Back edge fixed while cycling the Front, Left, and Right edges.',
        },
        xp: 200,
      },
    ],
  },
  {
    id: 'course-3',
    number: '03',
    title: 'Turbo Speed Tricks (CFOP)',
    subtitle: 'Fast pairing and clever top shortcuts',
    level: 'Fast Cuber',
    description:
      'Zoom way faster by pairing corners and middle edges together like puzzle buddies!',
    accentColor: '#F59E0B',
    skills: ['Cross efficiency', 'Intuitive F2L', 'Two-Look OLL', 'Two-Look PLL'],
    lessons: [
      {
        id: 'c3-l1',
        courseId: 'course-3',
        number: '3.1',
        title: 'Efficient Bottom Cross Planning',
        duration: '5 min',
        difficulty: 'Intermediate',
        objective: 'Solve all 4 white cross edges in 8 moves or fewer directly on the bottom face.',
        explanation: [
          'In beginner solving, you match each edge to its centre one at a time. In CFOP, you solve edges relative to each other first, then align all 4 simultaneously with a single D turn.',
          'Remember the relative order of side centres going clockwise from above: Blue → Red → Green → Orange (wait: looking from Top with Blue Front, Red is on the Right, Green Back, Orange Left).',
          'Use WCA 15-second inspection time to trace at least 3 cross edges before your first move.',
        ],
        steps: [
          'Identify all 4 white edges during inspection.',
          'Insert them relative to each other regardless of side centres.',
          'Finish with a single D, D′, or D2 adjustment.',
        ],
        setupAlgorithm: 'R2 F2 D',
        demoAlgorithm: "D' F2 R2",
        highlightStage: 'white-cross',
        commonMistakes: [
          'Solving the cross on top (daisy) instead of directly on the bottom.',
        ],
        troubleshooting: [
          'Practise solving the cross blindfolded after inspecting for 15 seconds.',
        ],
        exercisePrompt: 'Run D′ F2 R2 to align and complete a shifted cross efficiently.',
        exerciseTarget: { type: 'stage', stage: 'whiteCross' },
        knowledgeCheck: {
          question: 'How many moves does every valid 3×3×3 cross take at most with optimal planning?',
          options: ['4 moves', '8 moves', '15 moves', '20 moves'],
          correctIndex: 1,
          explanation: 'Every 3×3×3 cross can mathematically be solved in 8 moves or fewer (average ~5.8).',
        },
        xp: 120,
      },
      {
        id: 'c3-l2',
        courseId: 'course-3',
        number: '3.2',
        title: 'Intuitive F2L Pairing & Insertion',
        duration: '8 min',
        difficulty: 'Intermediate',
        objective: 'Combine a white corner and its matching middle edge into a single pair and insert together.',
        explanation: [
          'First Two Layers (F2L) is the single biggest speed jump in cubing. Instead of 8 separate corner + edge insertions, you make 4 connected pairs.',
          'Three golden cases cover almost every F2L pair: opposite top colours (pair and insert in 3 moves), same top colours (hide corner, move edge alongside, insert), and white facing up (match edge with centre, tip corner onto it).',
        ],
        steps: [
          'Bring both the target corner and matching edge into the top layer.',
          'Separate them so their top stickers tell you which case you have.',
          'Pair them together, then insert smoothly with R U′ R′ or U R U′ R′.',
        ],
        setupAlgorithm: "R U R' U'",
        demoAlgorithm: "U R U' R'",
        highlightStage: 'middle-layer',
        commonMistakes: [
          'Memorising 41 F2L algorithms mechanically before grasping how hiding pieces works.',
        ],
        troubleshooting: [
          'Always hide pieces in empty slots so you don’t break pairs you already completed.',
        ],
        exercisePrompt: 'Insert the prepared F2L pair using U R U′ R′.',
        exerciseTarget: { type: 'perform-alg', algorithm: "U R U' R'" },
        knowledgeCheck: {
          question: 'What makes F2L faster than the Beginner Method?',
          options: ['It uses fewer colours', 'It solves each corner and matching edge simultaneously as one pair', 'It skips the white cross', 'It ignores orientation'],
          correctIndex: 1,
          explanation: 'Solving corner + edge together cuts average move count by ~25–30 moves per solve.',
        },
        xp: 140,
      },
      {
        id: 'c3-l3',
        courseId: 'course-3',
        number: '3.3',
        title: 'Two-Look OLL & Two-Look PLL Overview',
        duration: '7 min',
        difficulty: 'Intermediate',
        objective: 'Solve the entire Last Layer using only 16 total algorithms (10 OLL + 6 PLL).',
        explanation: [
          'Two-Look OLL splits yellow orientation into (1) making the yellow cross (3 algs) and (2) orienting the corners (7 algs including Sune, Antisune, and Headlights).',
          'Two-Look PLL splits permutation into (1) positioning corners using T-Perm or Y-Perm, and (2) cycling edges using Ua, Ub, H, or Z-Perm.',
          'Together, these 16 algorithms comfortably take dedicated cubers well below 25 seconds.',
        ],
        steps: [
          'Try T-Perm in the demo to see how it swaps two adjacent corners and edges simultaneously.',
          'Head to the Algorithm Lab to bookmark and drill all 2-Look OLL/PLL cases.',
        ],
        setupAlgorithm: "R U R' U' R' F R2 U' R' U' R U R' F'",
        demoAlgorithm: "R U R' U' R' F R2 U' R' U' R U R' F'",
        highlightStage: 'yellow-corners',
        commonMistakes: [
          'Trying to learn all 57 OLLs before mastering clean 2-Look recognition.',
        ],
        troubleshooting: [
          'Drill one new algorithm per day until execution requires zero conscious thought.',
        ],
        exercisePrompt: 'Execute T-Perm (R U R′ U′ R′ F R2 U′ R′ U′ R U R′ F′) to solve the prepared case.',
        exerciseTarget: { type: 'stage', stage: 'solved' },
        knowledgeCheck: {
          question: 'Which two corner PLL algorithms cover all corner cases in Two-Look PLL?',
          options: ['H-Perm and Z-Perm', 'T-Perm (adjacent) and Y-Perm (diagonal)', 'Sune and Antisune', 'M2 and E2'],
          correctIndex: 1,
          explanation: 'T-Perm swaps adjacent corners when you have headlights; Y-Perm swaps diagonal corners when you do not.',
        },
        xp: 150,
      },
    ],
  },
  {
    id: 'course-4',
    number: '04',
    title: 'Pro Cuber Secrets',
    subtitle: 'Super-fast recognition and finger tricks',
    level: 'Champion',
    description:
      'Spot patterns in a blink, use smooth finger tricks, and solve with zero pauses!',
    accentColor: '#EF4444',
    skills: ['2-sided PLL recognition', 'Back-slot F2L', 'Slice-move fluency', 'TPS control'],
    lessons: [
      {
        id: 'c4-l1',
        courseId: 'course-4',
        number: '4.1',
        title: 'Lookahead & Pause Elimination',
        duration: '6 min',
        difficulty: 'Advanced',
        objective: 'Learn to track your next F2L pair while your hands execute the current insertion.',
        explanation: [
          'Fast cubing isn’t frantic hand speed — it is turning smoothly with zero pauses between steps.',
          'Slow down to 70% of your max speed during practice solves and force your eyes to never watch the pair you are currently inserting.',
          'Solving into the back slots first keeps your best view completely open for spotting remaining front pieces.',
        ],
        steps: [
          'Practice metronome turning at 2 moves per second with zero pauses.',
          'Always insert back F2L pairs first so unsolved pieces stay in front.',
        ],
        demoAlgorithm: "R U R' U' R' F R F'",
        commonMistakes: [
          'Turning too fast during F2L and freezing for 1.5 seconds between pairs.',
        ],
        troubleshooting: [
          'Record a solve and count pause duration — cutting pauses beats raising raw TPS every time.',
        ],
        exercisePrompt: 'Execute 4 smooth moves on the 3D cube focusing on steady rhythm.',
        exerciseTarget: { type: 'moves-count', minMoves: 4 },
        knowledgeCheck: {
          question: 'Which habit most reliably improves F2L lookahead?',
          options: [
            'Turning as fast as physically possible',
            'Turning slower with zero pauses while tracking the next pair',
            'Memorising all 57 OLLs first',
            'Solving front slots before back slots',
          ],
          correctIndex: 1,
          explanation: 'Smooth, steady turning lets your eyes track upcoming pieces and removes recognition pauses.',
        },
        xp: 160,
      },
      {
        id: 'c4-l2',
        courseId: 'course-4',
        number: '4.2',
        title: 'Finger-Trick Optimization & Slice Moves',
        duration: '6 min',
        difficulty: 'Advanced',
        objective: 'Eliminate wrist regrips and execute M/U PLLs (H, Z, Ua, Ub) fluidly.',
        explanation: [
          'Every time you let go of the cube to regrip, you burn 0.25 seconds. Learn to keep your thumbs on the Front face and use index/ring flicks for U and D turns.',
          'Master the M2 double-flick (left ring finger immediately followed by left middle finger) to make H-Perm and Z-Perm effortless.',
        ],
        steps: [
          'Watch H-Perm run using pure M2 and U moves.',
          'Count how many fewer regrips it takes than outer-layer turns.',
        ],
        setupAlgorithm: 'M2 U M2 U2 M2 U M2',
        demoAlgorithm: 'M2 U M2 U2 M2 U M2',
        highlightStage: 'yellow-edges',
        commonMistakes: [
          'Doing two identical M′ pulls with the same finger instead of a smooth ring-middle double flick.',
        ],
        troubleshooting: [
          'Anchor your right thumb gently on the Front-Right edge while flicking M slices.',
        ],
        exercisePrompt: 'Execute H-Perm (M2 U M2 U2 M2 U M2) to solve the prepared opposite edge swap.',
        exerciseTarget: { type: 'stage', stage: 'solved' },
        knowledgeCheck: {
          question: 'Which two fingers typically perform an efficient M2 double flick?',
          options: ['Thumb then pinky', 'Ring finger then middle finger', 'Index then thumb', 'Whole wrist rotation'],
          correctIndex: 1,
          explanation: 'Rolling your ring finger followed by your middle finger executes M2 smoothly in one motion.',
        },
        xp: 170,
      },
    ],
  },
  {
    id: 'course-5',
    number: '05',
    title: 'Beat the Clock!',
    subtitle: 'Timer skills and awesome competition fun',
    level: 'Racer',
    description:
      'Learn how to inspect your scramble like a champ, stay calm, and beat your own best time!',
    accentColor: '#8B5CF6',
    skills: ['WCA Inspection', 'Ao5 / Ao12 tracking', 'Competition mindset', 'Deliberate practice'],
    lessons: [
      {
        id: 'c5-l1',
        courseId: 'course-5',
        number: '5.1',
        title: 'WCA Inspection & Competition Discipline',
        duration: '5 min',
        difficulty: 'Intermediate',
        objective: 'Master the 15-second inspection countdown and understand +2 / DNF penalties.',
        explanation: [
          'In official World Cube Association competitions, competitors get up to 15 seconds to inspect the scrambled cube without turning any layers.',
          'Starting between 15 and 17 seconds adds a +2 second penalty. Starting after 17 seconds results in a DNF (Did Not Finish).',
          'An Average of 5 (Ao5) removes your fastest and slowest solve and averages the middle three — rewarding consistency as much as raw speed.',
        ],
        steps: [
          'Open the Timer workspace and enable 15s Inspection mode.',
          'Complete 5 solves to unlock your real tracked Ao5 and consistency score.',
        ],
        commonMistakes: [
          'Focusing only on single lucky PBs instead of tracking Ao5 and Ao12.',
        ],
        troubleshooting: [
          'Use the timer’s stage notes to log recurring mistakes (e.g., "missed cross pair" or "slow G-perm").',
        ],
        exercisePrompt: 'Run 3 practice moves to simulate starting cleanly after inspection.',
        exerciseTarget: { type: 'moves-count', minMoves: 3 },
        knowledgeCheck: {
          question: 'How is an official WCA Average of 5 (Ao5) calculated?',
          options: [
            'Average of all 5 solves',
            'Median single solve',
            'Drop the single best and single worst solves, then average the remaining 3',
            'Average of the fastest 3 solves',
          ],
          correctIndex: 2,
          explanation: 'WCA trims the best and worst results so one outlier or DNF does not dominate the average.',
        },
        xp: 120,
      },
    ],
  },
  {
    id: 'course-6',
    number: '06',
    title: 'Cool Cube Cousins!',
    subtitle: '2×2, 4×4, Pyraminx, Skewb & Megaminx',
    level: 'Adventurer',
    description:
      'See how the tricks you already know unlock triangles, giant 4×4s, and starry 12-sided puzzles!',
    accentColor: '#06B6D4',
    skills: ['2×2 Ortega', '4×4 Reduction & Parity', 'Pyraminx tips', 'Megaminx last layer'],
    lessons: [
      {
        id: 'c6-l1',
        courseId: 'course-6',
        number: '6.1',
        title: 'From 3×3×3 to Other Twisty Puzzles',
        duration: '5 min',
        difficulty: 'Intermediate',
        objective: 'Understand which 3×3×3 concepts directly solve 2×2, 4×4, 5×5, Pyraminx, Skewb, and Megaminx.',
        explanation: [
          '2×2×2 (Pocket Cube): Think of it as a 3×3×3 with no centres or edges — Sune, T-Perm, and Y-Perm solve it immediately.',
          '4×4×4 & 5×5×5: Solved by "Reduction" — pair centres into blocks, pair matching edges, then solve the remaining shell exactly like a 3×3×3 (with 2 special parity cases on even-layered cubes).',
          'Pyraminx & Skewb: Intuitive rotational puzzles built around simple 4-move Sledgehammer triggers you already know.',
          'Megaminx: A 12-sided dodecahedron whose entire bottom 11 faces are solved with repeated 3×3×3 F2L intuition.',
        ],
        steps: [
          'Review the transfer table below after mastering the 3×3×3 beginner solve.',
          'Note: Interactive 3D simulations inside CUBEVERSE currently focus deeply on accuracy for the 3×3×3 cube; these modules serve as your conceptual roadmap to new puzzles.',
        ],
        demoAlgorithm: 'M2 E2 S2',
        commonMistakes: [
          'Trying to learn 4×4×4 parity algorithms before mastering 3×3×3 edge pairing.',
        ],
        troubleshooting: [
          'Focus on finishing a sub-60s 3×3×3 average first — every other puzzle becomes twice as fast to learn.',
        ],
        exercisePrompt: 'Run 4 moves on the 3×3×3 to remember how corner triggers carry directly into 2×2 and Megaminx.',
        exerciseTarget: { type: 'moves-count', minMoves: 4 },
        knowledgeCheck: {
          question: 'Which solving method reduces a 4×4×4 or 5×5×5 into a giant 3×3×3?',
          options: ['Ortega', 'Reduction', 'Roux', 'Corner-First'],
          correctIndex: 1,
          explanation: 'Reduction groups centres and pairs edges so you can finish the puzzle like a standard 3×3×3.',
        },
        xp: 100,
      },
    ],
  },
];

export const ALL_LESSONS: LessonData[] = COURSES.flatMap((c) => c.lessons);
