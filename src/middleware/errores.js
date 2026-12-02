function manejarErrores(error, req, res, next) {
  void next;

  console.error("Error en la solicitud:", error.name || "Error inesperado");

  // Errores de formato en el JSON
  if (error.type === "entity.parse.failed") {
    if (req.originalUrl.startsWith("/api/")) {
      return res.status(400).json({
        error: "El JSON enviado no tiene un formato válido.",
      });
    }

    return res.status(400).render("error", {
      titulo: "Solicitud inválida",
      mensaje: "Los datos enviados no tienen un formato válido.",
    });
  }

  // Errores de la API
  if (req.originalUrl.startsWith("/api/")) {
    return res.status(500).json({
      error: "Ocurrió un error interno del servidor.",
    });
  }

  // Errores al guardar una edición
  if (res.locals.contextoEdicion) {
    const { id, datos } = res.locals.contextoEdicion;

    return res.status(500).render("reservas/editar", {
      titulo: "Editar reserva",
      error:
        "Ocurrió un error al guardar los cambios. Revisá los datos e intentá nuevamente.",
      id,
      datos,
    });
  }

  // Otros errores de las páginas HTML
  return res.status(500).render("error", {
    titulo: "Error del servidor",
    mensaje: "Ocurrió un error interno al procesar la solicitud.",
  });
}

module.exports = {
  manejarErrores,
};
