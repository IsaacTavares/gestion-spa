const mongoose = require("mongoose");

// definir el esquema para almacenar la información de los clientes.
const clienteSchema = new mongoose.Schema(
    {
        // almacenar el nombre del cliente y eliminar los espacios al inicio y al final.
        nombre: {
            type: String,
            required: true,
            trim: true
        },

        // almacenar el número de teléfono del cliente y eliminar los espacios innecesarios.
        telefono: {
            type: String,
            required: true,
            trim: true
        },

        // almacenar el correo electrónico del cliente y eliminar los espacios innecesarios.
        correo: {
            type: String,
            required: true,
            trim: true
        },

        // registrar automáticamente la fecha de creación del cliente.
        fechaRegistro: {
            type: Date,
            default: Date.now
        }
    },
    {
        // desactivar el campo de versión generado automáticamente por mongoose.
        versionKey: false
    }
);

// vincular el modelo con la colección existente en MongoDB.
const Cliente = mongoose.model(
    "Cliente",
    clienteSchema,
    "clientes"
);

// exportar el modelo para utilizarlo desde otros archivos.
module.exports = Cliente;