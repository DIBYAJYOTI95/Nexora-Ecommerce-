const dotenv = require('dotenv');
dotenv.config();

const app = require('./app');
const connectDB = require('./config/db');
const seedData = require('./seed');
const User = require('./models/User');

const jwtSecret = process.env.JWT_SECRET || '';
const weakJwtSecrets = [
  'change-me',
  'replace_with_a_long_random_secret_at_least_32_characters',
  'nexora_production_super_secret_jwt_key_2026_placement_drive'
];
if (jwtSecret.length < 32 || weakJwtSecrets.includes(jwtSecret)) {
  console.error('JWT_SECRET must be at least 32 characters and must not be a placeholder.');
  process.exit(1);
}

const PORT = process.env.PORT || 5000;

const startServer = async () => {
  try {
    console.log('Connecting to database...');
    await connectDB();

    // Seed only an empty database, so restarts keep your data
    if (process.env.NODE_ENV !== 'production' && (await User.estimatedDocumentCount()) === 0) {
      await seedData();
    }

    app.listen(PORT, () => {
      console.log(`====================================================`);
      console.log(`🚀 NEXORA E-Commerce API Server Running on Port ${PORT}`);
      console.log(`🌐 Base URL: http://localhost:${PORT}/api`);
      console.log(`====================================================`);
    });
  } catch (error) {
    console.error('Failed to start NEXORA server:', error);
    process.exit(1);
  }
};

startServer();
