-- CreateTable
CREATE TABLE "chat_visitors" (
    "id" TEXT NOT NULL,
    "fullName" VARCHAR(80) NOT NULL,
    "phone" VARCHAR(20) NOT NULL,
    "email" VARCHAR(254),
    "locale" VARCHAR(2) NOT NULL,
    "consentVersion" VARCHAR(20) NOT NULL,
    "consentedAt" TIMESTAMP(3) NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "chat_visitors_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "chat_sessions" (
    "id" TEXT NOT NULL,
    "tokenHash" CHAR(64) NOT NULL,
    "visitorId" TEXT NOT NULL,
    "expiresAt" TIMESTAMP(3) NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "chat_sessions_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "chat_visitors_phone_idx" ON "chat_visitors"("phone");

-- CreateIndex
CREATE INDEX "chat_visitors_createdAt_idx" ON "chat_visitors"("createdAt");

-- CreateIndex
CREATE UNIQUE INDEX "chat_sessions_tokenHash_key" ON "chat_sessions"("tokenHash");

-- CreateIndex
CREATE INDEX "chat_sessions_visitorId_idx" ON "chat_sessions"("visitorId");

-- CreateIndex
CREATE INDEX "chat_sessions_expiresAt_idx" ON "chat_sessions"("expiresAt");

-- AddForeignKey
ALTER TABLE "chat_sessions" ADD CONSTRAINT "chat_sessions_visitorId_fkey" FOREIGN KEY ("visitorId") REFERENCES "chat_visitors"("id") ON DELETE CASCADE ON UPDATE CASCADE;
