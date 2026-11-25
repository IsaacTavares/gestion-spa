const mongoose = require("mongoose");

// definir el esquema para almacenar la información de los servicios.
const servicioSchema = new mongoose.Schema(
    {
        // almacenar el nombre del servicio y eliminar los espacios al inicio y al final.
        nombre: {
            type: String,
            required: true,
            trim: true
        },

        // almacenar la descripción del servicio.
        descripcion: {
            type: String,
            required: true
        },

        // establecer el precio del servicio y validar que no sea un valor negativo.
        precio: {
            type: Number,
            required: true,
            min: 0
        },

        // establecer la duración del servicio en minutos y validar que sea mayor a cero.
        duracionMinutos: {
            type: Number,
            required: true,
            min: 1
        },

        // indicar si el servicio se encuentra disponible y establecerlo como disponible por defecto.
        disponible: {
            type: Boolean,
            default: true
        }
    },
    {
        // desactivar el campo de versión generado automáticamente por mongoose.
        versionKey: false
    }
);

// vincular el modelo con la colección existente en MongoDB.
const Servicio = mongoose.model(
    "Servicio",
    servicioSchema,
    "servicios"
);

// exportar el modelo para utilizarlo desde otros archivos.
module.exports = Servicio;