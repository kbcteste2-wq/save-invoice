-- CreateEnum
CREATE TYPE "InvoiceStatus" AS ENUM ('IMPAYE', 'PAYE');

-- CreateTable
CREATE TABLE "users" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "password" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "users_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "invoices" (
    "id" TEXT NOT NULL,
    "codeFacture" TEXT NOT NULL,
    "client" TEXT NOT NULL,
    "telephone" TEXT,
    "description" TEXT,
    "montantHT" DECIMAL(14,2) NOT NULL,
    "tva" DECIMAL(14,2) NOT NULL DEFAULT 0,
    "montantTTC" DECIMAL(14,2) NOT NULL,
    "dateFacture" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "statut" "InvoiceStatus" NOT NULL DEFAULT 'IMPAYE',
    "paidAt" TIMESTAMP(3),
    "createdById" TEXT,
    "deletedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "invoices_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "company_settings" (
    "id" TEXT NOT NULL,
    "logo" TEXT,
    "nom" TEXT NOT NULL,
    "telephone" TEXT,
    "email" TEXT,
    "adresse" TEXT,
    "rccm" TEXT,
    "nif" TEXT,
    "tauxTva" DECIMAL(5,2) NOT NULL DEFAULT 18,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "company_settings_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "users_email_key" ON "users"("email");

-- CreateIndex
CREATE UNIQUE INDEX "invoices_codeFacture_key" ON "invoices"("codeFacture");

-- CreateIndex
CREATE INDEX "invoices_statut_idx" ON "invoices"("statut");

-- CreateIndex
CREATE INDEX "invoices_client_idx" ON "invoices"("client");

-- CreateIndex
CREATE INDEX "invoices_codeFacture_idx" ON "invoices"("codeFacture");

-- AddForeignKey
ALTER TABLE "invoices" ADD CONSTRAINT "invoices_createdById_fkey" FOREIGN KEY ("createdById") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;
