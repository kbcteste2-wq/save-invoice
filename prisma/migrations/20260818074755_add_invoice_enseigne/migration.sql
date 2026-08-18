-- Ajoute la colonne "enseigne" (Carrefour/Auchan), distincte du champ "client"
-- qui redevient un texte libre modifiable par l'utilisateur.
ALTER TABLE "invoices" ADD COLUMN "enseigne" TEXT;

-- Backfill: pour les factures existantes, le champ "client" contenait jusqu'ici
-- exactement "Carrefour" ou "Auchan". On reprend cette valeur comme enseigne.
-- Les lignes dont le client ne correspond a aucune des deux enseignes
-- (donnees de test) sont rattachees a "Carrefour" par defaut.
UPDATE "invoices"
SET "enseigne" = CASE
  WHEN "client" ILIKE 'carrefour' THEN 'Carrefour'
  WHEN "client" ILIKE 'auchan' THEN 'Auchan'
  ELSE 'Carrefour'
END
WHERE "enseigne" IS NULL;

ALTER TABLE "invoices" ALTER COLUMN "enseigne" SET NOT NULL;

CREATE INDEX "invoices_enseigne_idx" ON "invoices"("enseigne");
