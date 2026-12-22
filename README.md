# base-city-state

City states: players that hold a single city.

- `registerCityStates(game)` gives a game the rules, those of
  [base-city-limit](https://github.com/civ-clone/base-city-limit) included. With no city state in the game they change
  nothing, and nothing is saved. The rules belong to the game they were given to, so a game loaded into another needs
  them too.
- `makeCityState(game, player)` makes a player one, whatever civilization they play. Do it before `seatPlayers` gives
  them their units. `isCityState(game, player)` asks.
- `game.extension(cityStateCivilizations)` lists the civilizations that only ever play as a city state, such as Venice.
  They're kept out of the game's own civilizations, so no ordinary player, rebel or comeback is given one.

A city state starts with its city founded where it starts, never has a second (one it captures is destroyed), doesn't
count for conquest (base-game-end's `CountsForConquest`), and doesn't come back once defeated.
