-- CreateEnum
CREATE TYPE "AboutLayout" AS ENUM ('TEXT_LEFT', 'TEXT_RIGHT', 'CENTERED', 'MINIMAL');

-- CreateTable
CREATE TABLE "AboutTemplate" (
    "id" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "highlightedTitle" TEXT NOT NULL,
    "biographyHtml" TEXT NOT NULL,
    "quote" TEXT NOT NULL,
    "qualifications" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "memberships" JSONB NOT NULL DEFAULT '[]',
    "imageUrl" TEXT,
    "imageAlt" TEXT NOT NULL,
    "layout" "AboutLayout" NOT NULL DEFAULT 'TEXT_LEFT',
    "showImage" BOOLEAN NOT NULL DEFAULT true,
    "showQuote" BOOLEAN NOT NULL DEFAULT true,
    "showQualifications" BOOLEAN NOT NULL DEFAULT true,
    "showMemberships" BOOLEAN NOT NULL DEFAULT true,
    "isActive" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "AboutTemplate_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "AboutTemplate_isActive_key" ON "AboutTemplate"("isActive") WHERE ("isActive" = true);
