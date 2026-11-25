const mongoose = require("mongoose");

// importamos Mongoose para poder conectarnos y trabajar con MongoDB.
const conectarDB = async () => {
    try {

        // utilizamos la cadena de conexión guardada en el archivo .env.
        // así evitamos escribir las credenciales directamente en el código.
        await mongoose.connect(process.env.MONGODB_URI);

        // mostramos un mensaje para confirmar que la conexión se realizó correctamente.
        console.log("Conexión con MongoDB Atlas establecida correctamente.");

        // indicamos el nombre de la base de datos a la que nos conectamos.
        console.log("Base de datos:", mongoose.connection.name);

    } catch (error) {

        // si ocurre algún problema, mostramos el error en la terminal.
        console.error("Error al conectar con MongoDB Atlas:");
        console.error(error.message);

        // detenemos la aplicación porque no puede funcionar correctamente sin la base de datos.
        process.exit(1);
    }
};

// exportamos la función para utilizarla desde el archivo principal del servidor.
module.exports = conectarDB;
