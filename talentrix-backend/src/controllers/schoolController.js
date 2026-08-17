const prisma = require('../config/db');

/**
 * Détermine le statut de suivi d'un étudiant à partir de ses candidatures :
 * - PLACE       : au moins une candidature ACCEPTED
 * - EN_COURS    : au moins une candidature REVIEWED / INTERVIEW_INVITED / INTERVIEW_SCHEDULED (sans être placé)
 * - EN_RECHERCHE: sinon (aucune candidature, ou seulement PENDING / REJECTED)
 */
function computeStudentStatus(applications) {
  if (applications.some((a) => a.status === 'ACCEPTED')) return 'PLACE';
  if (applications.some((a) => ['REVIEWED', 'INTERVIEW_INVITED', 'INTERVIEW_SCHEDULED'].includes(a.status))) {
    return 'EN_COURS';
  }
  return 'EN_RECHERCHE';
}

/** GET /api/school/dashboard */
async function getDashboard(req, res) {
  try {
    const school = await prisma.school.findUnique({
      where: { userId: req.user.userId },
      include: { departments: true },
    });
    if (!school) {
      return res.status(403).json({ success: false, message: 'Accès réservé aux écoles.' });
    }

    const students = await prisma.student.findMany({
      where: { schoolId: school.id },
      include: { applications: { select: { status: true } } },
    });

    let placed = 0;
    let searching = 0;
    let inProgress = 0;
    students.forEach((s) => {
      const status = computeStudentStatus(s.applications);
      if (status === 'PLACE') placed++;
      else if (status === 'EN_COURS') inProgress++;
      else searching++;
    });

    const completedApplications = await prisma.application.count({
      where: {
        student: { schoolId: school.id },
        status: 'ACCEPTED',
        endDate: { lt: new Date() },
      },
    });

    const placementRate = students.length > 0 ? Math.round((placed / students.length) * 100) : 0;

    // Résumé par département (matching sur le champ libre "filiere" de l'étudiant)
    const departmentsSummary = school.departments.map((dept) => {
      const deptStudents = students.filter((s) => s.filiere === dept.name);
      let deptPlaced = 0;
      let deptSearching = 0;
      let deptInProgress = 0;
      deptStudents.forEach((s) => {
        const status = computeStudentStatus(s.applications);
        if (status === 'PLACE') deptPlaced++;
        else if (status === 'EN_COURS') deptInProgress++;
        else deptSearching++;
      });
      const rate = deptStudents.length > 0 ? Math.round((deptPlaced / deptStudents.length) * 100) : 0;
      return {
        id: dept.id,
        name: dept.name,
        totalStudents: deptStudents.length,
        placed: deptPlaced,
        searching: deptSearching,
        inProgress: deptInProgress,
        placementRate: rate,
      };
    });

    return res.json({
      success: true,
      data: {
        schoolName: school.name,
        totalStudents: students.length,
        placed,
        searching,
        inProgress,
        completed: completedApplications,
        placementRate,
        departmentsSummary,
      },
    });
  } catch (err) {
    console.error('Erreur getDashboard (school):', err);
    return res.status(500).json({ success: false, message: 'Erreur serveur.' });
  }
}

/** GET /api/school/departments */
async function getDepartments(req, res) {
  try {
    const school = await prisma.school.findUnique({ where: { userId: req.user.userId }, include: { departments: true } });
    if (!school) {
      return res.status(403).json({ success: false, message: 'Accès réservé aux écoles.' });
    }

    const students = await prisma.student.findMany({
      where: { schoolId: school.id },
      include: { applications: { select: { status: true } } },
    });

    const data = school.departments.map((dept) => {
      const deptStudents = students.filter((s) => s.filiere === dept.name);
      let placed = 0;
      let searching = 0;
      let inProgress = 0;
      deptStudents.forEach((s) => {
        const status = computeStudentStatus(s.applications);
        if (status === 'PLACE') placed++;
        else if (status === 'EN_COURS') inProgress++;
        else searching++;
      });
      const rate = deptStudents.length > 0 ? Math.round((placed / deptStudents.length) * 100) : 0;
      return { id: dept.id, name: dept.name, totalStudents: deptStudents.length, placed, searching, inProgress, placementRate: rate };
    });

    return res.json({ success: true, data });
  } catch (err) {
    console.error('Erreur getDepartments:', err);
    return res.status(500).json({ success: false, message: 'Erreur serveur.' });
  }
}

/** GET /api/school/students?status=searching|internship&department=NomDept&q=recherche */
async function getStudents(req, res) {
  try {
    const { status, department, q } = req.query;
    const school = await prisma.school.findUnique({ where: { userId: req.user.userId } });
    if (!school) {
      return res.status(403).json({ success: false, message: 'Accès réservé aux écoles.' });
    }

    const students = await prisma.student.findMany({
      where: {
        schoolId: school.id,
        ...(department && { filiere: department }),
        ...(q && {
          OR: [{ firstName: { contains: q } }, { lastName: { contains: q } }, { filiere: { contains: q } }],
        }),
      },
      include: {
        applications: {
          include: { offer: { include: { company: { select: { name: true } } } } },
          orderBy: { updatedAt: 'desc' },
        },
        cvs: { where: { isActive: true }, take: 1 },
      },
    });

    const enriched = students
      .map((s) => {
        const trackingStatus = computeStudentStatus(s.applications);
        const activeInternship = s.applications.find((a) => a.status === 'ACCEPTED');
        return {
          id: s.id,
          firstName: s.firstName,
          lastName: s.lastName,
          filiere: s.filiere,
          niveau: s.niveau,
          aiScore: s.cvs[0]?.aiScore ?? null,
          trackingStatus,
          activeInternship: activeInternship
            ? {
                applicationId: activeInternship.id,
                offerTitle: activeInternship.offer.title,
                opportunityType: activeInternship.offer.opportunityType,
                companyName: activeInternship.offer.company.name,
                supervisorName: activeInternship.supervisorName,
                startDate: activeInternship.startDate,
                endDate: activeInternship.endDate,
              }
            : null,
        };
      })
      .filter((s) => {
        if (status === 'searching') return s.trackingStatus === 'EN_RECHERCHE';
        if (status === 'internship') return s.trackingStatus === 'PLACE';
        return true;
      });

    return res.json({ success: true, data: enriched });
  } catch (err) {
    console.error('Erreur getStudents (school):', err);
    return res.status(500).json({ success: false, message: 'Erreur serveur.' });
  }
}

