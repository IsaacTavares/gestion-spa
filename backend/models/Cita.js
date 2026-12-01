const mongoose = require("mongoose");

// definir el esquema para almacenar la información de las citas.
const citaSchema = new mongoose.Schema(
    {
        clienteId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Cliente",
            required: true
        },
        servicioId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Servicio",
            required: true
        },
        fechaHora: {
            type: Date,
            required: true
        },
        estado: {
            type: String,
            enum: [
                "Pendiente",
                "Confirmada",
                "Completada",
                "Cancelada"
            ],
            default: "Pendiente"
        },
        observaciones: {
            type: String,
            trim: true,
            default: ""
        }
    },
    {
        versionKey: false
    }
);

// vincular el modelo con la colección existente en MongoDB.
const Cita = mongoose.model("Cita", citaSchema, "citas");

module.exports = Cita;