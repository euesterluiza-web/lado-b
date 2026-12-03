const jwt = require('jsonwebtoken');
const AppError = require('../utils/AppError');

/**
 * Verifica o token JWT enviado na requisição.
 */
function authMiddleware(req, res, next) {
  try {
    const authorization = req.headers.authorization;

    if (!authorization || !authorization.startsWith('Bearer ')) {
      throw new AppError('Token de autenticação não informado.', 401);
    }

    const token = authorization.split(' ')[1];

    const dadosToken = jwt.verify(
      token,
      process.env.JWT_SECRET
    );

    req.usuario = dadosToken;

    next();
  } catch (erro) {
    if (erro instanceof AppError) {
      return next(erro);
    }

    return next(
      new AppError('Token inválido ou expirado.', 401)
    );
  }
}

module.exports = authMiddleware;
