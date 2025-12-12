/*
  Warnings:

  - You are about to drop the column `status` on the `Equipement` table. All the data in the column will be lost.
  - Added the required column `numeroSerie` to the `Equipement` table without a default value. This is not possible if the table is not empty.
  - Added the required column `prochaineMaintenance` to the `Equipement` table without a default value. This is not possible if the table is not empty.
  - Added the required column `updatedAt` to the `Equipement` table without a default value. This is not possible if the table is not empty.

*/
-- CreateTable
CREATE TABLE "HistoriqueEquipement" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "date" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "type" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "equipementId" INTEGER NOT NULL,
    "chantierId" INTEGER,
    CONSTRAINT "HistoriqueEquipement_equipementId_fkey" FOREIGN KEY ("equipementId") REFERENCES "Equipement" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "HistoriqueEquipement_chantierId_fkey" FOREIGN KEY ("chantierId") REFERENCES "Chantier" ("id") ON DELETE SET NULL ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "Equipe" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "nom" TEXT NOT NULL,
    "specialite" TEXT NOT NULL,
    "statut" TEXT NOT NULL DEFAULT 'active',
    "nombreMembres" INTEGER NOT NULL DEFAULT 1,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    "chantierId" INTEGER,
    "chefEquipeId" INTEGER,
    CONSTRAINT "Equipe_chantierId_fkey" FOREIGN KEY ("chantierId") REFERENCES "Chantier" ("id") ON DELETE SET NULL ON UPDATE CASCADE,
    CONSTRAINT "Equipe_chefEquipeId_fkey" FOREIGN KEY ("chefEquipeId") REFERENCES "Technicien" ("id") ON DELETE SET NULL ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "Specialite" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "nom" TEXT NOT NULL,
    "couleur" TEXT NOT NULL DEFAULT '#3B82F6'
);

-- CreateTable
CREATE TABLE "Commentaire" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "message" TEXT NOT NULL,
    "auteur" TEXT NOT NULL,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "chantierId" INTEGER NOT NULL,
    CONSTRAINT "Commentaire_chantierId_fkey" FOREIGN KEY ("chantierId") REFERENCES "Chantier" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- RedefineTables
PRAGMA defer_foreign_keys=ON;
PRAGMA foreign_keys=OFF;
CREATE TABLE "new_Affectation" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "dateDebut" DATETIME NOT NULL,
    "dateFin" DATETIME,
    "heures" INTEGER NOT NULL DEFAULT 0,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    "chantierId" INTEGER NOT NULL,
    "technicienId" INTEGER NOT NULL,
    CONSTRAINT "Affectation_chantierId_fkey" FOREIGN KEY ("chantierId") REFERENCES "Chantier" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "Affectation_technicienId_fkey" FOREIGN KEY ("technicienId") REFERENCES "Technicien" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);
INSERT INTO "new_Affectation" ("chantierId", "createdAt", "dateDebut", "dateFin", "heures", "id", "technicienId", "updatedAt") SELECT "chantierId", "createdAt", "dateDebut", "dateFin", "heures", "id", "technicienId", "updatedAt" FROM "Affectation";
DROP TABLE "Affectation";
ALTER TABLE "new_Affectation" RENAME TO "Affectation";
CREATE UNIQUE INDEX "Affectation_chantierId_technicienId_dateDebut_key" ON "Affectation"("chantierId", "technicienId", "dateDebut");
CREATE TABLE "new_Document" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "nom" TEXT NOT NULL,
    "type" TEXT NOT NULL,
    "url" TEXT NOT NULL,
    "taille" INTEGER,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "chantierId" INTEGER NOT NULL,
    CONSTRAINT "Document_chantierId_fkey" FOREIGN KEY ("chantierId") REFERENCES "Chantier" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);
INSERT INTO "new_Document" ("chantierId", "createdAt", "id", "nom", "taille", "type", "url") SELECT "chantierId", "createdAt", "id", "nom", "taille", "type", "url" FROM "Document";
DROP TABLE "Document";
ALTER TABLE "new_Document" RENAME TO "Document";
CREATE TABLE "new_Equipement" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "nom" TEXT NOT NULL,
    "type" TEXT NOT NULL,
    "numeroSerie" TEXT NOT NULL,
    "etat" TEXT NOT NULL DEFAULT 'fonctionnel',
    "description" TEXT,
    "dateDerniereMaintenance" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "prochaineMaintenance" DATETIME NOT NULL,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    "chantierId" INTEGER,
    CONSTRAINT "Equipement_chantierId_fkey" FOREIGN KEY ("chantierId") REFERENCES "Chantier" ("id") ON DELETE SET NULL ON UPDATE CASCADE
);
INSERT INTO "new_Equipement" ("chantierId", "createdAt", "description", "id", "nom", "type") SELECT "chantierId", "createdAt", "description", "id", "nom", "type" FROM "Equipement";
DROP TABLE "Equipement";
ALTER TABLE "new_Equipement" RENAME TO "Equipement";
CREATE UNIQUE INDEX "Equipement_numeroSerie_key" ON "Equipement"("numeroSerie");
CREATE TABLE "new_Etape" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "nom" TEXT NOT NULL,
    "statut" TEXT NOT NULL DEFAULT 'non-commencee',
    "ordre" INTEGER NOT NULL,
    "dateDebut" DATETIME,
    "dateFin" DATETIME,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    "chantierId" INTEGER NOT NULL,
    CONSTRAINT "Etape_chantierId_fkey" FOREIGN KEY ("chantierId") REFERENCES "Chantier" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);
INSERT INTO "new_Etape" ("chantierId", "createdAt", "dateDebut", "dateFin", "id", "nom", "ordre", "statut", "updatedAt") SELECT "chantierId", "createdAt", "dateDebut", "dateFin", "id", "nom", "ordre", "statut", "updatedAt" FROM "Etape";
DROP TABLE "Etape";
ALTER TABLE "new_Etape" RENAME TO "Etape";
CREATE UNIQUE INDEX "Etape_chantierId_ordre_key" ON "Etape"("chantierId", "ordre");
PRAGMA foreign_keys=ON;
PRAGMA defer_foreign_keys=OFF;

-- CreateIndex
CREATE UNIQUE INDEX "Specialite_nom_key" ON "Specialite"("nom");
