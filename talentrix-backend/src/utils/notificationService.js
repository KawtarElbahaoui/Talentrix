const prisma = require('../config/db');

let ioInstance = null;

/** Appelé une fois au démarrage du serveur pour injecter l'instance Socket.IO */
function initNotificationService(io) {
  ioInstance = io;
}

/**
 * Crée une notification en base ET la pousse en temps réel
 * à l'utilisateur s'il est connecté via Socket.IO.
 */
async function sendNotification({ userId, type, title, message, link = null }) {
  const notification = await prisma.notification.create({
    data: { userId, type, title, message, link },
  });

  if (ioInstance) {
    ioInstance.to(`user:${userId}`).emit('notification:new', notification);
  }

  return notification;
}

module.exports = { initNotificationService, sendNotification };
