/*
  Warnings:

  - Added the required column `notes` to the `Watchlist` table without a default value. This is not possible if the table is not empty.
  - Added the required column `target_price` to the `Watchlist` table without a default value. This is not possible if the table is not empty.
  - Added the required column `target_type` to the `Watchlist` table without a default value. This is not possible if the table is not empty.

*/
-- CreateEnum
CREATE TYPE "WatchlistTargetType" AS ENUM ('BUY_BELOW', 'SELL_ABOVE');

-- AlterTable
ALTER TABLE "Watchlist" ADD COLUMN     "notes" TEXT NOT NULL,
ADD COLUMN     "target_price" DECIMAL(12,2) NOT NULL,
ADD COLUMN     "target_type" "WatchlistTargetType" NOT NULL;