/** GET /api/school/partners */
async function getPartners(req, res) {
  try {
    const school = await prisma.school.findUnique({ where: { userId: req.user.userId } });
    if (!school) {
      return res.status(403).json({ success: false, message: 'Accès réservé aux écoles.' });
    }

    const partners = await prisma.schoolPartner.findMany({
      where: { schoolId: school.id },
      include: { company: true },
    });

    const data = await Promise.all(
      partners.map(async (p) => {
        const applications = await prisma.application.findMany({
          where: { student: { schoolId: school.id }, offer: { companyId: p.companyId } },
          select: { status: true, offerId: true },
        });
        const offerIds = new Set(applications.map((a) => a.offerId));
        const accepted = applications.filter((a) => a.status === 'ACCEPTED').length;
        const successRate = applications.length > 0 ? Math.round((accepted / applications.length) * 100) : 0;
        return {
          id: p.company.id,
          name: p.company.name,
          sector: p.company.sector,
          offersCount: offerIds.size,
          acceptedCount: accepted,
          successRate,
        };
      })
    );

    return res.json({ success: true, data });
  } catch (err) {
    console.error('Erreur getPartners:', err);
    return res.status(500).json({ success: false, message: 'Erreur serveur.' });
  }
}

/** GET /api/school/analytics */
async function getAnalytics(req, res) {
  try {
    const school = await prisma.school.findUnique({ where: { userId: req.user.userId }, include: { departments: true } });
    if (!school) {
      return res.status(403).json({ success: false, message: 'Accès réservé aux écoles.' });
    }

    const students = await prisma.student.findMany({
      where: { schoolId: school.id },
      include: { applications: { select: { status: true, createdAt: true, offer: { select: { companyId: true, company: { select: { sector: true } } } } } } },
    });

    // Taux de placement par département
    const placementByDepartment = school.departments.map((dept) => {
      const deptStudents = students.filter((s) => s.filiere === dept.name);
      const placed = deptStudents.filter((s) => computeStudentStatus(s.applications) === 'PLACE').length;
      const rate = deptStudents.length > 0 ? Math.round((placed / deptStudents.length) * 100) : 0;
      return { department: dept.name, rate };
    });

    // Évolution mensuelle des stages acceptés (12 derniers mois)
    const now = new Date();
    const monthlyBuckets = Array.from({ length: 7 }).map((_, i) => {
      const d = new Date(now.getFullYear(), now.getMonth() - (6 - i), 1);
      return { key: `${d.getFullYear()}-${d.getMonth()}`, label: d.toLocaleDateString('fr-FR', { month: 'short' }), count: 0 };
    });
    students.forEach((s) => {
      s.applications
        .filter((a) => a.status === 'ACCEPTED')
        .forEach((a) => {
          const d = new Date(a.createdAt);
          const key = `${d.getFullYear()}-${d.getMonth()}`;
          const bucket = monthlyBuckets.find((b) => b.key === key);
          if (bucket) bucket.count++;
        });
    });

    // Répartition des stages par secteur
    const sectorCounts = {};
    students.forEach((s) => {
      s.applications
        .filter((a) => a.status === 'ACCEPTED')
        .forEach((a) => {
          const sector = a.offer.company.sector || 'Autre';
          sectorCounts[sector] = (sectorCounts[sector] || 0) + 1;
        });
    });
    const totalAccepted = Object.values(sectorCounts).reduce((sum, n) => sum + n, 0) || 1;
    const bySector = Object.entries(sectorCounts).map(([sector, count]) => ({
      sector,
      percentage: Math.round((count / totalAccepted) * 100),
    }));

    // Entreprises partenaires les plus actives (par nb de candidatures reçues)
    const partners = await prisma.schoolPartner.findMany({ where: { schoolId: school.id }, include: { company: true } });
    const activePartners = await Promise.all(
      partners.map(async (p) => {
        const count = await prisma.application.count({
          where: { student: { schoolId: school.id }, offer: { companyId: p.companyId } },
        });
        return { name: p.company.name, count };
      })
    );
    activePartners.sort((a, b) => b.count - a.count);

    return res.json({
      success: true,
      data: {
        placementByDepartment,
        monthlyEvolution: monthlyBuckets.map(({ label, count }) => ({ label, count })),
        bySector,
        activePartners: activePartners.slice(0, 5),
      },
    });
  } catch (err) {
    console.error('Erreur getAnalytics (school):', err);
    return res.status(500).json({ success: false, message: 'Erreur serveur.' });
  }
}

module.exports = { getDashboard, getDepartments, getStudents, getPartners, getAnalytics };
