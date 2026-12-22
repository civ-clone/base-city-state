"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.cityStateCivilizations = exports.cityStates = exports.CityStateRegistry = exports.CityState = void 0;
const CivilizationRegistry_1 = require("@civ-clone/core-civilization/CivilizationRegistry");
const DataObject_1 = require("@civ-clone/core-data-object/DataObject");
const EntityRegistry_1 = require("@civ-clone/core-registry/EntityRegistry");
const Extension_1 = require("@civ-clone/core-game/Extension");
/** That `player` is a city state. */
class CityState extends DataObject_1.DataObject {
    constructor(player) {
        super();
        this._player = player;
        this.addKey('player');
    }
    player() {
        return this._player;
    }
}
exports.CityState = CityState;
class CityStateRegistry extends EntityRegistry_1.EntityRegistry {
    constructor() {
        super(CityState);
    }
}
exports.CityStateRegistry = CityStateRegistry;
/** Each game's city states, saved with it. A game with none writes nothing of it. */
exports.cityStates = (0, Extension_1.defineExtension)('base-city-state:players', {
    create: () => new CityStateRegistry(),
    disposition: 'state',
});
/**
 * The civilizations that only ever play as a city state: a nation of one city, such as Venice or Singapore. They are
 *  kept apart from the game's own civilizations, so none is drawn for an ordinary player, rebels or a comeback. A save
 *  can still name them. Any other civilization may be a city state too (`makeCityState`).
 */
exports.cityStateCivilizations = (0, Extension_1.defineExtension)('base-city-state:civilizations', {
    create: () => new CivilizationRegistry_1.CivilizationRegistry(),
    disposition: 'classes',
});
exports.default = CityState;
//# sourceMappingURL=CityState.js.map