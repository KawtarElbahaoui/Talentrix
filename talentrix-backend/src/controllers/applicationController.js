const prisma = require('../config/db');
const { matchCVToOffer } = require('../utils/aiClient');
const { sendNotification } = require('../utils/notificationService');

/**
 * POST /api/applications
 * body: { offerId }
 * L'étudiant postule avec son CV actif. Le matching IA est calculé aussitôt.
 */
async function applyToOffer(req, res) {
  try {
    const { offerId } = req.body;
    const student = await prisma.student.findUnique({ where: { userId: req.user.userId } });
    if (!student) {
      return res.status(403).json({ success: false, message: 'Seuls les étudiants peuvent postuler.' });
    }

    const activeCV = await prisma.cV.findFirst({ where: { studentId: student.id, isActive: true } });
    if (!activeCV) {
      return res.status(400).json({ success: false, message: 'Veuillez uploader un CV avant de postuler.' });
    }

    const offer = await prisma.offer.findUnique({ where: { id: Number(offerId) }, include: { company: true } });
    if (!offer) {
      return res.status(404).json({ success: false, message: 'Offre introuvable.' });
    }

    const existing = await prisma.application.findUnique({
      where: { studentId_offerId: { studentId: student.id, offerId: offer.id } },
    });
    if (existing) {
      return res.status(409).json({ success: false, message: 'Vous avez déjà postulé à cette offre.' });
    }

    const application = await prisma.application.create({
      data: { studentId: student.id, offerId: offer.id, cvId: activeCV.id, status: 'PENDING' },
    });

    res.status(201).json({ success: true, message: 'Candidature envoyée avec succès.', data: application });

    // --- Matching IA asynchrone ---
    try {
      const cvAnalysis = activeCV.aiAnalysis || { skills: [], summary: '' };
      const match = await matchCVToOffer(cvAnalysis, offer);

      await prisma.application.update({
        where: { id: application.id },
        data: {
          matchScore: match.matchScore,
          matchReasons: JSON.stringify(match.matchReasons || []),
        },
      });

      await sendNotification({
        userId: offer.company.userId,
        type: 'MATCH_FOUND',
        title: 'Nouvelle candidature reçue',
        message: `${student.firstName} ${student.lastName} a postulé à "${offer.title}" (compatibilité: ${match.matchScore}%).`,
        link: `/company/offers/${offer.id}/candidates`,
      });
    } catch (aiErr) {
      console.error('Erreur matching IA:', aiErr.message);
    }
  } catch (err) {
    console.error('Erreur applyToOffer:', err);
    return res.status(500).json({ success: false, message: 'Erreur serveur.' });
  }
}

/** GET /api/applications/mine  (STUDENT) */
async function getMyApplications(req, res) {
  try {
    const student = await prisma.student.findUnique({ where: { userId: req.user.userId } });
    if (!student) {
      return res.status(403).json({ success: false, message: 'Accès réservé aux étudiants.' });
    }
    const applications = await prisma.application.findMany({
      where: { studentId: student.id },
      include: { offer: { include: { company: { select: { name: true, logoUrl: true } } } }, interview: true },
      orderBy: { createdAt: 'desc' },
    });
    return res.json({ success: true, data: applications });
  } catch (err) {
    console.error('Erreur getMyApplications:', err);
    return res.status(500).json({ success: false, message: 'Erreur serveur.' });
  }
}

/**
 * PATCH /api/applications/:id/status  (COMPANY)
 * body: { status: 'REVIEWED'|'INTERVIEW_INVITED'|'ACCEPTED'|'REJECTED' }
 */
async function updateApplicationStatus(req, res) {
  try {
    const { id } = req.params;
    const { status, reason, supervisorName, startDate, endDate } = req.body;

    const application = await prisma.application.findUnique({
      where: { id: Number(id) },
      include: { offer: { include: { company: true } }, student: { include: { user: true } } },
    });

    if (!application || application.offer.company.userId !== req.user.userId) {
      return res.status(403).json({ success: false, message: 'Accès non autorisé.' });
    }

    const updated = await prisma.application.update({
      where: { id: Number(id) },
      data: {
        status,
        ...(status === 'REJECTED' && { rejectionReason: reason || null }),
        ...(status === 'ACCEPTED' && {
          supervisorName: supervisorName || null,
          startDate: startDate ? new Date(startDate) : null,
          endDate: endDate ? new Date(endDate) : null,
        }),
      },
    });

    const statusLabels = {
      REVIEWED: 'Votre candidature a été consultée.',
      INTERVIEW_INVITED: 'Vous êtes invité(e) à un entretien !',
      ACCEPTED: 'Félicitations, votre candidature a été acceptée !',
      REJECTED: 'Votre candidature n\'a malheureusement pas été retenue.',
    };

    await sendNotification({
      userId: application.student.user.id,
      type: 'APPLICATION_STATUS',
      title: `Mise à jour: ${application.offer.title}`,
      message: statusLabels[status] || 'Le statut de votre candidature a changé.',
      link: '/student/applications',
    });

    return res.json({ success: true, data: updated });
  } catch (err) {
    console.error('Erreur updateApplicationStatus:', err);
    return res.status(500).json({ success: false, message: 'Erreur serveur.' });
  }
}

/**
 * GET /api/applications/:id  (COMPANY - détail complet d'une candidature)
 */
async function getApplicationDetail(req, res) {
  try {
    const { id } = req.params;
    const application = await prisma.application.findUnique({
      where: { id: Number(id) },
      include: {
        student: { include: { school: { select: { name: true } } } },
        cv: true,
        offer: { include: { company: true } },
        interview: true,
      },
    });

    if (!application || application.offer.company.userId !== req.user.userId) {
      return res.status(403).json({ success: false, message: 'Accès non autorisé.' });
    }

    return res.json({ success: true, data: application });
  } catch (err) {
    console.error('Erreur getApplicationDetail:', err);
    return res.status(500).json({ success: false, message: 'Erreur serveur.' });
  }
}

module.exports = { applyToOffer, getMyApplications, updateApplicationStatus, getApplicationDetail };
