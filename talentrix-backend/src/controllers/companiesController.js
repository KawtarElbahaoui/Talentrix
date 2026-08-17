const prisma = require('../config/db');

/**
 * GET /api/companies/suggested?sectors=Technologie,Finance
 * Route PUBLIQUE utilisée pendant l'onboarding étudiant (avant création de compte) :
 * suggère des entreprises en fonction des secteurs sélectionnés à l'étape "Préférences".
 */
async function getSuggestedCompanies(req, res) {
  try {
    const sectors = (req.query.sectors || '')
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);

    const companies = await prisma.company.findMany({ take: 20, orderBy: { createdAt: 'desc' } });

    const scored = companies.map((company) => {
      const sectorMatch = sectors.some((s) => company.sector?.toLowerCase().includes(s.toLowerCase()));
      const baseScore = sectorMatch ? 85 : 70;
      const jitter = Math.floor(Math.random() * 12);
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
    console.error('Erreur getSuggestedCompanies:', err);
    return res.status(500).json({ success: false, message: 'Erreur serveur.' });
  }
}

module.exports = { getSuggestedCompanies };
