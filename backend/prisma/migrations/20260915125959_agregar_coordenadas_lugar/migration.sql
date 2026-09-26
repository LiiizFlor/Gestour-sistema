/*
  Warnings:

  - Added the required column `latitud` to the `lugar` table without a default value. This is not possible if the table is not empty.
  - Added the required column `longitud` to the `lugar` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE "lugar" ADD COLUMN     "latitud" DECIMAL(9,6) NOT NULL,
ADD COLUMN     "longitud" DECIMAL(9,6) NOT NULL;
