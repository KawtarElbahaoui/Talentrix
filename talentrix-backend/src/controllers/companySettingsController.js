const prisma = require('../config/db');
const bcrypt = require('bcryptjs');

/** GET /api/company/settings */
async function getSettings(req, res) {
  try {
    const company = await prisma.company.findUnique({ where: { userId: req.user.userId } });
    if (!company) {
      return res.status(403).json({ success: false, message: 'Accès réservé aux entreprises.' });
    }
    return res.json({ success: true, data: company });
  } catch (err) {
    console.error('Erreur getSettings:', err);
    return res.status(500).json({ success: false, message: 'Erreur serveur.' });
  }
}

/**
 * PATCH /api/company/settings
 * body: { name?, sector?, description?, website?, address?, logoUrl? }
 */
async function updateCompanyInfo(req, res) {
  try {
    const { name, sector, description, website, address, logoUrl } = req.body;
    const company = await prisma.company.findUnique({ where: { userId: req.user.userId } });
    if (!company) {
      return res.status(403).json({ success: false, message: 'Accès réservé aux entreprises.' });
    }

    const updated = await prisma.company.update({
      where: { id: company.id },
      data: {
        ...(name !== undefined && { name }),
        ...(sector !== undefined && { sector }),
        ...(description !== undefined && { description }),
        ...(website !== undefined && { website }),
        ...(address !== undefined && { address }),
        ...(logoUrl !== undefined && { logoUrl }),
      },
    });

    return res.json({ success: true, message: 'Informations mises à jour.', data: updated });
  } catch (err) {
    console.error('Erreur updateCompanyInfo:', err);
    return res.status(500).json({ success: false, message: 'Erreur serveur.' });
  }
}

/**
 * PATCH /api/company/settings/password
 * body: { currentPassword, newPassword }
 */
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
    console.error('Erreur updatePassword:', err);
    return res.status(500).json({ success: false, message: 'Erreur serveur.' });
  }
}

module.exports = { getSettings, updateCompanyInfo, updatePassword };
