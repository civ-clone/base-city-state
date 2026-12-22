import Game from '@civ-clone/core-game/Game';
import Player from '@civ-clone/core-player/Player';
/** Whether `player` is a city state in `game`. */
export declare const isCityState: (game: Game, player: Player) => boolean;
/**
 * Makes `player` a city state for the rest of the game: they may have one city, and no more. Do it before they are given
 *  their units (`seatPlayers`), so that they start with it founded.
 */
export declare const makeCityState: (game: Game, player: Player) => void;
