const express = require('express');
const fs = require('fs');
const path = require('path');
const helmet = require('helmet');
const authRoutes = require('./routes/authRoutes');
const errorHandler = require('./middlewares/errorHandler');
const protectedRoutes = require('./routes/protectedRoutes');
const albumRoutes = require('./routes/albumRoutes');
const escutaRoutes = require('./routes/escutaRoutes');
const adminRoutes = require('./routes/adminRoutes');
const colecaoRoutes = require('./routes/colecaoRoutes');
const avaliacaoRoutes = require('./routes/avaliacaoRoutes');

const app = express();

// Protege a aplicação com cabeçalhos HTTP, liberando capas externas e fontes do frontend.
app.use(
  helmet({
    contentSecurityPolicy: {
      directives: {
        ...helmet.contentSecurityPolicy.getDefaultDirectives(),
        'img-src': ["'self'", 'data:', 'https:'],
        'style-src': ["'self'", "'unsafe-inline'", 'https://fonts.googleapis.com'],
        'font-src': ["'self'", 'https://fonts.gstatic.com', 'data:']
      }
    }
  })
);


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

// Retorna JSON quando uma rota da API não existe.
app.use('/api', (req, res) => {
  res.status(404).json({
    message: 'Rota da API não encontrada.'
  });
});

// Centraliza o tratamento de erros das rotas.
const frontendDist = path.join(__dirname, '..', 'frontend', 'dist');
const frontendIndex = path.join(frontendDist, 'index.html');
app.use(express.static(frontendDist));

app.get('/{*splat}', (req, res, next) => {
  if (req.path.startsWith('/api/')) return next();

  if (!fs.existsSync(frontendIndex)) {
    return res.status(404).json({
      message: 'Interface web não encontrada.'
    });
  }

  return res.sendFile(frontendIndex);
});

app.use(errorHandler);
module.exports = app;
