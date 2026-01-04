/*
  Warnings:

  - You are about to drop the column `dropLat` on the `Ride` table. All the data in the column will be lost.
  - You are about to drop the column `dropLng` on the `Ride` table. All the data in the column will be lost.
  - You are about to drop the column `pickupLat` on the `Ride` table. All the data in the column will be lost.
  - You are about to drop the column `pickupLng` on the `Ride` table. All the data in the column will be lost.
  - Added the required column `fromLocation` to the `Ride` table without a default value. This is not possible if the table is not empty.
  - Added the required column `toLocation` to the `Ride` table without a default value. This is not possible if the table is not empty.
  - Changed the type of `status` on the `Ride` table. No cast exists, the column would be dropped and recreated, which cannot be done if there is data, since the column is required.

*/
-- AlterTable
ALTER TABLE "Ride" DROP COLUMN "dropLat",
DROP COLUMN "dropLng",
DROP COLUMN "pickupLat",
DROP COLUMN "pickupLng",
ADD COLUMN     "fromLocation" TEXT NOT NULL,
ADD COLUMN     "toLocation" TEXT NOT NULL,
DROP COLUMN "status",
ADD COLUMN     "status" TEXT NOT NULL;

-- CreateIndex
CREATE INDEX "Ride_status_idx" ON "Ride"("status");
