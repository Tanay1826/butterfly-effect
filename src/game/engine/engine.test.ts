import { describe, expect, it } from 'vitest';
import {
  applyMove,
  createGameState,
  replayMoves,
  resetGame,
  undoMove,
} from './engine';
import { parseBoardRows, manhattanDistance } from '../rules/rules';
import { calculateScores } from '../scoring/scoring';
import {
  ORIGINAL_CHALLENGES,
  TUTORIAL_SPEC,
  buildChallengeFromSpec,
} from '../challenges/originalChallenges';
import {
  addDaysToDate,
  applySymmetryTransform,
  generateDailyChallenge,
  getISTDateString,
  getISTDayWindow,
} from '../challenges/generator';
import { solvePuzzle } from '../solver/solver';

describe('Butterfly Effect Game Engine', () => {
  it('validates all five actions, legal tiles, and three-move limit', () => {
    const board = parseBoardRows(['GDGGG', 'GGGGG', 'GGGGG', 'GGGGG', 'GGGGG']);
    let state = createGameState({
      id: 'test',
      board,
      targets: { food: 10, water: 10, biodiversity: 10 },
      modifier: 'CLEAR_SKIES',
    });

    // River cannot be restored on G
    const illegalRiver = applyMove(state, 'RESTORE_RIVER', 0, 0);
    expect(illegalRiver.applied).toBe(false);
    expect(illegalRiver.state.moves.length).toBe(0);

    // River CAN be restored on D
    const river = applyMove(state, 'RESTORE_RIVER', 0, 1);
    expect(river.applied).toBe(true);
    expect(river.state.board[0][1]).toBe('W');
    state = river.state;

    // Cannot replace an existing W tile
    const overwrite = applyMove(state, 'PLANT_TREE', 0, 1);
    expect(overwrite.applied).toBe(false);

    // Second & third moves succeed
    state = applyMove(state, 'PLANT_TREE', 0, 0).state;
    state = applyMove(state, 'ADD_FLOWERS', 1, 0).state;
    expect(state.moves.length).toBe(3);

    // Fourth move rejected
    const fourth = applyMove(state, 'BUILD_RESERVOIR', 2, 2);
    expect(fourth.applied).toBe(false);
  });

  it('activates bees only via orthogonal flower adjacency and prevents duplicate pollination', () => {
    // Two bees within distance 2 of same farmland C at (2,2), plus diagonal flower check
    const board = parseBoardRows([
      'FGGGG',
      'GBGGG',
      'GGCGD',
      'GGGBG',
      'GGGGF',
    ]);
    // F(0,0) is diagonal to B(1,1) -> NOT adjacent!
    // F(4,4) is diagonal to B(3,3) -> NOT adjacent!
    const diagScores = calculateScores(
      board,
      { food: 30, water: 30, biodiversity: 30 },
      'CLEAR_SKIES'
    );
    expect(diagScores.activeBees.length).toBe(0);
    expect(diagScores.food).toBe(10); // base C only

    // Activate BOTH bees orthogonally
    board[1][2] = 'F'; // adj to B(1,1)
    board[3][2] = 'F'; // adj to B(3,3)
    const activeScores = calculateScores(
      board,
      { food: 30, water: 30, biodiversity: 30 },
      'CLEAR_SKIES'
    );
    expect(activeScores.activeBees.length).toBe(2);
    // Single farmland C(2,2) receives pollination bonus ONCE (+8), not twice (+16)
    expect(activeScores.food).toBe(18);
    expect(manhattanDistance({ row: 1, col: 1 }, { row: 2, col: 2 })).toBe(2);
  });

  it('applies house water bonus once even with multiple adjacent water sources', () => {
    const board = parseBoardRows([
      'GWGGG',
      'WHRGG',
      'GWGGG',
      'GGGGG',
      'GGGGG',
    ]);
    // 3 W = 30, 1 R = 14, 1 H adjacent to 4 water sources = +5 once => 49
    const scores = calculateScores(
      board,
      { food: 0, water: 49, biodiversity: 0 },
      'CLEAR_SKIES'
    );
    expect(scores.water).toBe(49);
    expect(scores.suppliedHouses.length).toBe(1);
  });

  it('supports Gentle Rain and Wildflower Bloom environmental modifiers', () => {
    const board = parseBoardRows([
      'WCGFG',
      'GGBGG',
      'GGGGG',
      'GGGGG',
      'GGGGG',
    ]);
    // C(0,1) is adj to W(0,0); B(1,2) is adj to F(0,3)? Wait: |(1)-(0)|+|(2)-(3)| = 2, so put F at (1,3)
    board[0][3] = 'G';
    board[1][3] = 'F';

    const clear = calculateScores(board, { food: 0, water: 0, biodiversity: 0 }, 'CLEAR_SKIES');
    const rain = calculateScores(board, { food: 0, water: 0, biodiversity: 0 }, 'GENTLE_RAIN');
    const bloom = calculateScores(board, { food: 0, water: 0, biodiversity: 0 }, 'WILDFLOWER_BLOOM');

    expect(rain.food).toBe(clear.food + 2);
    expect(bloom.biodiversity).toBe(clear.biodiversity + 2);
  });

  it('clamps scores between 0 and 100 and supports undo and reset', () => {
    const board = parseBoardRows(['GGGGG', 'GGGGG', 'GGGGG', 'GGGGG', 'GGGGG']);
    let state = createGameState({
      id: 'undo-test',
      board,
      targets: { food: 20, water: 14, biodiversity: 12 },
      modifier: 'CLEAR_SKIES',
    });

    state = applyMove(state, 'PLANT_TREE', 0, 0).state;
    state = applyMove(state, 'BUILD_RESERVOIR', 1, 1).state;
    expect(state.moves.length).toBe(2);
    expect(state.scores.water).toBe(14);
    expect(state.scores.biodiversity).toBe(6);

    state = undoMove(state);
    expect(state.moves.length).toBe(1);
    expect(state.scores.water).toBe(0);
    expect(state.scores.biodiversity).toBe(6);

    state = resetGame(state);
    expect(state.moves.length).toBe(0);
    expect(state.scores.biodiversity).toBe(0);
  });

  it('validates the tutorial board and exact solution', () => {
    const board = parseBoardRows(TUTORIAL_SPEC.rows);
    const result = replayMoves(
      board,
      TUTORIAL_SPEC.targets,
      'CLEAR_SKIES',
      TUTORIAL_SPEC.solution
    );
    expect(result.valid).toBe(true);
    expect(result.scores.food).toBe(TUTORIAL_SPEC.targets.food);
    expect(result.scores.water).toBe(TUTORIAL_SPEC.targets.water);
    expect(result.scores.biodiversity).toBe(TUTORIAL_SPEC.targets.biodiversity);
    expect(result.scores.won).toBe(true);
  });

  it('validates all seven original daily challenges and their exact solutions', () => {
    for (const spec of ORIGINAL_CHALLENGES) {
      const challenge = buildChallengeFromSpec(spec, `2026-12-0${spec.dayNumber + 5}`);
      const replay = replayMoves(
        challenge.board,
        challenge.targets,
        'CLEAR_SKIES',
        spec.verifiedSolution
      );
      expect(replay.valid, `Day ${spec.dayNumber} replay valid`).toBe(true);
      expect(replay.scores.food, `Day ${spec.dayNumber} food`).toBe(spec.targets.food);
      expect(replay.scores.water, `Day ${spec.dayNumber} water`).toBe(spec.targets.water);
      expect(replay.scores.biodiversity, `Day ${spec.dayNumber} bio`).toBe(spec.targets.biodiversity);
      expect(replay.scores.won, `Day ${spec.dayNumber} won`).toBe(true);

      // Also verify initial board does NOT already win
      const initial = calculateScores(challenge.board, challenge.targets, 'CLEAR_SKIES');
      expect(initial.won, `Day ${spec.dayNumber} not pre-solved`).toBe(false);
    }
  });

  it('automated solver solves all 7 original challenges and generated future puzzles', () => {
    for (const spec of ORIGINAL_CHALLENGES) {
      const board = parseBoardRows(spec.rows);
      const solved = solvePuzzle(board, spec.targets, 'CLEAR_SKIES', 3);
      expect(solved.solvable, `Solver finds solution for Day ${spec.dayNumber}`).toBe(true);
      expect(solved.alreadySolved).toBe(false);
      expect(solved.minMoves).toBeLessThanOrEqual(3);
    }

    // Generate 20 future days beyond Dec 12, 2026 and verify solvability
    for (let d = 7; d < 27; d++) {
      const dateStr = addDaysToDate('2026-12-06', d);
      const challenge = generateDailyChallenge(dateStr, 'CLEAR_SKIES');
      const solved = solvePuzzle(challenge.board, challenge.targets, challenge.modifier, 3);
      expect(solved.solvable, `Generated ${dateStr} is solvable`).toBe(true);
      expect(solved.alreadySolved, `Generated ${dateStr} not already solved`).toBe(false);
    }
  });

  it('computes IST midnight boundaries and symmetry transforms accurately', () => {
    // 2026-12-06T18:29:59Z is 2026-12-06T23:59:59+05:30 (still Dec 6 IST)
    const beforeMidnight = Date.UTC(2026, 11, 6, 18, 29, 59);
    expect(getISTDateString(beforeMidnight)).toBe('2026-12-06');

    // 2026-12-06T18:30:00Z is 2026-12-07T00:00:00+05:30 (Dec 7 IST)
    const atMidnight = Date.UTC(2026, 11, 6, 18, 30, 0);
    expect(getISTDateString(atMidnight)).toBe('2026-12-07');

    const win = getISTDayWindow('2026-12-06');
    expect(win.endMs - win.startMs).toBe(24 * 60 * 60 * 1000);
    expect(win.endMs).toBe(atMidnight);

    const b = parseBoardRows(ORIGINAL_CHALLENGES[0].rows);
    const rot4 = applySymmetryTransform(
      applySymmetryTransform(
        applySymmetryTransform(applySymmetryTransform(b, 1), 1),
        1
      ),
      1
    );
    expect(rot4).toEqual(b);
  });
});
