const mongoose = require('mongoose');
require('dotenv').config();
const Padre = require('./models/Padre');

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/directorio-digital';

mongoose.connect(MONGODB_URI)
  .then(async () => {
    console.log('✅ Conectado a MongoDB. Limpiando registros de prueba anteriores...');

    // Borra todos los registros anteriores en la colección
    await Padre.deleteMany({});

    // Inserta únicamente los 13 registros válidos de la encuesta (sin Alejandra ni Jhosue)
    await Padre.create([
      {
        nombreProveedor: "Marcelo Ojeda Ibarra y Karol Ojeda",
        categoria: "Oficio",
        oficio: "Carpintería Marek",
        descripcion: "Fabricamos: Cocinas integrales, closets y vestidores, muebles para TV, puertas, escritorios y muebles de oficina, muebles para recámara, repisas, muebles de almacenamiento, proyectos especiales y diseños personalizados. Horario: Lunes a Sábado de 9:00 am a 8:00 pm.",
        telefono: "4492463118",
        direccion: "Av. San Francisco de Los Viveros 402-A, Vistas de Oriente, 20236 Aguascalientes, Ags.",
        promocionUTMAT: "Contacto alterno: 449 492 93 42 | Karol.reyes.or@gmail.com",
        imagenPrincipal: "https://images.unsplash.com/photo-1617104551722-3b2d51366400?auto=format&fit=crop&w=600&q=80",
        verificado: true,
        calificaciones: []
      },
      {
        nombreProveedor: "Mariana González Gamboa",
        categoria: "Negocio",
        oficio: "Maquillista Profesional",
        descripcion: "Maquillaje y peinado profesional, así como cursos de automaquillaje y maquillaje profesional. Atención por cita de Lunes a Domingo de 8:00 am a 5:00 pm.",
        telefono: "4492886019",
        direccion: "Plaza Patio Mezquite, Av. Independencia 20601, Trojes de Alonso, 20908 Aguascalientes, Ags.",
        promocionUTMAT: "Instagram: @mar_makeup10_",
        imagenPrincipal: "https://images.unsplash.com/photo-1487412947147-5cebf100ffc2?auto=format&fit=crop&w=600&q=80",
        verificado: true,
        calificaciones: []
      },
      {
        nombreProveedor: "Kevin Alexis Horta Espitia",
        categoria: "Negocio",
        oficio: "Agencia de Viajes Chapulines Viajeros",
        descripcion: "Servicios de turismo, agencia de viajes, cotizaciones y excursiones. Atención todos los días de 9:00 am a 9:00 pm.",
        telefono: "4499900771",
        direccion: "Ahuehuetes 228, Arboledas II, Jesús María, Aguascalientes 20926",
        promocionUTMAT: "Correo: chapulinesviajeros@gmail.com",
        imagenPrincipal: "https://images.unsplash.com/photo-1436491865332-7a61a109cc05?auto=format&fit=crop&w=600&q=80",
        verificado: true,
        calificaciones: []
      },
      {
        nombreProveedor: "María del Rocío Martínez Aranda",
        categoria: "Negocio",
        oficio: "Preparación de Alimentos y Tamales",
        descripcion: "Venta de tamales, pozole, tacos de canasta y mole por encargo grande a domicilio. Disponibilidad de Lunes a Viernes (7:00 - 8:00) y encargos especiales.",
        telefono: "4493961256",
        direccion: "Colonia Estrella, Géminis 221, Aguascalientes, Ags.",
        promocionUTMAT: "Encargos grandes para eventos y reuniones",
        imagenPrincipal: "https://images.unsplash.com/photo-1565299585323-38d6b0865b47?auto=format&fit=crop&w=600&q=80",
        verificado: true,
        calificaciones: []
      },
      {
        nombreProveedor: "Christian Alberto Casas García",
        categoria: "Negocio",
        oficio: "Barbería y Corte de Cabello",
        descripcion: "Todo tipo de corte de cabello y barba para hombre, servicio en local o a domicilio. Disponibilidad todos los días en cualquier horario.",
        telefono: "4499275530",
        direccion: "Av. Valle de los Romeros 1809, Aguascalientes, Ags.",
        promocionUTMAT: "Servicio disponible a domicilio",
        imagenPrincipal: "https://images.unsplash.com/photo-1503951914875-452162b0f3f1?auto=format&fit=crop&w=600&q=80",
        verificado: true,
        calificaciones: []
      },
      {
        nombreProveedor: "Francisco Javier Flores Echevarría",
        categoria: "Oficio",
        oficio: "Mecánica Automotriz",
        descripcion: "Mantenimiento preventivo, servicio de frenos, cambio de aceite y mecánica en general. Horario: Lunes a Viernes de 9:00 am a 6:00 pm y Sábados de 9:00 am a 3:00 pm.",
        telefono: "4492066697",
        direccion: "Av. Aguascalientes Poniente 1686, Colonia España, Aguascalientes, Ags.",
        promocionUTMAT: "",
        imagenPrincipal: "https://images.unsplash.com/photo-1486262715619-67b85e0b08d3?auto=format&fit=crop&w=600&q=80",
        verificado: true,
        calificaciones: []
      },
      {
        nombreProveedor: "María Elena Márquez Ontiveros",
        categoria: "Producto",
        oficio: "Repostería y Pastelería",
        descripcion: "Elaboración de pasteles y postres sobre pedido. Atención de Martes a Domingo de 9:00 am a 9:00 pm.",
        telefono: "4494902828",
        direccion: "San José de la Ordeña 521, Aguascalientes, Ags.",
        promocionUTMAT: "",
        imagenPrincipal: "https://images.unsplash.com/photo-1578985545062-69928b1d9587?auto=format&fit=crop&w=600&q=80",
        verificado: true,
        calificaciones: []
      },
      {
        nombreProveedor: "Julio César Camacho Zúñiga",
        categoria: "Oficio",
        oficio: "Mecánica Automotriz y Agencia de Viajes",
        descripcion: "Cambio de llantas y transmisiones de autos en taller mecánico; además contamos con agencia de viajes y renta de Sprinter y autobuses. Lunes a Sábado de 10:00 am a 8:00 pm.",
        telefono: "4493935960",
        direccion: "Ágata Plateado #124, Fracc. Natura, Aguascalientes, Ags.",
        promocionUTMAT: "",
        imagenPrincipal: "https://images.unsplash.com/photo-1544620347-c4fd4a3d5957?auto=format&fit=crop&w=600&q=80",
        verificado: true,
        calificaciones: []
      },
      {
        nombreProveedor: "Luis Álvaro Gómez Vinajera (Viprint Publicidad)",
        categoria: "Profesión",
        oficio: "Diseño Gráfico, Impresión y Publicidad",
        descripcion: "Publicidad a gran formato, impresa y digital: lonas, banderas publicitarias, carpas personalizadas, vinil microperforado, páginas web, redes sociales, sublimación y diseño gráfico. Lunes a Viernes 10 am - 6 pm, Sábados 10 am - 2 pm.",
        telefono: "4490000000",
        direccion: "Paseo de la Cruz 1744, Barrio de Triana, Aguascalientes, Ags.",
        promocionUTMAT: "Contacto directo: viprintpubli@gmail.com",
        imagenPrincipal: "https://images.unsplash.com/photo-1626785774573-4b799315345d?auto=format&fit=crop&w=600&q=80",
        verificado: true,
        calificaciones: []
      },
      {
        nombreProveedor: "Rocío Hernández Domínguez",
        categoria: "Producto",
        oficio: "Venta de Peluches y Regalos",
        descripcion: "Comercio y venta de peluches. Horario de atención de 8:00 pm a 11:00 pm.",
        telefono: "4494128449",
        direccion: "Villas de Nuestra Señora de la Asunción, Aguascalientes, Ags.",
        promocionUTMAT: "",
        imagenPrincipal: "https://images.unsplash.com/photo-1559454403-b8fb88521f11?auto=format&fit=crop&w=600&q=80",
        verificado: true,
        calificaciones: []
      },
      {
        nombreProveedor: "Alicia de León Muñoz",
        categoria: "Oficio",
        oficio: "Limpieza Doméstica",
        descripcion: "Servicio responsable y confiable de limpieza de casas habitación. Disponibilidad los Domingos por la tarde.",
        telefono: "4491199498",
        direccion: "Zona Pocitos, Aguascalientes, Ags.",
        promocionUTMAT: "",
        imagenPrincipal: "https://images.unsplash.com/photo-1581578731548-c64695cc6952?auto=format&fit=crop&w=600&q=80",
        verificado: true,
        calificaciones: []
      },
      {
        nombreProveedor: "Sofía Irene Mejía Rodríguez",
        categoria: "Negocio",
        oficio: "Servicios de Comida y Cocina",
        descripcion: "Preparación de alimentos y apoyo en área de cocina y servicio. Disponibilidad en horario de 3:00 pm a 6:00 pm.",
        telefono: "4493399004",
        direccion: "Zona Centro Agropecuario, Aguascalientes, Ags.",
        promocionUTMAT: "",
        imagenPrincipal: "https://images.unsplash.com/photo-1556910103-1c02745aae4d?auto=format&fit=crop&w=600&q=80",
        verificado: true,
        calificaciones: []
      },
      {
        nombreProveedor: "Patricia Sánchez Esquivel",
        categoria: "Profesión",
        oficio: "Producción y Control de Calidad Industrial",
        descripcion: "Operación en industria automotriz, fabricación, ensamble y revisión de componentes para transmisiones automáticas con seguimiento de procedimientos de calidad.",
        telefono: "4492597495",
        direccion: "C.P. 20290, Aguascalientes, Ags.",
        promocionUTMAT: "Correo: patsanchezpse@gmail.com",
        imagenPrincipal: "https://images.unsplash.com/photo-1581091226825-a6a2a5aee158?auto=format&fit=crop&w=600&q=80",
        verificado: true,
        calificaciones: []
      }
    ]);

    console.log('🎉 ¡Base de datos limpia y actualizada con los 13 registros reales de los alumnos!');
    process.exit(0);
  })
  .catch(err => {
    console.error('❌ Error al actualizar la base de datos:', err);
    process.exit(1);
  });
