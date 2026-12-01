const Cita = require("../models/Cita");
const Cliente = require("../models/Cliente");
const Servicio = require("../models/Servicio");
const mongoose = require("mongoose");

const estadosValidos = [
    "Pendiente",
    "Confirmada",
    "Completada",
    "Cancelada"
];

const validarId = (id) => mongoose.Types.ObjectId.isValid(id);

// obtener todas las citas o filtrarlas por estado.
const obtenerCitas = async (req, res) => {
    try {
        const { estado } = req.query;

        if (estado && !estadosValidos.includes(estado)) {
            return res.status(400).json({
                mensaje: "El estado seleccionado no es válido."
            });
        }

        const filtro = estado ? { estado } : {};

        const citas = await Cita.find(filtro)
            .populate("clienteId", "nombre telefono correo")
            .populate("servicioId", "nombre precio duracionMinutos")
            .sort({ fechaHora: 1 });

        res.status(200).json({
            mensaje: "Citas consultadas correctamente.",
            total: citas.length,
            datos: citas
        });
    } catch (error) {
        res.status(500).json({
            mensaje: "Error al consultar las citas."
        });
    }
};

// obtener una cita mediante su identificador.
const obtenerCitaPorId = async (req, res) => {
    try {
        if (!validarId(req.params.id)) {
            return res.status(400).json({
                mensaje: "El identificador de la cita no es válido."
            });
        }

        const cita = await Cita.findById(req.params.id)
            .populate("clienteId", "nombre telefono correo")
            .populate("servicioId", "nombre precio duracionMinutos");

        if (!cita) {
            return res.status(404).json({
                mensaje: "No se encontró la cita."
            });
        }

        res.status(200).json({
            mensaje: "Cita consultada correctamente.",
            datos: cita
        });
    } catch (error) {
        res.status(500).json({
            mensaje: "Error al consultar la cita."
        });
    }
};

// validar los datos enviados para registrar o actualizar una cita.
const validarCita = async (datos) => {
    const {
        clienteId,
        servicioId,
        fechaHora,
        estado,
        observaciones = ""
    } = datos;

    if (!clienteId || !validarId(clienteId)) {
        return {
            campo: "clienteId",
            mensaje: "Selecciona un cliente válido."
        };
    }

    if (!servicioId || !validarId(servicioId)) {
        return {
            campo: "servicioId",
            mensaje: "Selecciona un servicio válido."
        };
    }

    const fecha = new Date(fechaHora);

    if (!fechaHora || Number.isNaN(fecha.getTime())) {
        return {
            campo: "fechaHora",
            mensaje: "Selecciona una fecha y hora válidas."
        };
    }

    if (estado && !estadosValidos.includes(estado)) {
        return {
            campo: "estado",
            mensaje: "Selecciona un estado válido."
        };
    }

    const clienteExiste = await Cliente.exists({
        _id: clienteId
    });

    if (!clienteExiste) {
        return {
            campo: "clienteId",
            mensaje: "El cliente seleccionado ya no existe."
        };
    }

    const servicioExiste = await Servicio.exists({
        _id: servicioId,
        disponible: true
    });

    if (!servicioExiste) {
        return {
            campo: "servicioId",
            mensaje: "El servicio no existe o no está disponible."
        };
    }

    return {
        datos: {
            clienteId,
            servicioId,
            fechaHora: fecha,
            estado: estado || "Pendiente",
            observaciones: String(observaciones).trim()
        }
    };
};

// registrar una nueva cita.
const crearCita = async (req, res) => {
    try {
        const validacion = await validarCita(req.body);

        if (validacion.campo) {
            return res.status(400).json(validacion);
        }

        const cita = await Cita.create(validacion.datos);

        const citaCompleta = await Cita.findById(cita._id)
            .populate("clienteId", "nombre telefono correo")
            .populate("servicioId", "nombre precio duracionMinutos");

        res.status(201).json({
            mensaje: "Cita registrada correctamente.",
            datos: citaCompleta
        });
    } catch (error) {
        res.status(500).json({
            mensaje: "Error al registrar la cita."
        });
    }
};

// actualizar una cita existente.
const actualizarCita = async (req, res) => {
    try {
        if (!validarId(req.params.id)) {
            return res.status(400).json({
                mensaje: "El identificador de la cita no es válido."
            });
        }

        const validacion = await validarCita(req.body);

        if (validacion.campo) {
            return res.status(400).json(validacion);
        }

        const cita = await Cita.findByIdAndUpdate(
            req.params.id,
            validacion.datos,
            {
                new: true,
                runValidators: true
            }
        )
            .populate("clienteId", "nombre telefono correo")
            .populate("servicioId", "nombre precio duracionMinutos");

        if (!cita) {
            return res.status(404).json({
                mensaje: "No se encontró la cita."
            });
        }

        res.status(200).json({
            mensaje: "Cita actualizada correctamente.",
            datos: cita
        });
    } catch (error) {
        res.status(500).json({
            mensaje: "Error al actualizar la cita."
        });
    }
};

// eliminar una cita.
const eliminarCita = async (req, res) => {
    try {
        if (!validarId(req.params.id)) {
            return res.status(400).json({
                mensaje: "El identificador de la cita no es válido."
            });
        }

        const cita = await Cita.findByIdAndDelete(req.params.id);

        if (!cita) {
            return res.status(404).json({
                mensaje: "No se encontró la cita."
            });
        }

        res.status(200).json({
            mensaje: "Cita eliminada correctamente."
        });
    } catch (error) {
        res.status(500).json({
            mensaje: "Error al eliminar la cita."
        });
    }
};

module.exports = {
    obtenerCitas,
    obtenerCitaPorId,
    crearCita,
    actualizarCita,
    eliminarCita
};