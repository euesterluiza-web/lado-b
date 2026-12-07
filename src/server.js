require('dotenv').config();

if (!process.env.JWT_SECRET) {
  console.error('Erro de configuração: a variável JWT_SECRET não está definida.');
  process.exit(1);
}

const app = require('./app');

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
  console.log(`Lado B API rodando na porta ${PORT}`);
});

