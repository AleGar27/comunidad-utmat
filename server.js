const express = require('express');
const mongoose = require('mongoose');
const path = require('path');
require('dotenv').config();

const app = express();

// Middlewares
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, 'public')));

// Conexión a MongoDB
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/directorio-digital';

mongoose.connect(MONGODB_URI)
  .then(() => console.log('✅ Conectado exitosamente a MongoDB'))
  .catch(err => console.error('❌ Error de conexión a MongoDB:', err.message));

// Función auxiliar para leer si el usuario tiene sesión institucional activa
function tieneSesionInstitucional(req) {
  const cookies = req.headers.cookie || '';
  return cookies.includes('utmat_auth=true');
}

// Endpoint para validar e iniciar sesión con correo @utma.edu.mx
app.post('/api/login', (req, res) => {
  const { nombre, correo } = req.body;

  if (!correo || !correo.toLowerCase().trim().endsWith('@utma.edu.mx')) {
    return res.status(403).json({
      mensaje: 'Acceso denegado. Debes ingresar un correo institucional (@utma.edu.mx).'
    });
  }

  // Guarda la sesión en una cookie segura por 24 horas
  res.setHeader('Set-Cookie', [
    `utmat_auth=true; Path=/; HttpOnly; Max-Age=86400; SameSite=Lax`,
    `utmat_user=${encodeURIComponent(nombre || correo)}; Path=/; Max-Age=86400; SameSite=Lax`
  ]);

  res.status(200).json({ mensaje: 'Acceso concedido' });
});

// Endpoint para cerrar sesión
app.get('/logout', (req, res) => {
  res.setHeader('Set-Cookie', [
    `utmat_auth=; Path=/; HttpOnly; Max-Age=0`,
    `utmat_user=; Path=/; Max-Age=0`
  ]);
  res.redirect('/login');
});

// Vista pública de Login
app.get('/login', (req, res) => {
  if (tieneSesionInstitucional(req)) {
    return res.redirect('/');
  }
  res.sendFile(path.join(__dirname, 'views', 'login.html'));
});

// Middleware de protección para el Directorio y la API
function verificarAcceso(req, res, next) {
  if (tieneSesionInstitucional(req)) {
    return next();
  }
  if (req.originalUrl.startsWith('/api/')) {
    return res.status(401).json({ mensaje: 'No autorizado. Inicia sesión con tu correo institucional.' });
  }
  return res.redirect('/login');
}

// Rutas protegidas de la API
const padresRoutes = require('./routes/padres');
app.use('/api/proveedores', verificarAcceso, padresRoutes);

// Vista principal protegida (views/directorio.html)
app.get('/', verificarAcceso, (req, res) => {
  res.sendFile(path.join(__dirname, 'views', 'directorio.html'));
});

// Manejo de rutas no encontradas (404)
app.use((req, res) => {
  res.status(404).send('Página no encontrada');
});

// Iniciar Servidor
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`🚀 Servidor ejecutándose en http://localhost:${PORT}`);
});