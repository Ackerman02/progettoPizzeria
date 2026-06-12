-- CreateTable
CREATE TABLE "Prodotto" (
    "id" TEXT NOT NULL,
    "nome" TEXT NOT NULL,
    "categoria" TEXT NOT NULL,
    "descrizione" TEXT NOT NULL,
    "ingredienti" TEXT NOT NULL,
    "prezzo" DECIMAL(6,2) NOT NULL,
    "foto" TEXT,
    "mustTry" BOOLEAN NOT NULL DEFAULT false,
    "ordine" INTEGER NOT NULL DEFAULT 0,
    "attivo" BOOLEAN NOT NULL DEFAULT true,

    CONSTRAINT "Prodotto_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Prenotazione" (
    "id" TEXT NOT NULL,
    "nome" TEXT NOT NULL,
    "cognome" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "telefono" TEXT NOT NULL,
    "data" TEXT NOT NULL,
    "ora" TEXT NOT NULL,
    "persone" INTEGER NOT NULL,
    "note" TEXT,
    "stato" TEXT NOT NULL DEFAULT 'attesa',
    "creatoIl" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Prenotazione_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "SlotBloccato" (
    "id" TEXT NOT NULL,
    "data" TEXT NOT NULL,
    "ora" TEXT NOT NULL,
    "motivo" TEXT,

    CONSTRAINT "SlotBloccato_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Impostazioni" (
    "id" TEXT NOT NULL DEFAULT 'generale',
    "nomePizzeria" TEXT NOT NULL,
    "motto" TEXT NOT NULL,
    "indirizzo" TEXT NOT NULL,
    "telefono" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "orarioPranzo" TEXT NOT NULL,
    "orarioCena" TEXT NOT NULL,
    "giornoChiusura" TEXT NOT NULL,
    "postiTotali" INTEGER NOT NULL DEFAULT 60,

    CONSTRAINT "Impostazioni_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Admin" (
    "id" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "password" TEXT NOT NULL,

    CONSTRAINT "Admin_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Sessione" (
    "id" TEXT NOT NULL,
    "adminId" TEXT NOT NULL,
    "token" TEXT NOT NULL,
    "scadenza" TIMESTAMP(3) NOT NULL,
    "creataIl" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Sessione_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "Prenotazione_data_idx" ON "Prenotazione"("data");

-- CreateIndex
CREATE UNIQUE INDEX "SlotBloccato_data_ora_key" ON "SlotBloccato"("data", "ora");

-- CreateIndex
CREATE UNIQUE INDEX "Admin_email_key" ON "Admin"("email");

-- CreateIndex
CREATE UNIQUE INDEX "Sessione_token_key" ON "Sessione"("token");

-- AddForeignKey
ALTER TABLE "Sessione" ADD CONSTRAINT "Sessione_adminId_fkey" FOREIGN KEY ("adminId") REFERENCES "Admin"("id") ON DELETE CASCADE ON UPDATE CASCADE;
