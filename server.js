require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const path = require('path');
const session = require('express-session');

const app = express();
const PORT = process.env.PORT || 3000;

// Confía en el proxy inverso de Render para manejar sesiones HTTPS correctamente
app.set('trust proxy', 1);

// Conexión a MongoDB Atlas
mongoose.connect(process.env.MONGODB_URI)
  .then(() => console.log('✅ Conectado exitosamente a MongoDB'))
  .catch(err => console.error('❌ Error al conectar a MongoDB:', err));

// Permitir rastreo de motores de búsqueda (Google)
app.get('/robots.txt', (req, res) => {
  res.type('text/plain');
  res.send('User-agent: *\nAllow: /\nSitemap: https://comunidad-utmat.duckdns.org/sitemap.xml\n');
});

// Sitemap XML para Google Search Console
app.get('/sitemap.xml', (req, res) => {
  res.header('Content-Type', 'application/xml');
  res.send(`<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <url>
    <loc>https://comunidad-utmat.duckdns.org/login</loc>
    <lastmod>2026-12-06</lastmod>
    <changefreq>weekly</changefreq>
    <priority>1.0</priority>
  </url>
</urlset>`);
});

// Middlewares
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, 'public')));

// Configuración de sesión
app.use(session({
  secret: 'secreto-comunidad-utmat-2026',
  resave: false,
  saveUninitialized: false,
  cookie: {
    secure: false,
    maxAge: 24 * 60 * 60 * 1000 // 24 horas
  }
}));

// Middleware para proteger rutas privadas
function verificarSesion(req, res, next) {
  if (req.session && req.session.usuario) {
    return next();
  }
  return res.redirect('/login');
}

// Rutas de vistas
app.get('/login', (req, res) => {
  if (req.session && req.session.usuario) {
    return res.redirect('/');
  }
  res.sendFile(path.join(__dirname, 'views', 'login.html'));
});

app.post('/login', (req, res) => {
  const { nombre, correo } = req.body;

  if (!nombre || !correo) {
    return res.status(400).json({ error: 'Por favor ingresa tu nombre y correo institucional.' });
  }

  const correoLimpio = correo.trim().toLowerCase();

  if (!correoLimpio.endsWith('@utma.edu.mx')) {
    return res.status(400).json({ error: 'Solo se permite el acceso con correo institucional (@utma.edu.mx).' });
  }

  req.session.usuario = {
    nombre: nombre.trim(),
    correo: correoLimpio
  };

  req.session.save((err) => {
    if (err) {
      return res.status(500).json({ error: 'Error al iniciar sesión.' });
    }
    res.json({ ok: true, redirect: '/' });
  });
});

app.get('/logout', (req, res) => {
  req.session.destroy(() => {
    res.redirect('/login');
  });
});

// Ruta principal protegida (Directorio)
app.get('/', verificarSesion, (req, res) => {
  res.sendFile(path.join(__dirname, 'views', 'directorio.html'));
});

// API del directorio
const padresRoutes = require('./routes/padres');
app.use('/api/proveedores', verificarSesion, padresRoutes);
app.use('/api/padres', verificarSesion, padresRoutes);

app.listen(PORT, () => {
  console.log(`🚀 Servidor ejecutándose en http://localhost:${PORT}`);
});