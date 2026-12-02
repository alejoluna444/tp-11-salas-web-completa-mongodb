const express = require("express");

const {
  prepararAreaReservas,
  validarReserva,
} = require("../middleware/reservas");

function crearRouterReservas(controlador) {
  const router = express.Router();

  router.use(prepararAreaReservas);

  router.get("/", controlador.listarReservas);

  router.get("/nueva", controlador.mostrarFormulario);

  // Rutas para editar una reserva
  router.get("/:id/editar", controlador.mostrarFormularioEdicion);

  router.post("/:id/editar", controlador.reemplazarReserva);

  router.get("/:id", controlador.mostrarDetalle);

  // Ruta para crear una reserva
  router.post("/", validarReserva, controlador.crearReserva);

  return router;
}

module.exports = {
  crearRouterReservas,
};
