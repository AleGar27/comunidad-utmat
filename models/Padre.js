const mongoose = require('mongoose');

const calificacionSchema = new mongoose.Schema({
  nombreUsuario: { type: String, default: 'Comunidad UTMAT' },
  puntuacion: { type: Number, required: true, min: 1, max: 5 },
  comentario: { type: String, default: '' },
  fecha: { type: Date, default: Date.now }
});

const padreSchema = new mongoose.Schema({
  nombreProveedor: { type: String, required: true, trim: true },
  categoria: { type: String, required: true, trim: true },
  oficio: { type: String, required: true, trim: true },
  descripcion: { type: String, default: '' },
  telefono: { type: String, default: '' },
  direccion: { type: String, default: 'Aguascalientes' },
  promocionUTMAT: { type: String, default: '' },
  imagenPrincipal: { type: String, default: 'https://images.unsplash.com/photo-1581092918056-0c4c3acd3789?auto=format&fit=crop&w=500&q=80' },
  verificado: { type: Boolean, default: false },
  calificaciones: [calificacionSchema]
}, { 
  timestamps: true 
});

// Forzamos el tercer parámetro a 'padres' para vincular correctamente la colección en MongoDB
module.exports = mongoose.model('Padre', padreSchema, 'padres');