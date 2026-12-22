import Game from '@civ-clone/core-game/Game';
/** The ids of the rules `registerCityStates` adds, for a set that switches one off: the same whichever feature asks. */
export declare const cityStateRuleIds: {
  readonly conquest: 'base-city-state:player/counts-for-conquest';
  readonly found: 'base-city-state:player/spawn/found-city';
  readonly respawns: 'base-city-state:player/respawns';
};
/**
 * What `game` needs to have city states, once however many times it is asked:
 *
 * - the limits on how many cities a player may have (`registerCityLimit`);
 * - its one city is founded where it starts, by the first unit the rule set gives it that can. With none that can, it
 *   starts with its units, and may found it later;
 * - it doesn't count for conquest: it neither wins by it nor stands in its way;
 * - once defeated, it doesn't come back.
 *
 * With no city state in the game, none of it changes anything.
 */
export declare const registerCityStates: (game: Game) => void;
export default registerCityStates;
