/*
  Warnings:

  - You are about to drop the column `target_price` on the `Watchlist` table. All the data in the column will be lost.
  - You are about to drop the column `target_type` on the `Watchlist` table. All the data in the column will be lost.
  - Added the required column `price_target` to the `Watchlist` table without a default value. This is not possible if the table is not empty.
  - Added the required column `price_type` to the `Watchlist` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE "Watchlist" DROP COLUMN "target_price",
DROP COLUMN "target_type",
ADD COLUMN     "price_target" DECIMAL(12,2) NOT NULL,
ADD COLUMN     "price_type" "WatchlistTargetType" NOT NULL;
