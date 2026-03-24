/*
  Warnings:

  - The `kyc_status` column on the `users` table would be dropped and recreated. This will lead to data loss if there is data in the column.

*/
-- CreateEnum
CREATE TYPE "KycStatus" AS ENUM ('PENDING', 'VERIFIED', 'BLOCK');

-- AlterTable
ALTER TABLE "users" DROP COLUMN "kyc_status",
ADD COLUMN     "kyc_status" "KycStatus" NOT NULL DEFAULT 'VERIFIED';
