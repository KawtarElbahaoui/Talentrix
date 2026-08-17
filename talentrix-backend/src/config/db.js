const { PrismaClient } = require('@prisma/client');

// Un seul client Prisma partagé dans toute l'application
// (évite d'ouvrir trop de connexions MySQL en dev avec nodemon)
const prisma = new PrismaClient({
  log: process.env.NODE_ENV === 'development' ? ['warn', 'error'] : ['error'],
});

module.exports = prisma;
