import express from "express";
import cors from "cors";
import { fetchServerData } from "./services/fivem.js";

const app = express();

app.use(cors());
app.use(express.json());

const cache = new Map();

app.get("/api/server/:id", async (req, res) => {
    const { id } = req.params;

    try {
        const cached = cache.get(id);

        if (cached && Date.now() - cached.timestamp < 15000) {
            return res.json(cached.data);
        }

        const data = await fetchServerData(id);

        cache.set(id, {
            timestamp: Date.now(),
            data
        });

        res.json(data);

    } catch (err) {
        console.error(err);

        res.status(500).json({
            error: "No se pudo obtener el servidor"
        });
    }
});

app.listen(3000, () => {
    console.log("Servidor iniciado en puerto 3000");
});