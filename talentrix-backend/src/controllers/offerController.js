const prisma = require('../config/db');
const { sendNotification } = require('../utils/notificationService');
const { matchCVToOffer } = require('../utils/aiClient');

/** POST /api/offers  (COMPANY) */
async function createOffer(req, res) {
  try {
    const { title, opportunityType, description, requiredSkills, location, workMode, salary, duration } = req.body;
    if (!title || !description || !requiredSkills) {
      return res.status(400).json({ success: false, message: 'Titre, description et compétences requises sont obligatoires.' });
    }

    const company = await prisma.company.findUnique({ where: { userId: req.user.userId } });
    if (!company) {
      return res.status(403).json({ success: false, message: 'Seules les entreprises peuvent publier une offre.' });
    }

    const offer = await prisma.offer.create({
      data: {
        companyId: company.id,
        title,
        opportunityType: opportunityType || 'STAGE',
        description,
        requiredSkills,
        location,
        workMode,
        salary,
        duration,
        status: 'PUBLISHED',
      },
    });

    return res.status(201).json({ success: true, message: 'Offre publiée avec succès.', data: offer });
  } catch (err) {
    console.error('Erreur createOffer:', err);
    return res.status(500).json({ success: false, message: 'Erreur serveur.' });
  }
}

/** GET /api/offers  (liste publique, filtrable) */
async function listOffers(req, res) {
  try {
    const offers = await prisma.offer.findMany({
      where: { status: 'PUBLISHED' },
      include: { company: { select: { name: true, logoUrl: true, sector: true } } },
      orderBy: { createdAt: 'desc' },
    });
    return res.json({ success: true, data: offers });
  } catch (err) {
    console.error('Erreur listOffers:', err);
    return res.status(500).json({ success: false, message: 'Erreur serveur.' });
  }
}

/** GET /api/offers/mine  (COMPANY - ses propres offres) */
async function getMyOffers(req, res) {
  try {
    const company = await prisma.company.findUnique({ where: { userId: req.user.userId } });
    if (!company) {
      return res.status(403).json({ success: false, message: 'Accès réservé aux entreprises.' });
    }
    const offers = await prisma.offer.findMany({
      where: { companyId: company.id },
      include: { _count: { select: { applications: true } } },
      orderBy: { createdAt: 'desc' },
    });
    return res.json({ success: true, data: offers });
  } catch (err) {
    console.error('Erreur getMyOffers:', err);
    return res.status(500).json({ success: false, message: 'Erreur serveur.' });
  }
}

/** GET /api/offers/:id/candidates  (COMPANY - candidats classés par score IA) */
async function getOfferCandidates(req, res) {
  try {
    const { id } = req.params;
    const offer = await prisma.offer.findUnique({ where: { id: Number(id) }, include: { company: true } });

    if (!offer || offer.company.userId !== req.user.userId) {
      return res.status(403).json({ success: false, message: 'Accès non autorisé à cette offre.' });
    }

    const applications = await prisma.application.findMany({
      where: { offerId: Number(id) },
      include: {
        student: { select: { firstName: true, lastName: true, filiere: true, niveau: true } },
        cv: true,
      },
      orderBy: { matchScore: 'desc' },
    });

    return res.json({ success: true, data: applications });
  } catch (err) {
    console.error('Erreur getOfferCandidates:', err);
    return res.status(500).json({ success: false, message: 'Erreur serveur.' });
  }
}

/**
 * GET /api/offers/candidates/recommended  (COMPANY)
 * Vue globale "Candidats Recommandés par l'IA" : toutes offres confondues,
 * uniquement les candidatures encore en attente, triées par score de matching.
 */
async function getRecommendedCandidates(req, res) {
  try {
    const company = await prisma.company.findUnique({ where: { userId: req.user.userId } });
    if (!company) {
      return res.status(403).json({ success: false, message: 'Accès réservé aux entreprises.' });
    }

    const applications = await prisma.application.findMany({
      where: { offer: { companyId: company.id }, status: 'PENDING' },
      include: {
        student: { select: { firstName: true, lastName: true, filiere: true, niveau: true, school: { select: { name: true } } } },
        cv: { select: { extractedSkills: true, aiScore: true } },
        offer: { select: { title: true } },
      },
      orderBy: { matchScore: 'desc' },
    });

    return res.json({ success: true, data: applications });
  } catch (err) {
    console.error('Erreur getRecommendedCandidates:', err);
    return res.status(500).json({ success: false, message: 'Erreur serveur.' });
  }
}

/**
 * GET /api/offers/:id  (détail d'une offre + info de candidature si étudiant connecté)
 */
