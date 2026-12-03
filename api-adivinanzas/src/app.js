import express from "express";
import cors from "cors";
import PartidasRouter from "./service/PartidasService.js";

const app = express();

app.use(cors());
app.use(express.json());

app.get("/", (req, res) => {
    res.send("API de Juego de Adivinanzas funcionando");
});

app.use("/partidas", PartidasRouter);

app.use((req, res) => {
    res.status(404).json({ error: "Ruta no encontrada" });
});

app.use((err, req, res, next) => {
    if (err.type === "entity.parse.failed") {
        return res.status(400).json({ error: "El body no es un JSON valido" });
    }
    console.error(err);
    res.status(500).json({ error: "Error interno del servidor" });
});

export default app;