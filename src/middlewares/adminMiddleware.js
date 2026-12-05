const AppError = require('../utils/AppError');

/**
 * Permite o acesso somente a usuários administradores.
 */
function adminMiddleware(req, res, next) {
  if (req.usuario?.papel !== 'administrador') {
    return next(
      new AppError('Acesso permitido somente para administradores.', 403)
    );
  }

  next();
}

module.exports = adminMiddleware;

