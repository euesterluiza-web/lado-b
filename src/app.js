const express = require('express');
const helmet = require('helmet');
const cors = require('cors');
const authRoutes = require('./routes/authRoutes');
const errorHandler = require('./middlewares/errorHandler');
const protectedRoutes = require('./routes/protectedRoutes');
const albumRoutes = require('./routes/albumRoutes');
const escutaRoutes = require('./routes/escutaRoutes');
const adminRoutes = require('./routes/adminRoutes');
const colecaoRoutes = require('./routes/colecaoRoutes');
const avaliacaoRoutes = require('./routes/avaliacaoRoutes');

const app = express();

// Protege a aplicação com cabeçalhos HTTP.
app.use(helmet());

// Permite requisições do próprio frontend.
app.use(cors());

// Permite receber dados em formato JSON.
app.use(express.json());
app.use('/api/auth', authRoutes);
app.use('/api/albuns', albumRoutes);
app.use('/api/escutas', escutaRoutes);
app.use('/api/avaliacoes', avaliacaoRoutes);
app.use('/api/colecao', colecaoRoutes);
app.use('/api/protegido', protectedRoutes);


// Rota inicial para verificar se a API está funcionando.
app.get('/api/health', (req, res) => {
  res.status(200).json({
    status: 'ok',
    message: 'API do Lado B funcionando!'
  });
});

app.use('/api/admin', adminRoutes);

// Centraliza o tratamento de erros das rotas.
app.use(errorHandler);
module.exports = app;
