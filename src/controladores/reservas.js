function crearControladorReservas(servicio) {
  const camposPermitidos = [
    "estudiante",
    "email",
    "sala",
    "fecha",
    "turno",
    "personas",
    "estado",
  ];

  const salasValidas = ["Sala Norte", "Sala Sur", "Sala Multimedia"];
  const turnosValidos = ["Mañana", "Tarde", "Noche"];
  const estadosValidos = ["pendiente", "confirmada"];

  async function listarReservas(req, res) {
    const reservas = await servicio.listar();

    res.render("reservas/lista", {
      titulo: "Reservas",
      reservas,
    });
  }

  function mostrarFormulario(req, res) {
    res.render("reservas/nueva", {
      titulo: "Nueva reserva",
      error: "",
      datos: {},
    });
  }

  async function mostrarDetalle(req, res) {
    const id = req.params.id;

    if (!/^[a-fA-F0-9]{24}$/.test(id)) {
      return res.status(404).render("no-encontrado", {
        titulo: "Reserva no encontrada",
      });
    }

    const reserva = await servicio.buscarPorId(id);

    if (!reserva) {
      return res.status(404).render("no-encontrado", {
        titulo: "Reserva no encontrada",
      });
    }

    res.render("reservas/detalle", {
      titulo: "Detalle de reserva",
      reserva,
    });
  }

  async function mostrarFormularioEdicion(req, res) {
    const id = req.params.id;

    if (!/^[a-fA-F0-9]{24}$/.test(id)) {
      return res.status(400).render("error", {
        titulo: "Identificador inválido",
        mensaje: "El ID de la reserva no tiene un formato válido.",
      });
    }

    const reserva = await servicio.buscarPorId(id);

    if (!reserva) {
      return res.status(404).render("no-encontrado", {
        titulo: "Reserva no encontrada",
      });
    }

    res.render("reservas/editar", {
      titulo: "Editar reserva",
      error: "",
      id,
      datos: reserva,
    });
  }

  async function reemplazarReserva(req, res) {
    const id = req.params.id;

    if (!/^[a-fA-F0-9]{24}$/.test(id)) {
      return res.status(400).render("error", {
        titulo: "Identificador inválido",
        mensaje: "El ID de la reserva no tiene un formato válido.",
      });
    }

    const datosRecibidos = req.body || {};

    const datosFormulario = {
      estudiante: datosRecibidos.estudiante?.trim() || "",
      email: datosRecibidos.email?.trim() || "",
      sala: datosRecibidos.sala?.trim() || "",
      fecha: datosRecibidos.fecha?.trim() || "",
      turno: datosRecibidos.turno?.trim() || "",
      personas: datosRecibidos.personas ?? "",
      estado: datosRecibidos.estado?.trim() || "",
    };

    let error = "";

    const camposRecibidos = Object.keys(datosRecibidos);
    const hayCamposExtra = camposRecibidos.some(
      (campo) => !camposPermitidos.includes(campo),
    );

    if (hayCamposExtra) {
      error = "El formulario contiene campos no permitidos.";
    } else if (
      !datosFormulario.estudiante ||
      !datosFormulario.email ||
      !datosFormulario.sala ||
      !datosFormulario.fecha ||
      !datosFormulario.turno ||
      datosFormulario.personas === "" ||
      datosFormulario.personas === undefined ||
      !datosFormulario.estado
    ) {
      error = "Todos los campos son obligatorios.";
    } else if (!datosFormulario.email.includes("@")) {
      error = "El email debe contener @.";
    } else if (!salasValidas.includes(datosFormulario.sala)) {
      error = "La sala seleccionada no es válida.";
    } else if (!turnosValidos.includes(datosFormulario.turno)) {
      error = "El turno seleccionado no es válido.";
    } else if (!estadosValidos.includes(datosFormulario.estado)) {
      error = "El estado seleccionado no es válido.";
    } else if (
      typeof datosFormulario.personas !== "string" ||
      !/^\d+$/.test(datosFormulario.personas)
    ) {
      error = "La cantidad de personas debe ser un número entero entre 1 y 6.";
    }

    const personas = Number(datosFormulario.personas);

    if (
      !error &&
      (!Number.isFinite(personas) ||
        !Number.isInteger(personas) ||
        personas < 1 ||
        personas > 6)
    ) {
      error = "La cantidad de personas debe ser un número entero entre 1 y 6.";
    }

    if (error) {
      return res.status(400).render("reservas/editar", {
        titulo: "Editar reserva",
        error,
        id,
        datos: datosFormulario,
      });
    }

    const datosValidados = {
      estudiante: datosFormulario.estudiante,
      email: datosFormulario.email,
      sala: datosFormulario.sala,
      fecha: datosFormulario.fecha,
      turno: datosFormulario.turno,
      personas,
      estado: datosFormulario.estado,
    };

    // Guardamos los datos por si falla el reemplazo en MongoDB.
    res.locals.contextoEdicion = {
      id,
      datos: datosFormulario,
    };

    const reserva = await servicio.reemplazar(id, datosValidados);

    if (!reserva) {
      res.locals.contextoEdicion = null;

      return res.status(404).render("no-encontrado", {
        titulo: "Reserva no encontrada",
      });
    }

    // Reemplazo exitoso: volvemos al listado.
    res.locals.contextoEdicion = null;

    res.redirect(303, "/reservas");
  }

  async function crearReserva(req, res) {
    await servicio.crear(req.reservaValidada);

    res.redirect("/reservas");
  }

  async function contarReservas() {
    return await servicio.contar();
  }

  return {
    listarReservas,
    mostrarFormulario,
    mostrarDetalle,
    mostrarFormularioEdicion,
    reemplazarReserva,
    crearReserva,
    contarReservas,
  };
}

module.exports = {
  crearControladorReservas,
};
