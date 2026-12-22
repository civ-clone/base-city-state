import { conqueror, isConquest } from '@civ-clone/base-game-end/lib/conquest';
import { isCityState, makeCityState } from '../cityStateOf';
import setUp, { Plains, Testers } from './lib/setUp';
import CanFoundCity from '@civ-clone/core-city/Rules/CanFoundCity';
import CityName from '@civ-clone/core-civilization/CityName';
import Civilization from '@civ-clone/core-civilization/Civilization';
import CountsForConquest from '@civ-clone/base-game-end/Rules/CountsForConquest';
import Effect from '@civ-clone/core-rule/Effect';
import { FoundsCities } from '@civ-clone/base-unit-trait-founds-cities/FoundsCities';
import Game from '@civ-clone/core-game/Game';
import Player from '@civ-clone/core-player/Player';
import PlayerWorld from '@civ-clone/core-player-world/PlayerWorld';
import Spawn from '@civ-clone/core-player/Rules/Spawn';
import Tile from '@civ-clone/core-world/Tile';
import Unit from '@civ-clone/core-unit/Unit';
import UnitCreated from '@civ-clone/core-unit/Rules/Created';
import { unitTraits } from '@civ-clone/core-unit/Rules/UnitTraits';
import UnitDestroyed from '@civ-clone/core-unit/Rules/Destroyed';
import { cityStateCivilizations, cityStates } from '../CityState';
import { expect } from 'chai';
import { gameForLoad } from '@civ-clone/core-save-game/gameForLoad';
import { hydrate } from '@civ-clone/core-save-game/hydrate';
import { registerCityStates } from '../registerCityStates';
import { registerClasses } from '@civ-clone/core-save-game/registerClasses';
import { respawns } from '@civ-clone/base-game-end/lib/respawn';
import { save } from '@civ-clone/core-save-game/save';

class Settlers extends Unit {}
class Guards extends Unit {}
class Venetian extends Civilization {}

// A rule set that gives each player two Settlers and a guard.
const ruleSet =
  (UnitTypes: (typeof Unit)[] = [Settlers, Settlers, Guards]) =>
  (game: Game): void => {
    registerCityStates(game);
    game.rules.register(
      ...unitTraits('test:unit/trait', Settlers, FoundsCities),
      new UnitCreated(
        new Effect((unit: Unit): void => game.units.register(unit))
      ),
      new UnitDestroyed(
        new Effect((unit: Unit): void => game.units.unregister(unit))
      ),
      new Spawn(
        new Effect((player: Player, tile: Tile): void =>
          UnitTypes.forEach((UnitType) => {
            new UnitType(null, player, tile, game.rules);
          })
        )
      )
    );
  };

