const mongoose = require("mongoose");

// definir el esquema para almacenar la información de los clientes.
const clienteSchema = new mongoose.Schema(
    {
        nombre: {
            type: String,
            required: true,
            trim: true
        },
        telefono: {
            type: String,
            required: true,
            trim: true,
            match: /^[0-9]{10}$/
        },
        correo: {
            type: String,
            required: true,
            trim: true,
            lowercase: true
        },
        fechaRegistro: {
            type: Date,
            default: Date.now
        }
    },
    {
        versionKey: false
    }
);

// vincular el modelo con la colección existente en MongoDB.
const Cliente = mongoose.model("Cliente", clienteSchema, "clientes");

module.exports = Cliente;