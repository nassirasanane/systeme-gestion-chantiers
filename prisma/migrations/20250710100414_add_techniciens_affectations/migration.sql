-- CreateTable
CREATE TABLE "Technicien" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "nom" TEXT NOT NULL,
    "prenom" TEXT NOT NULL,
    "specialite" TEXT NOT NULL,
    "statut" TEXT NOT NULL DEFAULT 'disponible',
    "chantierActuel" TEXT,
    "heures" INTEGER NOT NULL DEFAULT 0,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL
);

-- CreateTable
CREATE TABLE "Affectation" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "dateDebut" DATETIME NOT NULL,
    "dateFin" DATETIME,
    "heures" INTEGER NOT NULL DEFAULT 0,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    "chantierId" INTEGER NOT NULL,
    "technicienId" INTEGER NOT NULL,
    CONSTRAINT "Affectation_chantierId_fkey" FOREIGN KEY ("chantierId") REFERENCES "Chantier" ("id") ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT "Affectation_technicienId_fkey" FOREIGN KEY ("technicienId") REFERENCES "Technicien" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);

-- CreateIndex
CREATE UNIQUE INDEX "Affectation_chantierId_technicienId_dateDebut_key" ON "Affectation"("chantierId", "technicienId", "dateDebut");
