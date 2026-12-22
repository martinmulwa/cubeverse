/**
 * CUBEVERSE — Centralized static image asset manifest.
 * Uses ES module imports so Vite fingerprints and deduplicates every asset in production builds.
 * @author MULWA
 */
import heroIsland from '../assets/images/kawaii_chibi_hero.jpg';
import cubyCelebrate from '../assets/images/kawaii_cuby_chibi.jpg';
import labBlueprint from '../assets/images/kawaii_lab_xray.jpg';
import worldAlgorithms from '../assets/images/kawaii_alg_waves.jpg';
import worldSpeedTimer from '../assets/images/kawaii_timer_sprint.jpg';
import worldVariants from '../assets/images/kawaii_variants_crew.jpg';
import courseBasics from '../assets/images/kawaii_learn_world.jpg';
import gamesArcade from '../assets/images/kawaii_games_arcade.jpg';
import trophyHero from '../assets/images/kawaii_trophy_party.jpg';

export const CUBE_ASSETS = {
  heroIsland,
  cubyCelebrate,
  cuby: cubyCelebrate,
  labBlueprint,
  worldAlgorithms,
  worldSpeedTimer,
  worldVariants,
  courseBasics,
  courseBeginner: heroIsland,
  courseSpeed: worldSpeedTimer,
  gamesArcade,
  trophyHero,
} as const;
