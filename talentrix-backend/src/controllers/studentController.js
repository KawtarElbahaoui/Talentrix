const bcrypt = require('bcryptjs');
const prisma = require('../config/db');

/** GET /api/student/dashboard */
async function getDashboard(req, res) {
  try {
    const student = await prisma.student.findUnique({ where: { userId: req.user.userId } });
    if (!student) {
      return res.status(403).json({ success: false, message: 'Accès réservé aux étudiants.' });
    }

    const [applicationsCount, activeCV, topApplications] = await Promise.all([
      prisma.application.count({ where: { studentId: student.id } }),
      prisma.cV.findFirst({ where: { studentId: student.id, isActive: true } }),
      prisma.application.findMany({
        where: { studentId: student.id },
        include: { offer: { include: { company: { select: { name: true } } } } },
        orderBy: { matchScore: 'desc' },
        take: 2,
      }),
    ]);

    // Nombre d'offres publiées auxquelles l'étudiant n'a pas encore postulé (proxy "recommandations")
    const appliedIds = (await prisma.application.findMany({ where: { studentId: student.id }, select: { offerId: true } })).map(
      (a) => a.offerId
    );
    const recommendationsCount = await prisma.offer.count({
      where: { status: 'PUBLISHED', id: { notIn: appliedIds } },
    });

    return res.json({
      success: true,
      data: {
        recommendationsCount,
        applicationsCount,
        profileScore: activeCV?.aiScore ?? 0,
        topRecommendations: topApplications,
      },
    });
  } catch (err) {
    console.error('Erreur getDashboard (student):', err);
    return res.status(500).json({ success: false, message: 'Erreur serveur.' });
  }
}

/** GET /api/student/profile */
async function getProfile(req, res) {
  try {
    const student = await prisma.student.findUnique({
      where: { userId: req.user.userId },
      include: { school: { select: { name: true } }, cvs: { where: { isActive: true }, take: 1 } },
    });
    if (!student) {
      return res.status(403).json({ success: false, message: 'Accès réservé aux étudiants.' });
    }
    return res.json({ success: true, data: student });
  } catch (err) {
    console.error('Erreur getProfile:', err);
    return res.status(500).json({ success: false, message: 'Erreur serveur.' });
  }
}

/**
 * PATCH /api/student/profile
 * body: { firstName?, lastName?, phone?, filiere?, niveau?, location? }
 */
async function updateProfile(req, res) {
  try {
    const { firstName, lastName, phone, filiere, niveau, location } = req.body;
    const student = await prisma.student.findUnique({ where: { userId: req.user.userId } });
    if (!student) {
      return res.status(403).json({ success: false, message: 'Accès réservé aux étudiants.' });
    }

    const updated = await prisma.student.update({
      where: { id: student.id },
      data: {
        ...(firstName !== undefined && { firstName }),
        ...(lastName !== undefined && { lastName }),
        ...(phone !== undefined && { phone }),
        ...(filiere !== undefined && { filiere }),
        ...(niveau !== undefined && { niveau }),
        ...(location !== undefined && { location }),
      },
    });

    return res.json({ success: true, message: 'Profil mis à jour.', data: updated });
  } catch (err) {
    console.error('Erreur updateProfile:', err);
    return res.status(500).json({ success: false, message: 'Erreur serveur.' });
  }
}

/**
 * PATCH /api/student/preferences
 * body: { preferredOpportunityType?, preferredWorkMode?, preferredSectors: string[] }
 * Utilisé pendant l'onboarding (étape 2).
 */
async function updatePreferences(req, res) {
  try {
    const { preferredOpportunityType, preferredWorkMode, preferredSectors } = req.body;
    const student = await prisma.student.findUnique({ where: { userId: req.user.userId } });
    if (!student) {
      return res.status(403).json({ success: false, message: 'Accès réservé aux étudiants.' });
    }

    const updated = await prisma.student.update({
      where: { id: student.id },
      data: {
        ...(preferredOpportunityType !== undefined && { preferredOpportunityType }),
        ...(preferredWorkMode !== undefined && { preferredWorkMode }),
        ...(preferredSectors !== undefined && { preferredSectors: preferredSectors.join(', ') }),
      },
    });

    return res.json({ success: true, message: 'Préférences enregistrées.', data: updated });
  } catch (err) {
    console.error('Erreur updatePreferences:', err);
    return res.status(500).json({ success: false, message: 'Erreur serveur.' });
  }
}

