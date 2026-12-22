import CityState from './CityState';
import CountsForConquest from '@civ-clone/base-game-end/Rules/CountsForConquest';
import Criterion from '@civ-clone/core-rule/Criterion';
import Effect from '@civ-clone/core-rule/Effect';
import FoundCity from '@civ-clone/base-unit-action-found-city/FoundCity';
import { FoundsCities } from '@civ-clone/base-unit-trait-founds-cities/FoundsCities';
import Game from '@civ-clone/core-game/Game';
import Low from '@civ-clone/core-rule/Priorities/Low';
import Player from '@civ-clone/core-player/Player';
import Respawns from '@civ-clone/base-game-end/Rules/Respawns';
import Spawn from '@civ-clone/core-player/Rules/Spawn';
import Tile from '@civ-clone/core-world/Tile';
import Unit from '@civ-clone/core-unit/Unit';
import { isCityState } from './cityStateOf';
import { registerCityLimit } from '@civ-clone/base-city-limit/registerCityLimit';

/** The ids of the rules `registerCityStates` adds, for a set that switches one off: the same whichever feature asks. */
export const cityStateRuleIds = {
  conquest: 'base-city-state:player/counts-for-conquest',
  found: 'base-city-state:player/spawn/found-city',
  respawns: 'base-city-state:player/respawns',
} as const;

// Games given the rules, so that two add-ons that both have city states can each ask.
const registered: WeakSet<Game> = new WeakSet();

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
export const registerCityStates = (game: Game): void => {
  if (registered.has(game)) {
    return;
  }

  registered.add(game);

  const cityState = (): Criterion<[Player, ...unknown[]]> =>
    new Criterion((player: Player): boolean => isCityState(game, player));

  registerCityLimit(game);

  game.classes.register(CityState);
  game.rules.register(
    new CountsForConquest(
      cityStateRuleIds.conquest,
      cityState(),
      new Effect((): boolean => false)
    ),
    new Respawns(
      cityStateRuleIds.respawns,
      cityState(),
      new Effect((): boolean => false)
    ),
    new Spawn(
      cityStateRuleIds.found,
      // Once the rule set has given it its units.
      new Low(),
      cityState(),
      new Effect((player: Player, tile: Tile): void => {
        const founder = game.units
          .getByTile(tile)
          .find(
            (unit: Unit): boolean =>
              unit.player() === player && unit.hasTrait(FoundsCities)
          );

        if (
          founder === undefined ||
          !tile.isLand() ||
          game.cities.getByTile(tile) !== null
        ) {
          return;
        }

        new FoundCity(
          tile,
          tile,
          founder,
          game.cityNames,
          game.rules,
          game.workedTiles
        ).perform();

        // Another civilization may have its name among its own cities', as Rome has Venice: no second city is given it.
        const city = game.cities.getByTile(tile);

        if (city !== null) {
          game.cityNames.claim(city.name());
        }
      })
    )
  );
};

export default registerCityStates;
