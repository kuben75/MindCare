import { Hero } from "@/components/sections/Hero";
import {About} from "@/components/sections/About";
import {AboutTemplateSection} from "@/components/sections/AboutTemplateSection";
import {aboutContentFromRecord} from "@/lib/about-content";
import {Specializations} from "@/components/sections/Specializations";
import {SupportTemplateSection} from "@/components/sections/SupportTemplateSection";
import {supportContentFromRecord} from "@/lib/support-content";
import {Calendar} from "@/components/sections/Calendar";
import {Contact} from "@/components/sections/Contact";
import prisma from "@/infrastructure/prisma";
import {HeroPreview} from "@/components/layout/HeroPreview";
import {Pricing} from "@/components/sections/Pricing";
import { DEFAULT_SECTION_TEMPLATE_ID } from "@/lib/default-section-content";

export const dynamic = "force-dynamic";
const publishedOrDefault = {
    where: { OR: [{ isActive: true }, { id: DEFAULT_SECTION_TEMPLATE_ID }] },
    orderBy: { isActive: "desc" as const },
};

export default async function Home() {
    const [activeHero, activeAbout, activeSupport] = await Promise.all([
        prisma.heroTemplate.findFirst({ where: { isActive: true } }),
        prisma.aboutTemplate.findFirst(publishedOrDefault),
        prisma.supportTemplate.findFirst({
            ...publishedOrDefault,
            include: { items: { orderBy: { position: "asc" } } },
        }),
    ]);
    const about = activeAbout && aboutContentFromRecord(activeAbout);

    return (
        <div className="flex flex-col w-full">
            {activeHero ? (
                <HeroPreview title={activeHero.title} subtitle={activeHero.subtitle} imageUrl={activeHero.imageUrl || "/photo-horizontal.jpg"} layout={activeHero.layout} imageStyle={activeHero.imageStyle} showPrimaryButton={activeHero.showPrimaryButton} primaryButtonText={activeHero.primaryButtonText} primaryButtonLink={activeHero.primaryButtonLink} showZnanyLekarz={activeHero.showZnanyLekarz}  />
            ): (
                <Hero />
                )}
            {about ? <AboutTemplateSection content={about} id="o-mnie" /> : <About />}
            {activeSupport ? (
                <SupportTemplateSection content={supportContentFromRecord(activeSupport)} id="specjalizacja" />
            ) : <Specializations />}
            <Pricing />
            <Calendar />
            <Contact />
        </div>
    );
}
