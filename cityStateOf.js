"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.makeCityState = exports.isCityState = void 0;
const CityState_1 = require("./CityState");
const limits_1 = require("@civ-clone/base-city-limit/limits");
/** Whether `player` is a city state in `game`. */
const isCityState = (game, player) => game.extension(CityState_1.cityStates).getBy('player', player).length > 0;
exports.isCityState = isCityState;
/**
 * Makes `player` a city state for the rest of the game: they may have one city, and no more. Do it before they are given
 *  their units (`seatPlayers`), so that they start with it founded.
 */
const makeCityState = (game, player) => {
    if ((0, exports.isCityState)(game, player)) {
        return;
    }
    game.extension(CityState_1.cityStates).register(new CityState_1.default(player));
    (0, limits_1.limitCities)(game, player, 1);
};
exports.makeCityState = makeCityState;
//# sourceMappingURL=cityStateOf.js.map