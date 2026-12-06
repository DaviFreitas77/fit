-- AlterTable
ALTER TABLE `user` ADD COLUMN `daily_carbs` DOUBLE NULL,
    ADD COLUMN `daily_energy_expenditure` DOUBLE NULL,
    ADD COLUMN `daily_fat` DOUBLE NULL,
    ADD COLUMN `daily_protein` DOUBLE NULL;

-- CreateIndex
CREATE INDEX `account_userId_idx` ON `account`(`userId`(191));

-- CreateIndex
CREATE INDEX `session_userId_idx` ON `session`(`userId`(191));
