-- AlterTable
ALTER TABLE "Watchlist" ALTER COLUMN "notes" DROP NOT NULL,
ALTER COLUMN "price_target" DROP NOT NULL,
ALTER COLUMN "price_type" DROP NOT NULL;
