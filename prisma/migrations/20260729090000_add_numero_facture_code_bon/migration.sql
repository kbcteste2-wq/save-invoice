-- AlterTable: add numeroFacture and codeBon as required columns.
-- Existing rows are backfilled from codeFacture so the NOT NULL constraint
-- can be applied, then the temporary default is dropped.
ALTER TABLE "invoices" ADD COLUMN "numeroFacture" TEXT;
ALTER TABLE "invoices" ADD COLUMN "codeBon" TEXT;

UPDATE "invoices" SET "numeroFacture" = "codeFacture", "codeBon" = "codeFacture" WHERE "numeroFacture" IS NULL;

ALTER TABLE "invoices" ALTER COLUMN "numeroFacture" SET NOT NULL;
ALTER TABLE "invoices" ALTER COLUMN "codeBon" SET NOT NULL;
