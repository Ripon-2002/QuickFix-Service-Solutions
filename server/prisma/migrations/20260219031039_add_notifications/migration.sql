/*
  Warnings:

  - You are about to drop the column `body` on the `Notification` table. All the data in the column will be lost.
  - You are about to drop the column `link` on the `Notification` table. All the data in the column will be lost.
  - Added the required column `message` to the `Notification` table without a default value. This is not possible if the table is not empty.
  - Changed the type of `type` on the `Notification` table. No cast exists, the column would be dropped and recreated, which cannot be done if there is data, since the column is required.

*/
-- CreateEnum
CREATE TYPE "NotificationType" AS ENUM ('JOB_ACCEPTED', 'NEW_MESSAGE', 'JOB_STATUS');

-- AlterTable
ALTER TABLE "Notification" DROP COLUMN "body",
DROP COLUMN "link",
ADD COLUMN     "jobId" TEXT,
ADD COLUMN     "message" TEXT NOT NULL,
DROP COLUMN "type",
ADD COLUMN     "type" "NotificationType" NOT NULL;
