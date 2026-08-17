require('dotenv').config();
const express = require('express');
const http = require('http');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const cookieParser = require('cookie-parser');
const { Server } = require('socket.io');
const jwt = require('jsonwebtoken');

const authRoutes = require('./routes/authRoutes');
const oauthRoutes = require('./routes/oauthRoutes');
const cvRoutes = require('./routes/cvRoutes');
const offerRoutes = require('./routes/offerRoutes');
const applicationRoutes = require('./routes/applicationRoutes');
const notificationRoutes = require('./routes/notificationRoutes');
const interviewRoutes = require('./routes/interviewRoutes');
const companyRoutes = require('./routes/companyRoutes');
const studentRoutes = require('./routes/studentRoutes');
const assistantRoutes = require('./routes/assistantRoutes');
const companiesRoutes = require('./routes/companiesRoutes');
const schoolRoutes = require('./routes/schoolRoutes');
const { initNotificationService } = require('./utils/notificationService');

const app = express();
const server = http.createServer(app);

const FRONTEND_URL = process.env.FRONTEND_URL || 'http://localhost:5173';

// --- Middlewares globaux ---
app.use(helmet({
  // Cette API est volontairement consommée par un frontend sur une autre
  // origine (port Vite différent) : sans cette option, Helmet bloque par
  // défaut toute lecture cross-origin des réponses (même avec CORS correct),
  // ce qui provoque des échecs réseau silencieux côté navigateur.
  crossOriginResourcePolicy: { policy: 'cross-origin' },
}));
// En développement, on accepte absolument toute origine locale (localhost OU
// 127.0.0.1, quel que soit le port) pour éviter les blocages CORS silencieux :
// le navigateur bloque la requête AVANT qu'elle n'atteigne le backend, ce qui
// donne l'impression que "le serveur ne répond pas" alors qu'il tourne très bien.
// En production, seule FRONTEND_URL est autorisée.
const corsOptions = {
  origin: (origin, callback) => {
    if (!origin) return callback(null, true); // requêtes sans origin (Postman, curl...)
    if (process.env.NODE_ENV !== 'production') {
      return callback(null, true); // tout est autorisé en dev, pas de devinette de port/host
    }
    if (origin === FRONTEND_URL) return callback(null, true);
    console.warn(`⚠️  CORS refusé pour l'origine: ${origin}`);
    return callback(null, false);
  },
  credentials: true,
};
app.use(cors(corsOptions));
app.use(express.json());
app.use(cookieParser());
app.use(morgan(process.env.NODE_ENV === 'development' ? 'dev' : 'combined'));

// --- Fichiers statiques (CV uploadés, si besoin de les servir directement) ---
app.use('/uploads', express.static('uploads'));

// --- Routes API ---
app.use('/api/auth', authRoutes);
app.use('/api/auth/oauth', oauthRoutes);
app.use('/api/cv', cvRoutes);
app.use('/api/offers', offerRoutes);
app.use('/api/applications', applicationRoutes);
app.use('/api/notifications', notificationRoutes);
app.use('/api/interviews', interviewRoutes);
app.use('/api/company', companyRoutes);
app.use('/api/student', studentRoutes);
app.use('/api/assistant', assistantRoutes);
app.use('/api/companies', companiesRoutes);
app.use('/api/school', schoolRoutes);

app.get('/api/health', (req, res) => {
  res.json({ success: true, message: 'Talentrix API opérationnelle.', timestamp: new Date().toISOString() });
});

// --- Gestion des erreurs Multer (taille fichier, format...) ---
app.use((err, req, res, next) => {
  if (err.name === 'MulterError' || err.message?.includes('Format non supporté')) {
    return res.status(400).json({ success: false, message: err.message });
  }
  console.error(err);
  return res.status(500).json({ success: false, message: 'Erreur serveur interne.' });
});

// --- Socket.IO : notifications temps réel ---
const io = new Server(server, {
  cors: corsOptions,
});

// Authentification du socket via le token JWT envoyé côté client
io.use((socket, next) => {
  const token = socket.handshake.auth?.token;
  if (!token) return next(new Error('Non authentifié.'));
  try {
    const payload = jwt.verify(token, process.env.JWT_ACCESS_SECRET);
    socket.userId = payload.userId;
    next();
  } catch (err) {
    next(new Error('Token invalide.'));
  }
});

io.on('connection', (socket) => {
  // Chaque utilisateur rejoint sa propre "room" pour recevoir ses notifications
  socket.join(`user:${socket.userId}`);
  console.log(`Socket connecté: user ${socket.userId}`);

  socket.on('disconnect', () => {
    console.log(`Socket déconnecté: user ${socket.userId}`);
  });
});

initNotificationService(io);

const PORT = process.env.PORT || 5000;
server.listen(PORT, () => {
  console.log(`✅ Talentrix API démarrée sur http://localhost:${PORT}`);
});

module.exports = { app, server, io };
