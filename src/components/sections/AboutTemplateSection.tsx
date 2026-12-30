import Image from "next/image";
import { sanitizeAboutBiography, type AboutContent } from "@/schemas/about";

export function AboutTemplateSection({ content, id }: { content: AboutContent; id?: string }) {
    const image = content.showImage && content.layout !== "MINIMAL" ? content.imageUrl : null;
    const split = image && (content.layout === "TEXT_LEFT" || content.layout === "TEXT_RIGHT");

    return (
        <section id={id} className="bg-white px-5 py-12 text-graphite dark:bg-zinc-900 dark:text-zinc-100 @container sm:px-8">
            <div className={`mx-auto grid max-w-6xl items-center gap-8 ${split ? "@2xl:grid-cols-2" : ""}`}>
                {image && (
                    <Image
                        src={image}
                        alt={content.imageAlt}
                        width={640}
                        height={640}
                        sizes="(min-width: 900px) 40vw, 85vw"
                        unoptimized={image.startsWith("blob:")}
                        className={`mx-auto h-auto w-full max-w-sm rounded-2xl shadow-lg ${content.layout === "TEXT_LEFT" ? "@2xl:order-last" : ""}`}
                    />
                )}
                <div className={`min-w-0 space-y-5 break-words ${split ? "" : "mx-auto w-full max-w-2xl"} ${content.layout === "CENTERED" ? "text-center" : ""}`}>
                    <h2 className="font-serif text-3xl leading-tight">
                        {content.title}
                        {content.highlightedTitle && <em className="block text-graphite/75 dark:text-zinc-300">{content.highlightedTitle}</em>}
                    </h2>
                    <div className="prose prose-stone max-w-none whitespace-pre-line text-inherit dark:prose-invert"
                         dangerouslySetInnerHTML={{ __html: sanitizeAboutBiography(content.biographyHtml) }} />
                    {content.showQuote && content.quote && (
                        <blockquote className="whitespace-pre-wrap rounded-xl border-l-4 border-sage bg-beige-light p-4 italic dark:bg-zinc-800">
                            {content.quote}
                        </blockquote>
                    )}
                    {content.showQualifications && content.qualifications.length > 0 && (
                        <ul aria-label="Kwalifikacje" className={`flex flex-wrap gap-2 ${content.layout === "CENTERED" ? "justify-center" : ""}`}>
                            {content.qualifications.map((label, index) => (
                                <li key={index} className="rounded-full border border-sage/40 px-3 py-1 text-sm">{label}</li>
                            ))}
                        </ul>
                    )}
                    {content.showMemberships && content.memberships.length > 0 && (
                        <ul aria-label="Członkostwo w organizacjach" className="space-y-2 text-sm">
                            {content.memberships.map(({ name, description }, index) => (
                                <li key={index}><strong>{name}</strong>{description && <p>{description}</p>}</li>
                            ))}
                        </ul>
                    )}
                </div>
            </div>
        </section>
    );
}
