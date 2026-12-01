const mongoose = require("mongoose");

// definir el esquema para almacenar la información de los servicios.
const servicioSchema = new mongoose.Schema(
    {
        nombre: {
            type: String,
            required: true,
            trim: true
        },
        descripcion: {
            type: String,
            required: true,
            trim: true
        },
        precio: {
            type: Number,
            required: true,
            min: 0
        },
        duracionMinutos: {
            type: Number,
            required: true,
            min: 1
        },
        disponible: {
            type: Boolean,
            default: true
        }
    },
    {
        versionKey: false
    }
);

// vincular el modelo con la colección existente en MongoDB.
const Servicio = mongoose.model("Servicio", servicioSchema, "servicios");

module.exports = Servicio;