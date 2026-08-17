const prisma = require('../config/db');

async function getPublicStats(req, res) {
  try {
    const [students, companies, offers, applications, placements] = await Promise.all([
      prisma.student.count(),
      prisma.company.count(),
      prisma.offer.count({ where: { status: 'PUBLISHED' } }),
      prisma.application.count(),
      prisma.application.count({ where: { status: 'ACCEPTED' } }),
    ]);

    return res.json({
      success: true,
      data: { students, companies, offers, applications, placements },
    });
  } catch (err) {
    console.error('Erreur public stats:', err);
    return res.status(500).json({ success: false, message: 'Impossible de charger les statistiques.' });
  }
}

module.exports = { getPublicStats };
