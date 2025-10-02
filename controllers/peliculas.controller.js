const Pelicula = require('../models/pelicula.model');
const mongoose = require('mongoose');


function normalizarBody(body = {}) {
  const data = { ...body };
  if (data.anio != null && data['año'] == null) data['año'] = Number(data.anio);
  if (typeof data['año'] === 'string') data['año'] = Number(data['año']);
  if (data.duracion != null && typeof data.duracion === 'string') data.duracion = Number(data.duracion);
  if (data.calificacion != null && typeof data.calificacion === 'string') data.calificacion = Number(data.calificacion);
  return data;
}

// GET 
exports.list = async (req, res, next) => {
  try {
    const q = {};
    if (req.query.genero)   q.genero   = req.query.genero;
    if (req.query.director) q.director = req.query.director;
    if (req.query.q)        q.titulo   = { $regex: req.query.q, $options: 'i' };

    const añoMin = Number(req.query['añoMin'] ?? req.query['anioMin']);
    const añoMax = Number(req.query['añoMax'] ?? req.query['anioMax']);
    if (!Number.isNaN(añoMin)) q['año'] = { ...(q['año'] || {}), $gte: añoMin };
    if (!Number.isNaN(añoMax)) q['año'] = { ...(q['año'] || {}), $lte: añoMax };

    const limit = Math.min(Math.max(parseInt(req.query.limit ?? '50', 10), 1), 100);
    const page  = Math.max(parseInt(req.query.page ?? '1', 10), 1);
    const skip  = (page - 1) * limit;

    const [items, total] = await Promise.all([
      Pelicula.find(q).sort({ ['año']: -1 }).skip(skip).limit(limit),
      Pelicula.countDocuments(q)
    ]);

    res.json({ total, page, pages: Math.ceil(total / limit) || 1, items });
  } catch (e) { next(e); }
};


exports.getOne = async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!mongoose.isValidObjectId(id)) return res.status(400).json({ error: 'invalid_id' });

    const doc = await Pelicula.findById(id);
    if (!doc) return res.status(404).json({ error: 'not_found' });
    res.json(doc);
  } catch (e) { next(e); }
};

// POST
exports.create = async (req, res, next) => {
  try {
    const data = normalizarBody(req.body);

   
    if (!data.titulo || typeof data['año'] !== 'number' || !Array.isArray(data.genero)) {
      return res.status(400).json({ error: 'titulo, año (number) y genero (array) son requeridos' });
    }

    const doc = await Pelicula.create({
      titulo: data.titulo,
      genero: data.genero,
      director: data.director ?? null,
      ['año']: data['año'],
      duracion: data.duracion ?? null,
      calificacion: data.calificacion ?? null
    });

    res.status(201).json({ _id: doc._id });
  } catch (e) { next(e); }
};

// PUT
exports.update = async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!mongoose.isValidObjectId(id)) return res.status(400).json({ error: 'invalid_id' });

    const data = normalizarBody(req.body);
    if (!data.titulo || typeof data['año'] !== 'number' || !Array.isArray(data.genero)) {
      return res.status(400).json({ error: 'titulo, año (number) y genero (array) son requeridos' });
    }

    const update = {
      titulo: data.titulo,
      genero: data.genero,
      director: data.director ?? null,
      ['año']: data['año'],
      duracion: data.duracion ?? null,
      calificacion: data.calificacion ?? null
    };

    const doc = await Pelicula.findByIdAndUpdate(id, update, { new: true, runValidators: true });
    if (!doc) return res.status(404).json({ error: 'not_found' });
    res.json(doc);
  } catch (e) { next(e); }
};

// DELETE
exports.remove = async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!mongoose.isValidObjectId(id)) return res.status(400).json({ error: 'invalid_id' });
    const r = await Pelicula.findByIdAndDelete(id);
    if (!r) return res.status(404).json({ error: 'not_found' });
    res.status(204).send();
  } catch (e) { next(e); }
};
