const express = require('express');
const helmet = require('helmet');
const cors = require('cors');

const app = express();

// Protege a aplicação com cabeçalhos HTTP.
app.use(helmet());

// Permite requisições do próprio frontend.
app.use(cors());

// Permite receber dados em formato JSON.
app.use(express.json());

// Rota inicial para verificar se a API está funcionando.
app.get('/api/health', (req, res) => {
  res.status(200).json({
    status: 'ok',
    message: 'API do Lado B funcionando!'
  });
});

module.exports = app;
