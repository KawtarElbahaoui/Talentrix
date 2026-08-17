const prisma = require('../config/db');
const { sendNotification } = require('../utils/notificationService');

/**
 * POST /api/interviews
 * body: { applicationId, mode: 'PRESENTIEL'|'VISIO', scheduledAt, meetingLink?, location? }
 * Planifie un entretien pour une candidature ET fait passer son statut à INTERVIEW_INVITED.
 */
async function scheduleInterview(req, res) {
  try {
    const { applicationId, mode, scheduledAt, meetingLink, location } = req.body;

    if (!applicationId || !mode || !scheduledAt) {
      return res.status(400).json({ success: false, message: 'applicationId, mode et scheduledAt sont requis.' });
    }
    if (mode === 'VISIO' && !meetingLink) {
      return res.status(400).json({ success: false, message: 'Le lien de réunion est requis pour un entretien en ligne.' });
    }
    if (mode === 'PRESENTIEL' && !location) {
      return res.status(400).json({ success: false, message: "Le lieu est requis pour un entretien en présentiel." });
    }

    const application = await prisma.application.findUnique({
      where: { id: Number(applicationId) },
      include: {
        offer: { include: { company: true } },
        student: { include: { user: true } },
      },
    });

    if (!application || application.offer.company.userId !== req.user.userId) {
      return res.status(403).json({ success: false, message: 'Accès non autorisé à cette candidature.' });
    }

    // En présentiel, on n'enregistre pas de lien de réunion (cohérent avec la maquette)
    const interview = await prisma.interview.create({
      data: {
        applicationId: application.id,
        mode,
        scheduledAt: new Date(scheduledAt),
        meetingLink: mode === 'VISIO' ? meetingLink : null,
        location: mode === 'PRESENTIEL' ? location : null,
        status: 'SCHEDULED',
      },
    });

    await prisma.application.update({
      where: { id: application.id },
      data: { status: 'INTERVIEW_INVITED' },
    });

    await sendNotification({
      userId: application.student.user.id,
      type: 'INTERVIEW_INVITE',
      title: `Entretien planifié : ${application.offer.title}`,
      message:
        mode === 'VISIO'
          ? `Entretien en ligne le ${new Date(scheduledAt).toLocaleString('fr-FR')}.`
          : `Entretien en présentiel le ${new Date(scheduledAt).toLocaleString('fr-FR')} à ${location}.`,
      link: '/student/applications',
    });

    return res.status(201).json({ success: true, message: 'Entretien planifié avec succès.', data: interview });
  } catch (err) {
    console.error('Erreur scheduleInterview:', err);
    return res.status(500).json({ success: false, message: 'Erreur serveur.' });
  }
}

/** GET /api/interviews/mine  (COMPANY - tous les entretiens de ses offres) */
async function getCompanyInterviews(req, res) {
  try {
    const company = await prisma.company.findUnique({ where: { userId: req.user.userId } });
    if (!company) {
      return res.status(403).json({ success: false, message: 'Accès réservé aux entreprises.' });
    }

    const interviews = await prisma.interview.findMany({
      where: { application: { offer: { companyId: company.id } } },
      include: {
        application: {
          include: {
            student: { select: { firstName: true, lastName: true, filiere: true, niveau: true, schoolId: true } },
            offer: { select: { title: true } },
          },
        },
      },
      orderBy: { scheduledAt: 'asc' },
    });

    return res.json({ success: true, data: interviews });
  } catch (err) {
    console.error('Erreur getCompanyInterviews:', err);
    return res.status(500).json({ success: false, message: 'Erreur serveur.' });
  }
}

/** PATCH /api/interviews/:id/cancel */
async function cancelInterview(req, res) {
  try {
    const { id } = req.params;
    const interview = await prisma.interview.findUnique({
      where: { id: Number(id) },
      include: { application: { include: { offer: { include: { company: true } } } } },
    });

    if (!interview || interview.application.offer.company.userId !== req.user.userId) {
      return res.status(403).json({ success: false, message: 'Accès non autorisé.' });
    }

    const updated = await prisma.interview.update({
      where: { id: Number(id) },
      data: { status: 'CANCELLED' },
    });

    return res.json({ success: true, data: updated });
  } catch (err) {
    console.error('Erreur cancelInterview:', err);
    return res.status(500).json({ success: false, message: 'Erreur serveur.' });
  }
}

module.exports = { scheduleInterview, getCompanyInterviews, cancelInterview };
