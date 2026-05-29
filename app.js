const searchBtn = document.getElementById("searchBtn");
const serverInput = document.getElementById("serverInput");

const loading = document.getElementById("loading");
const errorBox = document.getElementById("error");

const serverInfo = document.getElementById("serverInfo");

const hostname = document.getElementById("hostname");
const playersCount = document.getElementById("playersCount");
const gametype = document.getElementById("gametype");
const mapname = document.getElementById("mapname");

const playersTable = document.getElementById("playersTable");

const playerSearch = document.getElementById("playerSearch");

let currentPlayers = [];

function setLoading(state) {
    loading.classList.toggle("hidden", !state);
}

function setError(message) {

    if (!message) {
        errorBox.classList.add("hidden");
        return;
    }

    errorBox.innerText = message;
    errorBox.classList.remove("hidden");
}

function renderPlayers(players) {

    playersTable.innerHTML = "";

    const fragment = document.createDocumentFragment();

    for (const player of players) {

        const tr = document.createElement("tr");

        tr.innerHTML = `
            <td>${player.id}</td>
            <td>${player.name}</td>
            <td>${player.ping}</td>
        `;

        fragment.appendChild(tr);
    }

    playersTable.appendChild(fragment);
}

async function loadServer() {

    const id = serverInput.value.trim();

    if (!id) return;

    setError(null);
    setLoading(true);

    serverInfo.classList.add("hidden");

    try {

        const response = await fetch(
            `http://localhost:3000/api/server/${id}`
        );

        const data = await response.json();

        if (data.error) {
            throw new Error(data.error);
        }

        hostname.innerText = data.hostname;

        playersCount.innerText =
            `${data.clients}/${data.maxClients}`;

        gametype.innerText = data.gametype;
        mapname.innerText = data.mapname;

        currentPlayers = data.players;

        renderPlayers(currentPlayers);

        serverInfo.classList.remove("hidden");

    } catch (err) {

        setError(err.message);

    } finally {

        setLoading(false);
    }
}

searchBtn.addEventListener("click", loadServer);

playerSearch.addEventListener("input", (e) => {

    const value = e.target.value.toLowerCase();

    const filtered = currentPlayers.filter(player =>
        player.name.toLowerCase().includes(value)
    );

    renderPlayers(filtered);
});