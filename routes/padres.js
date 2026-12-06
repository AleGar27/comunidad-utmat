const express = require('express');
const router = express.Router();
const Padre = require('../models/Padre');

// GET: Obtener todos los proveedores
router.get('/', async (req, res) => {
  try {
    const proveedores = await Padre.find().sort({ createdAt: -1 });
    res.status(200).json(proveedores);
  } catch (error) {
    console.error("Error al consultar MongoDB:", error);
    res.status(500).json({ 
      mensaje: "Error interno al obtener los proveedores", 
      error: error.message 
    });
  }
});

// POST: Crear un nuevo proveedor (Ferretería, Oficio, Negocio, etc.)
router.post('/', async (req, res) => {
  try {
    const nuevoProveedor = new Padre(req.body);
    const guardado = await nuevoProveedor.save();
    res.status(201).json(guardado);
  } catch (error) {
    console.error("Error al guardar proveedor:", error);
    res.status(400).json({ 
      mensaje: "Error al registrar el proveedor", 
      error: error.message 
    });
  }
});

// POST: Agregar una calificación a un proveedor
router.post('/:id/calificar', async (req, res) => {
  try {
    const { id } = req.params;
    const { nombreUsuario, puntuacion, comentario } = req.body;

    const proveedor = await Padre.findById(id);
    if (!proveedor) {
      return res.status(404).json({ mensaje: "Proveedor no encontrado" });
    }

    proveedor.calificaciones.push({
      nombreUsuario: nombreUsuario || 'Comunidad UTMAT',
      puntuacion: Number(puntuacion) || 5,
      comentario: comentario || '',
      fecha: new Date()
    });

    await proveedor.save();
    res.status(200).json({ mensaje: "Calificación agregada exitosamente", proveedor });
  } catch (error) {
    console.error("Error al guardar calificación:", error);
    res.status(500).json({ mensaje: "Error al calificar", error: error.message });
  }
});

module.exports = router;