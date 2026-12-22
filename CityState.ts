import { CivilizationRegistry } from '@civ-clone/core-civilization/CivilizationRegistry';
import { DataObject } from '@civ-clone/core-data-object/DataObject';
import { EntityRegistry } from '@civ-clone/core-registry/EntityRegistry';
import Player from '@civ-clone/core-player/Player';
import { defineExtension } from '@civ-clone/core-game/Extension';

/** That `player` is a city state. */
export class CityState extends DataObject {
  private _player: Player;

  constructor(player: Player) {
    super();

    this._player = player;

    this.addKey('player');
  }

  player(): Player {
    return this._player;
  }
}

export class CityStateRegistry extends EntityRegistry<CityState> {
  constructor() {
    super(CityState);
  }
}

/** Each game's city states, saved with it. A game with none writes nothing of it. */
export const cityStates = defineExtension('base-city-state:players', {
  create: () => new CityStateRegistry(),
  disposition: 'state',
});

/**
 * The civilizations that only ever play as a city state: a nation of one city, such as Venice or Singapore. They are
 *  kept apart from the game's own civilizations, so none is drawn for an ordinary player, rebels or a comeback. A save
 *  can still name them. Any other civilization may be a city state too (`makeCityState`).
 */
export const cityStateCivilizations = defineExtension(
  'base-city-state:civilizations',
  {
    create: () => new CivilizationRegistry(),
    disposition: 'classes',
  }
);

export default CityState;
