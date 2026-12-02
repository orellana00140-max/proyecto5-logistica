const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const routes = require('./routes');
const { noEncontrado, manejarErrores } = require('./middlewares/error.middleware');

const app = express();

app.use(helmet());
app.use(cors());
app.use(express.json({ limit: '1mb' }));

app.get('/api/salud', (req, res) => {
  res.json({ ok: true, mensaje: 'API de logística funcionando' });
});

app.use('/api', routes);

app.use(noEncontrado);
app.use(manejarErrores);

module.exports = app;