async function getOfferDetail(req, res) {
  try {
    const { id } = req.params;
    const offer = await prisma.offer.findUnique({
      where: { id: Number(id) },
      include: { company: true },
    });
    if (!offer) {
      return res.status(404).json({ success: false, message: 'Offre introuvable.' });
    }

    let hasApplied = false;
    let isSaved = false;
    let matchScore;
    let matchReasons;
    if (req.user?.role === 'STUDENT') {
      const student = await prisma.student.findUnique({ where: { userId: req.user.userId } });
      if (student) {
        const [application, saved, activeCV] = await Promise.all([
          prisma.application.findUnique({ where: { studentId_offerId: { studentId: student.id, offerId: offer.id } } }),
          prisma.savedOffer.findUnique({ where: { studentId_offerId: { studentId: student.id, offerId: offer.id } } }),
          prisma.cV.findFirst({ where: { studentId: student.id, isActive: true } }),
        ]);
        hasApplied = !!application;
        isSaved = !!saved;

        if (application) {
          matchScore = application.matchScore;
          matchReasons = application.matchReasons ? JSON.parse(application.matchReasons) : undefined;
        } else if (activeCV?.analyzedAt) {
          try {
            const cvAnalysis = activeCV.aiAnalysis || { skills: [], filiere: student.filiere, niveau: student.niveau, summary: '' };
            const match = await matchCVToOffer(cvAnalysis, offer);
            matchScore = match.matchScore;
            matchReasons = match.matchReasons;
          } catch (e) {
            // pas bloquant : on affiche l'offre sans score si l'IA échoue
          }
        }
      }
    }

    return res.json({ success: true, data: { ...offer, hasApplied, isSaved, matchScore, matchReasons } });
  } catch (err) {
    console.error('Erreur getOfferDetail:', err);
    return res.status(500).json({ success: false, message: 'Erreur serveur.' });
  }
}

/**
 * GET /api/offers/recommended  (STUDENT)
 * Calcule (ou récupère) le score de matching IA entre le CV actif de l'étudiant
 * et les offres publiées auxquelles il n'a pas encore postulé.
 */
async function getRecommendedOffers(req, res) {
  try {
    const student = await prisma.student.findUnique({ where: { userId: req.user.userId } });
    if (!student) {
      return res.status(403).json({ success: false, message: 'Accès réservé aux étudiants.' });
    }

    const activeCV = await prisma.cV.findFirst({ where: { studentId: student.id, isActive: true } });
    const cvAnalysis = activeCV?.aiAnalysis || { skills: [], filiere: student.filiere, niveau: student.niveau, summary: '' };

    const alreadyAppliedIds = (
      await prisma.application.findMany({ where: { studentId: student.id }, select: { offerId: true } })
    ).map((a) => a.offerId);

    const offers = await prisma.offer.findMany({
      where: { status: 'PUBLISHED', id: { notIn: alreadyAppliedIds } },
      include: { company: { select: { name: true, sector: true, description: true } } },
      orderBy: { createdAt: 'desc' },
      take: 12, // limite raisonnable pour ne pas multiplier les appels IA
    });

    const savedOffers = await prisma.savedOffer.findMany({ where: { studentId: student.id }, select: { offerId: true } });
    const savedIds = new Set(savedOffers.map((s) => s.offerId));
    const followed = await prisma.followedCompany.findMany({ where: { studentId: student.id }, select: { companyId: true } });
    const followedIds = new Set(followed.map((x) => x.companyId));

    const scored = await Promise.all(
      offers.map(async (offer) => {
        try {
          const match = await matchCVToOffer(cvAnalysis, offer);
          const boosted = followedIds.has(offer.companyId) ? Math.min(99, match.matchScore + 10) : match.matchScore;
          return { ...offer, matchScore: boosted, matchReasons: followedIds.has(offer.companyId) ? ['Entreprise sélectionnée pendant l’onboarding', ...(match.matchReasons || [])] : match.matchReasons, isSaved: savedIds.has(offer.id), selectedCompany: followedIds.has(offer.companyId) };
        } catch (e) {
          return { ...offer, matchScore: 0, matchReasons: [], isSaved: savedIds.has(offer.id) };
        }
      })
    );

    scored.sort((a, b) => b.matchScore - a.matchScore);

    return res.json({ success: true, data: scored });
  } catch (err) {
    console.error('Erreur getRecommendedOffers:', err);
    return res.status(500).json({ success: false, message: 'Erreur serveur.' });
  }
}

/** POST /api/offers/:id/save  (STUDENT) */
async function saveOffer(req, res) {
  try {
    const { id } = req.params;
    const student = await prisma.student.findUnique({ where: { userId: req.user.userId } });
    if (!student) {
      return res.status(403).json({ success: false, message: 'Accès réservé aux étudiants.' });
    }
    await prisma.savedOffer.upsert({
      where: { studentId_offerId: { studentId: student.id, offerId: Number(id) } },
      create: { studentId: student.id, offerId: Number(id) },
      update: {},
    });
    return res.json({ success: true, message: 'Offre sauvegardée.' });
  } catch (err) {
    console.error('Erreur saveOffer:', err);
    return res.status(500).json({ success: false, message: 'Erreur serveur.' });
  }
}

/** DELETE /api/offers/:id/save  (STUDENT) */
async function unsaveOffer(req, res) {
  try {
    const { id } = req.params;
    const student = await prisma.student.findUnique({ where: { userId: req.user.userId } });
    if (!student) {
      return res.status(403).json({ success: false, message: 'Accès réservé aux étudiants.' });
    }
    await prisma.savedOffer.deleteMany({ where: { studentId: student.id, offerId: Number(id) } });
    return res.json({ success: true, message: 'Offre retirée des favoris.' });
  } catch (err) {
    console.error('Erreur unsaveOffer:', err);
    return res.status(500).json({ success: false, message: 'Erreur serveur.' });
  }
}

module.exports = {
  createOffer,
  listOffers,
  getMyOffers,
  getOfferCandidates,
  getRecommendedCandidates,
  getOfferDetail,
  getRecommendedOffers,
  saveOffer,
  unsaveOffer,
};
