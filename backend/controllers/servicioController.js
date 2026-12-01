const Servicio = require("../models/Servicio");
const Cita = require("../models/Cita");
const mongoose = require("mongoose");

// validar el identificador recibido en la ruta.
const validarId = (id) => mongoose.Types.ObjectId.isValid(id);

// validar los datos de un servicio.
const validarServicio = (datos) => {
    const nombre = String(datos.nombre || "").trim();
    const descripcion = String(datos.descripcion || "").trim();
    const precio = Number(datos.precio);
    const duracionMinutos = Number(datos.duracionMinutos);
    const disponible = datos.disponible === true || datos.disponible === "true";

    if (!nombre) {
        return {
            campo: "nombre",
            mensaje: "El nombre del servicio es obligatorio."
        };
    }

    if (!descripcion) {
        return {
            campo: "descripcion",
            mensaje: "La descripción es obligatoria."
        };
    }

    if (
        datos.precio === "" ||
        datos.precio === undefined ||
        !Number.isFinite(precio) ||
        precio < 0
    ) {
        return {
            campo: "precio",
            mensaje: "Ingresa un precio válido mayor o igual a cero."
        };
    }

    if (
        datos.duracionMinutos === "" ||
        datos.duracionMinutos === undefined ||
        !Number.isInteger(duracionMinutos) ||
        duracionMinutos < 1
    ) {
        return {
            campo: "duracionMinutos",
            mensaje: "La duración debe ser un número entero mayor a cero."
        };
    }

    return {
        datos: {
            nombre,
            descripcion,
            precio,
            duracionMinutos,
            disponible
        }
    };
};

// obtener todos los servicios o aplicar filtros.
const obtenerServicios = async (req, res) => {
    try {
        const { buscar, disponible } = req.query;
        const filtro = {};

        if (buscar) {
            filtro.nombre = {
                $regex: buscar,
                $options: "i"
            };
        }

        if (disponible !== undefined) {
            filtro.disponible = disponible === "true";
        }

        const servicios = await Servicio.find(filtro).sort({ nombre: 1 });

        res.status(200).json({
            mensaje: "Servicios consultados correctamente.",
            total: servicios.length,
            datos: servicios
        });
    } catch (error) {
        res.status(500).json({
            mensaje: "Error al consultar los servicios."
        });
    }
};

// obtener un servicio mediante su identificador.
const obtenerServicioPorId = async (req, res) => {
    try {
        if (!validarId(req.params.id)) {
            return res.status(400).json({
                mensaje: "El identificador del servicio no es válido."
            });
        }

        const servicio = await Servicio.findById(req.params.id);

        if (!servicio) {
            return res.status(404).json({
                mensaje: "No se encontró el servicio."
            });
        }

        res.status(200).json({
            mensaje: "Servicio consultado correctamente.",
            datos: servicio
        });
    } catch (error) {
        res.status(500).json({
            mensaje: "Error al consultar el servicio."
        });
    }
};

// registrar un nuevo servicio.
const crearServicio = async (req, res) => {
    try {
        const validacion = validarServicio(req.body);

        if (validacion.campo) {
            return res.status(400).json(validacion);
        }

        const servicio = await Servicio.create(validacion.datos);

        res.status(201).json({
            mensaje: "Servicio registrado correctamente.",
            datos: servicio
        });
    } catch (error) {
        res.status(500).json({
            mensaje: "Error al registrar el servicio."
        });
    }
};

// actualizar la información de un servicio.
const actualizarServicio = async (req, res) => {
    try {
        if (!validarId(req.params.id)) {
            return res.status(400).json({
                mensaje: "El identificador del servicio no es válido."
            });
        }

        const validacion = validarServicio(req.body);

        if (validacion.campo) {
            return res.status(400).json(validacion);
        }

        const servicio = await Servicio.findByIdAndUpdate(
            req.params.id,
            validacion.datos,
            {
                new: true,
                runValidators: true
            }
        );

        if (!servicio) {
            return res.status(404).json({
                mensaje: "No se encontró el servicio."
            });
        }

        res.status(200).json({
            mensaje: "Servicio actualizado correctamente.",
            datos: servicio
        });
    } catch (error) {
        res.status(500).json({
            mensaje: "Error al actualizar el servicio."
        });
    }
};

// eliminar un servicio que no tenga citas relacionadas.
const eliminarServicio = async (req, res) => {
    try {
        if (!validarId(req.params.id)) {
            return res.status(400).json({
                mensaje: "El identificador del servicio no es válido."
            });
        }

        const tieneCitas = await Cita.exists({
            servicioId: req.params.id
        });

        if (tieneCitas) {
            return res.status(409).json({
                mensaje: "No se puede eliminar el servicio porque tiene citas relacionadas."
            });
        }

        const servicio = await Servicio.findByIdAndDelete(req.params.id);

        if (!servicio) {
            return res.status(404).json({
                mensaje: "No se encontró el servicio."
            });
        }

        res.status(200).json({
            mensaje: "Servicio eliminado correctamente."
        });
    } catch (error) {
        res.status(500).json({
            mensaje: "Error al eliminar el servicio."
        });
    }
};

module.exports = {
    obtenerServicios,
    obtenerServicioPorId,
    crearServicio,
    actualizarServicio,
    eliminarServicio
};