const Cita = require("../models/Cita");
const mongoose = require("mongoose");

// obtener todas las citas o filtrarlas por estado.
const obtenerCitas = async (req, res) => {
    try {

        // obtener el estado enviado mediante los parámetros de consulta.
        const { estado } = req.query;

        // inicializar un filtro vacío para consultar todas las citas.
        let filtro = {};

        // agregar el estado al filtro cuando se recibe como parámetro.
        if (estado) {
            filtro.estado = estado;
        }

        // consultar las citas aplicando el filtro correspondiente.
        const citas = await Cita.find(filtro)

            // obtener la información del cliente relacionado con cada cita.
            .populate(
                "clienteId",
                "nombre telefono correo"
            )

            // obtener la información del servicio relacionado con cada cita.
            .populate(
                "servicioId",
                "nombre precio duracionMinutos"
            )

            // ordenar las citas por fecha y hora de manera ascendente.
            .sort({ fechaHora: 1 });

        // enviar la respuesta con el total de citas y los datos obtenidos.
        res.status(200).json({
            mensaje: "Citas consultadas correctamente.",
            total: citas.length,
            datos: citas
        });

    } catch (error) {

        // enviar un error del servidor si ocurre algún problema durante la consulta.
        res.status(500).json({
            mensaje: "Error al consultar las citas.",
            error: error.message
        });

    }
};


// obtener una cita específica mediante su identificador.
const obtenerCitaPorId = async (req, res) => {
    try {

        // obtener el identificador de la cita enviado en los parámetros de la ruta.
        const { id } = req.params;

        // validar que el identificador tenga un formato válido de ObjectId.
        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({
                mensaje: "El identificador de la cita no es válido."
            });
        }

        // buscar la cita por su identificador y obtener la información relacionada.
        const cita = await Cita.findById(id)

            // obtener la información del cliente relacionado con la cita.
            .populate(
                "clienteId",
                "nombre telefono correo"
            )

            // obtener la información del servicio relacionado con la cita.
            .populate(
                "servicioId",
                "nombre precio duracionMinutos"
            );

        // verificar si la cita existe en la base de datos.
        if (!cita) {
            return res.status(404).json({
                mensaje: "No se encontró la cita."
            });
        }

        // enviar la respuesta con los datos de la cita encontrada.
        res.status(200).json({
            mensaje: "Cita consultada correctamente.",
            datos: cita
        });

    } catch (error) {

        // enviar un error del servidor si ocurre algún problema durante la consulta.
        res.status(500).json({
            mensaje: "Error al consultar la cita.",
            error: error.message
        });

    }
};


// exportar las funciones para utilizarlas desde otros archivos.
module.exports = {
    obtenerCitas,
    obtenerCitaPorId
};