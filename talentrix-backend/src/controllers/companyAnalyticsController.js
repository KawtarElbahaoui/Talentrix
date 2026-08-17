const prisma = require('../config/db');

/** GET /api/company/dashboard  (stats rapides + top candidats) */
async function getDashboardStats(req, res) {
  try {
    const company = await prisma.company.findUnique({ where: { userId: req.user.userId } });
    if (!company) {
      return res.status(403).json({ success: false, message: 'Accès réservé aux entreprises.' });
    }

    const [activeOffers, totalApplications, upcomingInterviews, applications] = await Promise.all([
      prisma.offer.count({ where: { companyId: company.id, status: 'PUBLISHED' } }),
      prisma.application.count({ where: { offer: { companyId: company.id } } }),
      prisma.interview.count({
        where: { application: { offer: { companyId: company.id } }, status: 'SCHEDULED' },
      }),
      prisma.application.findMany({
        where: { offer: { companyId: company.id } },
        select: { matchScore: true },
      }),
    ]);

    const scored = applications.filter((a) => a.matchScore !== null);
    const avgScore = scored.length
      ? Math.round(scored.reduce((sum, a) => sum + a.matchScore, 0) / scored.length)
      : 0;

    const [topApplications, selectedRows] = await Promise.all([
      prisma.application.findMany({
        where: { offer: { companyId: company.id } },
        include: {
          student: { select: { id: true, firstName: true, lastName: true, filiere: true, niveau: true, schoolId: true, school: { select: { name: true } } } },
          offer: { select: { id: true, title: true } },
        },
        orderBy: { matchScore: 'desc' }, take: 10,
      }),
      prisma.companyCandidateSelection.findMany({
        where: { companyId: company.id },
        include: { student: { select: { id: true, firstName: true, lastName: true, filiere: true, niveau: true, schoolId: true, school: { select: { name: true } } } } },
        orderBy: { createdAt: 'desc' }, take: 10,
      }),
    ]);
    const merged = new Map();
    selectedRows.forEach((row) => merged.set(row.student.id, { id: row.id, student: row.student, selectedDuringOnboarding: true, matchScore: null }));
    topApplications.forEach((app) => merged.set(app.student.id, { ...app, selectedDuringOnboarding: merged.get(app.student.id)?.selectedDuringOnboarding || false }));
    const topCandidates = Array.from(merged.values()).sort((a, b) => (b.matchScore ?? -1) - (a.matchScore ?? -1)).slice(0, 8);

    return res.json({
      success: true,
      data: {
        activeOffers,
        totalApplications,
        upcomingInterviews,
        avgMatchScore: avgScore,
        topCandidates,
      },
    });
  } catch (err) {
    console.error('Erreur getDashboardStats:', err);
    return res.status(500).json({ success: false, message: 'Erreur serveur.' });
  }
}

/** GET /api/company/analytics  (données pour les graphiques) */
async function getAnalytics(req, res) {
  try {
    const company = await prisma.company.findUnique({ where: { userId: req.user.userId } });
    if (!company) {
      return res.status(403).json({ success: false, message: 'Accès réservé aux entreprises.' });
    }

    const applications = await prisma.application.findMany({
      where: { offer: { companyId: company.id } },
      select: { createdAt: true, matchScore: true },
    });

    // --- Candidatures par mois (6 derniers mois) ---
    const monthLabels = ['Jan', 'Fév', 'Mar', 'Avr', 'Mai', 'Jun', 'Jul', 'Aoû', 'Sep', 'Oct', 'Nov', 'Déc'];
    const now = new Date();
    const monthlyBuckets = Array.from({ length: 6 }, (_, i) => {
      const d = new Date(now.getFullYear(), now.getMonth() - (5 - i), 1);
      return { month: monthLabels[d.getMonth()], year: d.getFullYear(), monthIndex: d.getMonth(), count: 0, scores: [] };
    });

    applications.forEach((app) => {
      const bucket = monthlyBuckets.find(
        (b) => b.monthIndex === app.createdAt.getMonth() && b.year === app.createdAt.getFullYear()
      );
      if (bucket) {
        bucket.count += 1;
        if (app.matchScore !== null) bucket.scores.push(app.matchScore);
      }
    });

    const applicationsOverTime = monthlyBuckets.map((b) => ({ month: b.month, value: b.count }));
    const avgScoreOverTime = monthlyBuckets.map((b) => ({
      month: b.month,
      value: b.scores.length ? Math.round(b.scores.reduce((s, v) => s + v, 0) / b.scores.length) : 0,
    }));

    // --- Compétences les plus demandées (à partir des offres publiées) ---
    const offers = await prisma.offer.findMany({
      where: { companyId: company.id },
      select: { requiredSkills: true },
    });
    const skillCounts = {};
    offers.forEach((o) => {
      o.requiredSkills
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean)
        .forEach((skill) => {
          skillCounts[skill] = (skillCounts[skill] || 0) + 1;
        });
    });
    const topSkills = Object.entries(skillCounts)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 6)
      .map(([skill, count]) => ({ skill, count }));

    return res.json({
      success: true,
      data: { applicationsOverTime, avgScoreOverTime, topSkills },
    });
  } catch (err) {
    console.error('Erreur getAnalytics:', err);
    return res.status(500).json({ success: false, message: 'Erreur serveur.' });
  }
}

module.exports = { getDashboardStats, getAnalytics };
