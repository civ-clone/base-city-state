import { CivilizationRegistry } from '@civ-clone/core-civilization/CivilizationRegistry';
import { DataObject } from '@civ-clone/core-data-object/DataObject';
import { EntityRegistry } from '@civ-clone/core-registry/EntityRegistry';
import Player from '@civ-clone/core-player/Player';
/** That `player` is a city state. */
export declare class CityState extends DataObject {
  private _player;
  constructor(player: Player);
  player(): Player;
}
export declare class CityStateRegistry extends EntityRegistry<CityState> {
  constructor();
}
/** Each game's city states, saved with it. A game with none writes nothing of it. */
export declare const cityStates: import('@civ-clone/core-game/Extension').Extension<CityStateRegistry>;
/**
 * The civilizations that only ever play as a city state: a nation of one city, such as Venice or Singapore. They are
 *  kept apart from the game's own civilizations, so none is drawn for an ordinary player, rebels or a comeback. A save
 *  can still name them. Any other civilization may be a city state too (`makeCityState`).
 */
export declare const cityStateCivilizations: import('@civ-clone/core-game/Extension').Extension<CivilizationRegistry>;
export default CityState;