describe('A city state', (): void => {
  it('should start with its one city founded where it starts, and found no second', async (): Promise<void> => {
    const { free, game, held, world } = await setUp(ruleSet());

    makeCityState(game, held);
    game.rules.process(Spawn, held, world.get(1, 1));
    game.rules.process(Spawn, free, world.get(5, 5));

    const [city] = game.cities.entries();

    expect(game.cities.length).equal(1);
    expect(city.player()).equal(held);
    expect(city.tile()).equal(world.get(1, 1));
    // One of its Settlers founded it; the other is left, as is everyone's who isn't one.
    expect(game.units.getByPlayer(held)).length(2);
    expect(game.units.getByPlayer(free)).length(3);
    expect(game.rules.process(CanFoundCity, world.get(3, 3), held)).eql([
      false,
    ]);
    expect(game.rules.process(CanFoundCity, world.get(3, 3), free)).eql([true]);
  });

  it('should take its city’s name from any other civilization that has it', async (): Promise<void> => {
    const { free, game, held, world } = await setUp(ruleSet()),
      left = (): string[] =>
        game.cityNames.entries().map((cityName) => cityName.name());

    held.setCivilization(new Venetian(game.attributes, game.cityNames));
    game.cityNames.register(
      new CityName('Venice', Venetian, true),
      new CityName('Rome', Testers, true),
      new CityName('Venice', Testers)
    );
    makeCityState(game, held);

    expect(left()).eql(['Venice', 'Rome', 'Venice']);

    game.rules.process(Spawn, held, world.get(1, 1));

    expect(game.cities.getByPlayer(held)[0].name()).equal('Venice');
    expect(left()).eql(['Rome']);
  });

  it('should start with its units when none of them can found a city', async (): Promise<void> => {
    const { game, held, world } = await setUp(ruleSet([Guards]));

    makeCityState(game, held);
    game.rules.process(Spawn, held, world.get(1, 1));

    expect(game.cities.length).equal(0);
    expect(game.units.getByPlayer(held)).length(1);
  });

  it('should neither stand in the way of conquest nor win by it', async (): Promise<void> => {
    const { free, game, held, world } = await setUp(ruleSet()),
      beaten = new Player(game.rules);

    beaten.setCivilization(new Testers(game.attributes, game.cityNames));
    [held, free, beaten].forEach((player) =>
      game.playerWorlds.register(new PlayerWorld(player, world, game.rules))
    );

    expect(isConquest(game.players, game.playerWorlds, game.rules)).false;

    makeCityState(game, held);

    expect(isConquest(game.players, game.playerWorlds, game.rules)).true;
    expect(conqueror(game.players, game.rules)).equal(free);

    game.players.unregister(free);

    expect(isConquest(game.players, game.playerWorlds, game.rules)).false;
  });

  it('should not come back once defeated, and leave everyone else’s to the rule set', async (): Promise<void> => {
    const { free, game, held } = await setUp(ruleSet());

    makeCityState(game, held);

    expect(respawns(held, game.rules, () => true)).false;
    expect(respawns(free, game.rules, () => true)).true;
    expect(respawns(free, game.rules, () => false)).false;
  });

  it('should have its rules once, however many add-ons ask', async (): Promise<void> => {
    const { game } = await setUp((game: Game): void => {
      ruleSet()(game);
      registerCityStates(game);
    });

    expect(game.rules.get(CanFoundCity)).length(1);
    expect(game.rules.get(CountsForConquest)).length(1);
  });

  it('should be made once', async (): Promise<void> => {
    const { game, held } = await setUp(ruleSet());

    makeCityState(game, held);
    makeCityState(game, held);

    expect(game.extension(cityStates).length).equal(1);
  });

  const load = (game: Game): Game => {
    game.engine.registerPlugins({ '@civ-clone/base-city-state': 'test' });
    registerClasses(game);
    game.classes.register(Plains, Testers, Settlers, Guards);

    const file = JSON.parse(
        JSON.stringify(save(game, { name: 'test', createdAt: 0 }))
      ),
      loaded = gameForLoad(game);

    hydrate(file, loaded);

    return loaded;
  };

  it('should still be one in a loaded game, even one that only plays as a city state', async (): Promise<void> => {
    const { free, game, held, world } = await setUp(ruleSet());

    game.extension(cityStateCivilizations).register(Venetian);
    held.setCivilization(new Venetian(game.attributes, game.cityNames));
    makeCityState(game, held);
    game.rules.process(Spawn, held, world.get(1, 1));

    const loaded = load(game),
      same = (player: Player): Player =>
        loaded.players.entries().find((other) => other.id() === player.id())!;

    expect(isCityState(loaded, same(held))).true;
    expect(isCityState(loaded, same(free))).false;
    expect(same(held).civilization()).instanceOf(Venetian);
    expect(loaded.civilizations.entries()).not.include(Venetian);
  });

  it('should write nothing for a game with none', async (): Promise<void> => {
    const { free, game, world } = await setUp(ruleSet());

    game.rules.process(Spawn, free, world.get(1, 1));
    game.engine.registerPlugins({ '@civ-clone/base-city-state': 'test' });
    registerClasses(game);
    game.classes.register(Plains, Testers, Settlers, Guards);

    const file = JSON.stringify(save(game, { name: 'test', createdAt: 0 }));

    expect(file).not.include('base-city-state:');
    expect(file).not.include('base-city-limit:');
  });
});
