const { verifyAccessToken } = require('../utils/jwt');

/**
 * Vérifie qu'un token JWT valide est présent dans le header Authorization.
 * Format attendu: "Authorization: Bearer <token>"
 */
function authenticate(req, res, next) {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ success: false, message: 'Token manquant. Veuillez vous connecter.' });
  }

  const token = authHeader.split(' ')[1];

  try {
    const payload = verifyAccessToken(token);
    req.user = payload; // { userId, role, email }
    next();
  } catch (err) {
    if (err.name === 'TokenExpiredError') {
      return res.status(401).json({ success: false, message: 'Session expirée, veuillez vous reconnecter.', code: 'TOKEN_EXPIRED' });
    }
    return res.status(401).json({ success: false, message: 'Token invalide.' });
  }
}

/**
 * Authentifie l'utilisateur si un token est fourni, mais laisse passer sinon
 * (utile pour les routes publiques qui affichent des infos supplémentaires
 * quand l'utilisateur est connecté, ex: détail d'offre + "ai-je déjà postulé").
 */
function optionalAuthenticate(req, res, next) {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return next();
  }
  const token = authHeader.split(' ')[1];
  try {
    req.user = verifyAccessToken(token);
  } catch (err) {
    // token invalide/expiré : on continue simplement sans req.user
  }
  next();
}

/**
 * Restreint l'accès à une route selon le(s) rôle(s) autorisé(s).
 * Exemple: authorize('COMPANY', 'ADMIN')
 */
function authorize(...allowedRoles) {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({ success: false, message: 'Non authentifié.' });
    }
    if (!allowedRoles.includes(req.user.role)) {
      return res.status(403).json({ success: false, message: "Accès refusé : rôle insuffisant." });
    }
    next();
  };
}

module.exports = { authenticate, optionalAuthenticate, authorize };
