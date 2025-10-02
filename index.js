require('dotenv').config();
const mongoose = require('mongoose');
const app = require('./app');

const PORT = process.env.PORT || 3000;
const URI  = process.env.DB_HOST || process.env.MONGODB_URI;

if (!URI) {
  console.error('Falta DB_HOST o MONGODB_URI en .env');
  process.exit(1);
}

async function bootstrap() {
  try {
    await mongoose.connect(URI); // Si la URI incluye /KZMovies, usará esa DB
    console.log('MongoDB conectado. DB =', mongoose.connection.name);

    app.listen(PORT, () => {
      console.log(`API on http://localhost:${PORT}`);
    });
  } catch (err) {
    console.error('Error conectando a MongoDB:', err.message);
    process.exit(1);
  }
}
bootstrap();
