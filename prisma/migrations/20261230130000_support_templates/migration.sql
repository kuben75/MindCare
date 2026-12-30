-- CreateEnum
CREATE TYPE "SupportLayout" AS ENUM ('CLASSIC', 'GRID', 'LIST', 'ACCORDION');

-- CreateEnum
CREATE TYPE "SupportIcon" AS ENUM ('NONE', 'SHIELD', 'PUZZLE', 'DEVICE', 'HEART', 'BRAIN', 'PEOPLE', 'MESSAGE');

-- CreateTable
CREATE TABLE "SupportTemplate" (
    "id" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "description" TEXT NOT NULL DEFAULT '',
    "layout" "SupportLayout" NOT NULL DEFAULT 'CLASSIC',
    "showReviews" BOOLEAN NOT NULL DEFAULT true,
    "isActive" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "SupportTemplate_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "SupportItem" (
    "id" TEXT NOT NULL,
    "templateId" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "icon" "SupportIcon" NOT NULL DEFAULT 'NONE',
    "isVisible" BOOLEAN NOT NULL DEFAULT true,
    "position" INTEGER NOT NULL,

    CONSTRAINT "SupportItem_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "SupportTemplate_isActive_key" ON "SupportTemplate"("isActive") WHERE ("isActive" = true);

-- CreateIndex
CREATE UNIQUE INDEX "SupportItem_templateId_position_key" ON "SupportItem"("templateId", "position");

-- AddForeignKey
ALTER TABLE "SupportItem" ADD CONSTRAINT "SupportItem_templateId_fkey" FOREIGN KEY ("templateId") REFERENCES "SupportTemplate"("id") ON DELETE CASCADE ON UPDATE CASCADE;
