const express = require('express');
const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());

const partidas = [
    {
        id: 1,
        jugador: "Carlos",
        numeroSecreto: 7,
        intentos: 0,
        estado: "EN_CURSO",
        ganado: false
    },
    {
        id: 2,
        jugador: "Ana",
        numeroSecreto: 3,
        intentos: 2,
        estado: "FINALIZADA",
        ganado: true
    }
];

app.post('/partidas', (req, res) => {
    const { jugador } = req.body;

    if (!jugador || typeof jugador !== 'string' || jugador.trim() === '') {
        return res.status(400).json({ 
            error: 'El campo "jugador" es obligatorio y debe ser un texto válido.' 
        });
    }

    const nuevoId = partidas.length > 0 
        ? Math.max(...partidas.map(p => p.id)) + 1 
        : 1;

    const numeroSecreto = Math.floor(Math.random() * 10) + 1;

    const nuevaPartida = {
        id: nuevoId,
        jugador: jugador.trim(),
        numeroSecreto,
        intentos: 0,
        estado: "EN_CURSO",
        ganado: false
    };

    partidas.push(nuevaPartida);

    const { numeroSecreto: _, ...partidaPublica } = nuevaPartida;

    res.status(201).json({
        mensaje: "Partida creada exitosamente",
        partida: partidaPublica
    });
});

app.get('/partidas', (req, res) => {
    res.status(200).json(partidas);
});

app.post('/partidas/:id/adivinar', (req, res) => {
    const id = parseInt(req.params.id, 10);
    const { numero } = req.body;

    const partida = partidas.find(p => p.id === id);

    if (!partida) {
        return res.status(404).json({ error: `No se encontró una partida con el ID ${id}.` });
    }

    if (partida.estado === "FINALIZADA") {
        return res.status(400).json({ 
            error: "Esta partida ya ha finalizado. No se permiten más intentos." 
        });
    }

    if (typeof numero !== 'number' || !Number.isInteger(numero) || numero < 1 || numero > 10) {
        return res.status(400).json({ 
            error: 'Debes enviar un "numero" entero entre 1 y 10.' 
        });
    }

    partida.intentos += 1;

    if (numero < partida.numeroSecreto) {
        return res.status(200).json({
            mensaje: "El número secreto es mayor",
            intentos: partida.intentos,
            estado: partida.estado
        });
    }

    if (numero > partida.numeroSecreto) {
        return res.status(200).json({
            mensaje: "El número secreto es menor",
            intentos: partida.intentos,
            estado: partida.estado
        });
    }

    partida.estado = "FINALIZADA";
    partida.ganado = true;

    return res.status(200).json({
        mensaje: "¡Felicidades! Has adivinado el número secreto.",
        partida
    });
});

app.listen(PORT, () => {
    console.log(`Servidor corriendo en http://localhost:3000}`);
});