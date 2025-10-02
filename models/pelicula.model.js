const mongoose = require('mongoose');

const PeliculaSchema = new mongoose.Schema(
  {
    titulo:       { type: String, required: true, trim: true },
    genero:       { type: [String], required: true }, 
    director:     { type: String, default: null },
    'año':        { type: Number, required: true, min: 1800 },
    duracion:     { type: Number, min: 1, default: null },
    calificacion: { type: Number, min: 0, max: 10, default: null }
  },
  { timestamps: true }
);


const collectionName = process.env.PELICULAS_COLLECTION || 'peliculas';
module.exports = mongoose.model('Pelicula', PeliculaSchema, collectionName);
