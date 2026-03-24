/*
  Warnings:

  - You are about to drop the column `city` on the `student_profiles` table. All the data in the column will be lost.
  - You are about to drop the column `completedCoursesCount` on the `student_profiles` table. All the data in the column will be lost.
  - You are about to drop the column `country` on the `student_profiles` table. All the data in the column will be lost.
  - You are about to drop the column `dob` on the `student_profiles` table. All the data in the column will be lost.
  - You are about to drop the column `education` on the `student_profiles` table. All the data in the column will be lost.
  - You are about to drop the column `enrolledCoursesCount` on the `student_profiles` table. All the data in the column will be lost.
  - You are about to drop the column `fullName` on the `student_profiles` table. All the data in the column will be lost.
  - You are about to drop the column `gender` on the `student_profiles` table. All the data in the column will be lost.
  - You are about to drop the column `language` on the `student_profiles` table. All the data in the column will be lost.
  - You are about to drop the column `overallProgress` on the `student_profiles` table. All the data in the column will be lost.
  - You are about to drop the column `profilePhoto` on the `student_profiles` table. All the data in the column will be lost.
  - You are about to drop the column `state` on the `student_profiles` table. All the data in the column will be lost.
  - You are about to drop the column `totalLearningTime` on the `student_profiles` table. All the data in the column will be lost.
  - You are about to drop the column `bio` on the `users` table. All the data in the column will be lost.
  - You are about to drop the column `phone` on the `users` table. All the data in the column will be lost.
  - You are about to drop the column `phoneVerified` on the `users` table. All the data in the column will be lost.
  - You are about to drop the column `twoFactorEnabled` on the `users` table. All the data in the column will be lost.
  - You are about to drop the column `username` on the `users` table. All the data in the column will be lost.

*/
-- CreateEnum
CREATE TYPE "DifficultyPreference" AS ENUM ('BEGINNER', 'INTERMEDIATE', 'ADVANCED');

-- DropIndex
DROP INDEX "users_phone_key";

-- DropIndex
DROP INDEX "users_username_key";

-- AlterTable
ALTER TABLE "student_profiles" DROP COLUMN "city",
DROP COLUMN "completedCoursesCount",
DROP COLUMN "country",
DROP COLUMN "dob",
DROP COLUMN "education",
DROP COLUMN "enrolledCoursesCount",
DROP COLUMN "fullName",
DROP COLUMN "gender",
DROP COLUMN "language",
DROP COLUMN "overallProgress",
DROP COLUMN "profilePhoto",
DROP COLUMN "state",
DROP COLUMN "totalLearningTime",
ADD COLUMN     "access_geo_location" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN     "address" TEXT,
ADD COLUMN     "area_address" TEXT,
ADD COLUMN     "board_or_university_name" TEXT,
ADD COLUMN     "country_code" TEXT,
ADD COLUMN     "difficulty_preference" "DifficultyPreference",
ADD COLUMN     "email" TEXT,
ADD COLUMN     "firstName" TEXT,
ADD COLUMN     "languages" TEXT[] DEFAULT ARRAY[]::TEXT[],
ADD COLUMN     "lastName" TEXT,
ADD COLUMN     "last_education" TEXT,
ADD COLUMN     "latitude" DOUBLE PRECISION,
ADD COLUMN     "learning_goals" TEXT[] DEFAULT ARRAY[]::TEXT[],
ADD COLUMN     "learning_pace" TEXT[] DEFAULT ARRAY[]::TEXT[],
ADD COLUMN     "longitude" DOUBLE PRECISION,
ADD COLUMN     "mobile_number" TEXT,
ADD COLUMN     "preferred_learning_mode" TEXT[] DEFAULT ARRAY[]::TEXT[],
ADD COLUMN     "school_or_college_name" TEXT,
ADD COLUMN     "skills" TEXT[] DEFAULT ARRAY[]::TEXT[],
ADD COLUMN     "student_img_url" TEXT;

-- AlterTable
ALTER TABLE "users" DROP COLUMN "bio",
DROP COLUMN "phone",
DROP COLUMN "phoneVerified",
DROP COLUMN "twoFactorEnabled",
DROP COLUMN "username";

-- CreateTable
CREATE TABLE "email_verifications" (
    "email" TEXT NOT NULL,
    "token" TEXT NOT NULL,
    "isVerified" BOOLEAN NOT NULL DEFAULT false,
    "expiresAt" TIMESTAMP(3) NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "email_verifications_pkey" PRIMARY KEY ("email")
);

-- CreateIndex
CREATE UNIQUE INDEX "email_verifications_token_key" ON "email_verifications"("token");
