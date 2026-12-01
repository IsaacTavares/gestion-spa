const Cliente = require("../models/Cliente");
const Cita = require("../models/Cita");
const mongoose = require("mongoose");

// validar el identificador recibido en la ruta.
const validarId = (id) => mongoose.Types.ObjectId.isValid(id);

// validar los datos enviados para crear o actualizar un cliente.
const validarCliente = (datos) => {
    const nombre = String(datos.nombre || "").trim();
    const telefono = String(datos.telefono || "").trim();
    const correo = String(datos.correo || "").trim().toLowerCase();

    if (!nombre) {
        return {
            campo: "nombre",
            mensaje: "El nombre es obligatorio."
        };
    }

    if (!/^[0-9]{10}$/.test(telefono)) {
        return {
            campo: "telefono",
            mensaje: "El teléfono debe contener exactamente 10 dígitos numéricos."
        };
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(correo)) {
        return {
            campo: "correo",
            mensaje: "Ingresa un correo electrónico válido."
        };
    }

    return {
        datos: { nombre, telefono, correo }
    };
};

// obtener todos los clientes o buscar por nombre.
const obtenerClientes = async (req, res) => {
    try {
        const { buscar } = req.query;

        const filtro = buscar
            ? { nombre: { $regex: buscar, $options: "i" } }
            : {};

        const clientes = await Cliente.find(filtro).sort({ nombre: 1 });

        res.status(200).json({
            mensaje: "Clientes consultados correctamente.",
            total: clientes.length,
            datos: clientes
        });
    } catch (error) {
        res.status(500).json({
            mensaje: "Error al consultar los clientes."
        });
    }
};

// obtener un cliente mediante su identificador.
const obtenerClientePorId = async (req, res) => {
    try {
        if (!validarId(req.params.id)) {
            return res.status(400).json({
                mensaje: "El identificador del cliente no es válido."
            });
        }

        const cliente = await Cliente.findById(req.params.id);

        if (!cliente) {
            return res.status(404).json({
                mensaje: "No se encontró el cliente."
            });
        }

        res.status(200).json({
            mensaje: "Cliente consultado correctamente.",
            datos: cliente
        });
    } catch (error) {
        res.status(500).json({
            mensaje: "Error al consultar el cliente."
        });
    }
};

// registrar un nuevo cliente.
const crearCliente = async (req, res) => {
    try {
        const validacion = validarCliente(req.body);

        if (validacion.campo) {
            return res.status(400).json(validacion);
        }

        const cliente = await Cliente.create(validacion.datos);

        res.status(201).json({
            mensaje: "Cliente registrado correctamente.",
            datos: cliente
        });
    } catch (error) {
        res.status(500).json({
            mensaje: "Error al registrar el cliente."
        });
    }
};

// actualizar la información de un cliente.
const actualizarCliente = async (req, res) => {
    try {
        if (!validarId(req.params.id)) {
            return res.status(400).json({
                mensaje: "El identificador del cliente no es válido."
            });
        }

        const validacion = validarCliente(req.body);

        if (validacion.campo) {
            return res.status(400).json(validacion);
        }

        const cliente = await Cliente.findByIdAndUpdate(
            req.params.id,
            validacion.datos,
            {
                new: true,
                runValidators: true
            }
        );

        if (!cliente) {
            return res.status(404).json({
                mensaje: "No se encontró el cliente."
            });
        }

        res.status(200).json({
            mensaje: "Cliente actualizado correctamente.",
            datos: cliente
        });
    } catch (error) {
        res.status(500).json({
            mensaje: "Error al actualizar el cliente."
        });
    }
};

// eliminar un cliente que no tenga citas relacionadas.
const eliminarCliente = async (req, res) => {
    try {
        if (!validarId(req.params.id)) {
            return res.status(400).json({
                mensaje: "El identificador del cliente no es válido."
            });
        }

        const tieneCitas = await Cita.exists({
            clienteId: req.params.id
        });

        if (tieneCitas) {
            return res.status(409).json({
                mensaje: "No se puede eliminar el cliente porque tiene citas relacionadas."
            });
        }

        const cliente = await Cliente.findByIdAndDelete(req.params.id);

        if (!cliente) {
            return res.status(404).json({
                mensaje: "No se encontró el cliente."
            });
        }

        res.status(200).json({
            mensaje: "Cliente eliminado correctamente."
        });
    } catch (error) {
        res.status(500).json({
            mensaje: "Error al eliminar el cliente."
        });
    }
};

module.exports = {
    obtenerClientes,
    obtenerClientePorId,
    crearCliente,
    actualizarCliente,
    eliminarCliente
};