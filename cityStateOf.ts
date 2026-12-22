import CityState, { cityStates } from './CityState';
import Game from '@civ-clone/core-game/Game';
import Player from '@civ-clone/core-player/Player';
import { limitCities } from '@civ-clone/base-city-limit/limits';

/** Whether `player` is a city state in `game`. */
export const isCityState = (game: Game, player: Player): boolean =>
  game.extension(cityStates).getBy('player', player).length > 0;

/**
 * Makes `player` a city state for the rest of the game: they may have one city, and no more. Do it before they are given
 *  their units (`seatPlayers`), so that they start with it founded.
 */
export const makeCityState = (game: Game, player: Player): void => {
  if (isCityState(game, player)) {
    return;
  }

  game.extension(cityStates).register(new CityState(player));

  limitCities(game, player, 1);
};
