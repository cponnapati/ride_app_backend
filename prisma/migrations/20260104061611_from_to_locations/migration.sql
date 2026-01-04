/*
  Warnings:

  - You are about to drop the column `lat` on the `DriverProfile` table. All the data in the column will be lost.
  - You are about to drop the column `lng` on the `DriverProfile` table. All the data in the column will be lost.

*/
-- AlterTable
ALTER TABLE "DriverProfile" DROP COLUMN "lat",
DROP COLUMN "lng",
ADD COLUMN     "currentLocation" TEXT;
