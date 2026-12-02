require('dotenv').config();

const env = {
  port: parseInt(process.env.PORT, 10) || 3000,
  db: {
    host: process.env.DB_HOST || 'localhost',
    port: parseInt(process.env.DB_PORT, 10) || 5432,
    database: process.env.DB_NAME || 'logistica',
    user: process.env.DB_USER || 'postgres',
    password: process.env.DB_PASSWORD || ''
  },
  jwtSecret: process.env.JWT_SECRET,
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '8h'
};

if (!env.jwtSecret) {
  console.error('Falta JWT_SECRET en backend/.env (copie .env.example como .env)');
  process.exit(1);
}

module.exports = env;
