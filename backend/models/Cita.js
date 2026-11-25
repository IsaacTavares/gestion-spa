const mongoose = require("mongoose");

// definir el esquema para almacenar la información de las citas.
const citaSchema = new mongoose.Schema(
    {
        // almacenar el identificador del cliente relacionado con la cita.
        clienteId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Cliente",
            required: true
        },

        // almacenar el identificador del servicio relacionado con la cita.
        servicioId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Servicio",
            required: true
        },

        // almacenar la fecha y hora programada para la cita.
        fechaHora: {
            type: Date,
            required: true
        },

        // definir los posibles estados en los que puede encontrarse la cita.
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

        // almacenar observaciones adicionales relacionadas con la cita.
        observaciones: {
            type: String,
            default: ""
        }
    },
    {
        // desactivar el campo de versión generado automáticamente por mongoose.
        versionKey: false
    }
);

// vincular el modelo con la colección existente en MongoDB.
const Cita = mongoose.model(
    "Cita",
    citaSchema,
    "citas"
);

// exportar el modelo para utilizarlo desde otros archivos.
module.exports = Cita;