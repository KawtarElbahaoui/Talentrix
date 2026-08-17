ALTER TABLE `users` ADD COLUMN `oauthProvider` VARCHAR(191) NULL, ADD COLUMN `oauthSubject` VARCHAR(191) NULL, ADD COLUMN `avatarUrl` VARCHAR(191) NULL;

CREATE TABLE `company_candidate_selections` (
  `id` INTEGER NOT NULL AUTO_INCREMENT,
  `companyId` INTEGER NOT NULL,
  `studentId` INTEGER NOT NULL,
  `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  UNIQUE INDEX `company_candidate_selections_companyId_studentId_key`(`companyId`, `studentId`),
  INDEX `company_candidate_selections_studentId_idx`(`studentId`),
  CONSTRAINT `company_candidate_selections_companyId_fkey` FOREIGN KEY (`companyId`) REFERENCES `companies`(`id`) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `company_candidate_selections_studentId_fkey` FOREIGN KEY (`studentId`) REFERENCES `students`(`id`) ON DELETE CASCADE ON UPDATE CASCADE
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
