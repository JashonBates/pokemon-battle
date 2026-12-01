const form = document.getElementById("battle-form");
const pokemon1Input = document.getElementById("pokemon1");
const pokemon2Input = document.getElementById("pokemon2");
const message = document.getElementById("message");
const battleCount = document.getElementById("battle-count");
const clearAllButton = document.getElementById("clear-all");
const battleLog = document.getElementById("battle-log");

let battles = [];

form.addEventListener("submit", function(event) {
    event.preventDefault();

    const name1 = pokemon1Input.value.trim().toLowerCase();
    const name2 = pokemon2Input.value.trim().toLowerCase();

    if (name1 === "" || name2 === "") {
        message.textContent = "Please enter both Pokemon names.";
        return;
    }

    if (name1 === name2) {
        message.textContent = "Please enter two different Pokemon.";
        return;
    }

    message.textContent = "";

    pokemon1Input.value = "";
    pokemon2Input.value = "";

    Promise.all([
        fetchPokemon(name1),
        fetchPokemon(name2)
    ])
    .then(function(results) {
        const pokemon1 = results[0];
        const pokemon2 = results[1];

        if (pokemon1 === null || pokemon2 === null) {
            if (pokemon1 === null && pokemon2 === null) {
                message.textContent = "Could not find " + name1 + " or " + name2 + ".";
            } else if (pokemon1 === null) {
                message.textContent = "Could not find " + name1 + ".";
            } else {
                message.textContent = "Could not find " + name2 + ".";
            }

            return;
        }

        createBattle(pokemon1, pokemon2);
    })
    .catch(function() {
        message.textContent = "PokeAPI is unreachable. Please try again.";
    });
});

function fetchPokemon(name) {
    return fetch("https://pokeapi.co/api/v2/pokemon/" + name)
        .then(function(response) {
            if (!response.ok) {
                return null;
            }

            return response.json();
        })
        .catch(function() {
            throw new Error("Connection failed");
        });
}

function createBattle(pokemon1, pokemon2) {
    const total1 = getTotalStats(pokemon1);
    const total2 = getTotalStats(pokemon2);

    let winner = "";

    if (total1 > total2) {
        winner = pokemon1.name;
    } else if (total2 > total1) {
        winner = pokemon2.name;
    }

    const battle = document.createElement("div");
    battle.setAttribute("class", "battle");

    const result = document.createElement("h3");

    if (winner === "") {
        result.textContent = "Tie!";
    } else {
        result.textContent = winner + " wins!";
    }

    battle.appendChild(result);

    const pokemonDiv1 = createPokemonDisplay(pokemon1, total1, winner);
    const pokemonDiv2 = createPokemonDisplay(pokemon2, total2, winner);

    battle.appendChild(pokemonDiv1);
    battle.appendChild(pokemonDiv2);

    const removeButton = document.createElement("button");
    removeButton.textContent = "Remove";

    removeButton.addEventListener("click", function() {
        battle.remove();

        battles = battles.filter(function(item) {
            return item !== battle;
        });

        updateBattleCount();
    });

    battle.appendChild(removeButton);

    battleLog.appendChild(battle);

    battles.push(battle);

    updateBattleCount();
}

function createPokemonDisplay(pokemon, total, winner) {
    const pokemonDiv = document.createElement("div");
    pokemonDiv.setAttribute("class", "pokemon");

    const name = document.createElement("h4");
    name.textContent = pokemon.name;

    if (pokemon.name === winner) {
        name.style.color = "green";
    }

    pokemonDiv.appendChild(name);

    const image = document.createElement("img");
    image.setAttribute("src", pokemon.sprites.front_default);
    image.setAttribute("alt", pokemon.name);

    pokemonDiv.appendChild(image);

    const types = document.createElement("p");
    types.textContent = "Types: " + pokemon.types.map(function(type) {
        return type.type.name;
    }).join(", ");

    pokemonDiv.appendChild(types);

    const stats = document.createElement("p");
    stats.textContent = "Total Stats: " + total;

    pokemonDiv.appendChild(stats);

    return pokemonDiv;
}

function getTotalStats(pokemon) {
    return pokemon.stats.reduce(function(total, stat) {
        return total + stat.base_stat;
    }, 0);
}

function updateBattleCount() {
    battleCount.textContent = battles.length + " battles";
}

clearAllButton.addEventListener("click", function() {
    battleLog.replaceChildren();

    battles = [];

    updateBattleCount();

    message.textContent = "";
});
