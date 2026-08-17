const prisma = require('../config/db');

/** GET /api/notifications */
async function getMyNotifications(req, res) {
  try {
    const notifications = await prisma.notification.findMany({
      where: { userId: req.user.userId },
      orderBy: { createdAt: 'desc' },
      take: 50,
    });
    const unreadCount = await prisma.notification.count({
      where: { userId: req.user.userId, isRead: false },
    });
    return res.json({ success: true, data: { notifications, unreadCount } });
  } catch (err) {
    console.error('Erreur getMyNotifications:', err);
    return res.status(500).json({ success: false, message: 'Erreur serveur.' });
  }
}

/** PATCH /api/notifications/:id/read */
async function markAsRead(req, res) {
  try {
    const { id } = req.params;
    const notification = await prisma.notification.findUnique({ where: { id: Number(id) } });

    if (!notification || notification.userId !== req.user.userId) {
      return res.status(404).json({ success: false, message: 'Notification introuvable.' });
    }

    const updated = await prisma.notification.update({
      where: { id: Number(id) },
      data: { isRead: true },
    });

    return res.json({ success: true, data: updated });
  } catch (err) {
    console.error('Erreur markAsRead:', err);
    return res.status(500).json({ success: false, message: 'Erreur serveur.' });
  }
}

/** PATCH /api/notifications/read-all */
async function markAllAsRead(req, res) {
  try {
    await prisma.notification.updateMany({
      where: { userId: req.user.userId, isRead: false },
      data: { isRead: true },
    });
    return res.json({ success: true, message: 'Toutes les notifications ont été marquées comme lues.' });
  } catch (err) {
    console.error('Erreur markAllAsRead:', err);
    return res.status(500).json({ success: false, message: 'Erreur serveur.' });
  }
}

module.exports = { getMyNotifications, markAsRead, markAllAsRead };