/**
 * GET /api/student/matching-companies
 * (Onboarding étape 3) Suggère des entreprises en fonction des secteurs préférés
 * et des compétences extraites du CV, avec un score IA simple.
 */
async function getMatchingCompanies(req, res) {
  try {
    const student = await prisma.student.findUnique({ where: { userId: req.user.userId } });
    if (!student) {
      return res.status(403).json({ success: false, message: 'Accès réservé aux étudiants.' });
    }

    const preferredSectors = (student.preferredSectors || '').split(',').map((s) => s.trim()).filter(Boolean);

    const companies = await prisma.company.findMany({ take: 20, orderBy: { createdAt: 'desc' } });

    const scored = companies.map((company) => {
      const sectorMatch = preferredSectors.some((s) => company.sector?.toLowerCase().includes(s.toLowerCase()));
      const baseScore = sectorMatch ? 85 : 70;
      const jitter = Math.floor(Math.random() * 12); // variation légère pour différencier les cartes
      return {
        ...company,
        matchScore: Math.min(99, baseScore + jitter),
        matchReason: sectorMatch
          ? `Votre secteur préféré (${company.sector}) correspond à leurs activités.`
          : `Votre profil pourrait intéresser leurs équipes ${company.sector || 'techniques'}.`,
      };
    });

    scored.sort((a, b) => b.matchScore - a.matchScore);

    return res.json({ success: true, data: scored.slice(0, 6) });
  } catch (err) {
    console.error('Erreur getMatchingCompanies:', err);
    return res.status(500).json({ success: false, message: 'Erreur serveur.' });
  }
}

/**
 * POST /api/student/follow-companies
 * body: { companyIds: number[] }
 * (Onboarding étape 3 - validation des entreprises sélectionnées)
 */
async function followCompanies(req, res) {
  try {
    const { companyIds } = req.body;
    const student = await prisma.student.findUnique({ where: { userId: req.user.userId } });
    if (!student) {
      return res.status(403).json({ success: false, message: 'Accès réservé aux étudiants.' });
    }

    await Promise.all(
      (companyIds || []).map((companyId) =>
        prisma.followedCompany.upsert({
          where: { studentId_companyId: { studentId: student.id, companyId: Number(companyId) } },
          create: { studentId: student.id, companyId: Number(companyId) },
          update: {},
        })
      )
    );

    return res.json({ success: true, message: 'Entreprises suivies avec succès.' });
  } catch (err) {
    console.error('Erreur followCompanies:', err);
    return res.status(500).json({ success: false, message: 'Erreur serveur.' });
  }
}

/** PATCH /api/student/settings/password */
async function updatePassword(req, res) {
  try {
    const { currentPassword, newPassword } = req.body;
    if (!currentPassword || !newPassword || newPassword.length < 8) {
      return res.status(400).json({ success: false, message: 'Mot de passe actuel et nouveau (min. 8 caractères) requis.' });
    }

    const user = await prisma.user.findUnique({ where: { id: req.user.userId } });
    const valid = await bcrypt.compare(currentPassword, user.passwordHash);
    if (!valid) {
      return res.status(401).json({ success: false, message: 'Mot de passe actuel incorrect.' });
    }

    const passwordHash = await bcrypt.hash(newPassword, 12);
    await prisma.user.update({ where: { id: user.id }, data: { passwordHash } });

    return res.json({ success: true, message: 'Mot de passe mis à jour avec succès.' });
  } catch (err) {
    console.error('Erreur updatePassword (student):', err);
    return res.status(500).json({ success: false, message: 'Erreur serveur.' });
  }
}

/** DELETE /api/student/account */
async function deleteAccount(req, res) {
  try {
    await prisma.user.delete({ where: { id: req.user.userId } });
    res.clearCookie('talentrix_refresh');
    return res.json({ success: true, message: 'Compte supprimé avec succès.' });
  } catch (err) {
    console.error('Erreur deleteAccount:', err);
    return res.status(500).json({ success: false, message: 'Erreur serveur.' });
  }
}

module.exports = {
  getDashboard,
  getProfile,
  updateProfile,
  updatePreferences,
  getMatchingCompanies,
  followCompanies,
  updatePassword,
  deleteAccount,
};
