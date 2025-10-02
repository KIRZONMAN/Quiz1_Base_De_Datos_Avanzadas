const express = require('express');
const app = express();

app.use(express.json());

// Rutas
const peliculasRoutes = require('./routes/peliculas.routes');
app.use('/api/peliculas', peliculasRoutes);

// Health namas por probar ajajaja
app.get('/health', (req, res) => {
  const dbName = require('mongoose').connection?.name || 'unknown';
  res.json({ ok: true, db: dbName });
});

// 404 y fallitos deliciosos
app.get('/debug/peliculas-collection', (req, res) => {
  const Pelicula = require('./models/pelicula.model');
  res.json({ collection: Pelicula.collection.collectionName });
});



app.use((req, res) => res.status(404).json({ error: 'not_found' }));
app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).json({ error: 'internal_error', detail: err.message });
});

module.exports = app;
