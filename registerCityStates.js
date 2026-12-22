"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.registerCityStates = exports.cityStateRuleIds = void 0;
const CityState_1 = require("./CityState");
const CountsForConquest_1 = require("@civ-clone/base-game-end/Rules/CountsForConquest");
const Criterion_1 = require("@civ-clone/core-rule/Criterion");
const Effect_1 = require("@civ-clone/core-rule/Effect");
const FoundCity_1 = require("@civ-clone/base-unit-action-found-city/FoundCity");
const FoundsCities_1 = require("@civ-clone/base-unit-trait-founds-cities/FoundsCities");
const Low_1 = require("@civ-clone/core-rule/Priorities/Low");
const Respawns_1 = require("@civ-clone/base-game-end/Rules/Respawns");
const Spawn_1 = require("@civ-clone/core-player/Rules/Spawn");
const cityStateOf_1 = require("./cityStateOf");
const registerCityLimit_1 = require("@civ-clone/base-city-limit/registerCityLimit");
/** The ids of the rules `registerCityStates` adds, for a set that switches one off: the same whichever feature asks. */
exports.cityStateRuleIds = {
    conquest: 'base-city-state:player/counts-for-conquest',
    found: 'base-city-state:player/spawn/found-city',
    respawns: 'base-city-state:player/respawns',
};
// Games given the rules, so that two add-ons that both have city states can each ask.
const registered = new WeakSet();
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
const registerCityStates = (game) => {
    if (registered.has(game)) {
        return;
    }
    registered.add(game);
    const cityState = () => new Criterion_1.default((player) => (0, cityStateOf_1.isCityState)(game, player));
    (0, registerCityLimit_1.registerCityLimit)(game);
    game.classes.register(CityState_1.default);
    game.rules.register(new CountsForConquest_1.default(exports.cityStateRuleIds.conquest, cityState(), new Effect_1.default(() => false)), new Respawns_1.default(exports.cityStateRuleIds.respawns, cityState(), new Effect_1.default(() => false)), new Spawn_1.default(exports.cityStateRuleIds.found, 
    // Once the rule set has given it its units.
    new Low_1.default(), cityState(), new Effect_1.default((player, tile) => {
        const founder = game.units
            .getByTile(tile)
            .find((unit) => unit.player() === player && unit.hasTrait(FoundsCities_1.FoundsCities));
        if (founder === undefined ||
            !tile.isLand() ||
            game.cities.getByTile(tile) !== null) {
            return;
        }
        new FoundCity_1.default(tile, tile, founder, game.cityNames, game.rules, game.workedTiles).perform();
        // Another civilization may have its name among its own cities', as Rome has Venice: no second city is given it.
        const city = game.cities.getByTile(tile);
        if (city !== null) {
            game.cityNames.claim(city.name());
        }
    })));
};
exports.registerCityStates = registerCityStates;
exports.default = exports.registerCityStates;
//# sourceMappingURL=registerCityStates.js.map