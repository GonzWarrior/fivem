const sleep = (ms) => new Promise(r => setTimeout(r, ms));

async function fetchWithTimeout(url, timeout = 5000) {
    const controller = new AbortController();

    const timeoutId = setTimeout(() => {
        controller.abort();
    }, timeout);

    try {
        const response = await fetch(url, {
            signal: controller.signal
        });

        clearTimeout(timeoutId);

        return response;

    } catch (err) {
        clearTimeout(timeoutId);
        throw err;
    }
}

export async function fetchServerData(serverId) {

    const url = `https://servers-frontend.fivem.net/api/servers/single/${serverId}`;

    let lastError;

    for (let i = 0; i < 3; i++) {

        try {

            const response = await fetchWithTimeout(url);

            if (!response.ok) {
                throw new Error("Respuesta inválida");
            }

            const json = await response.json();

            if (!json.Data) {
                throw new Error("Servidor vacío");
            }

            const data = json.Data;

            return {
                hostname: data.hostname,
                clients: data.clients,
                maxClients: data.sv_maxclients,
                mapname: data.mapname,
                gametype: data.gametype,
                players: (data.players || []).map(player => ({
                    id: player.id,
                    name: player.name,
                    ping: player.ping,
                    identifiers: player.identifiers
                }))
            };

        } catch (err) {

            lastError = err;

            await sleep(1000);
        }
    }

    throw lastError;
}