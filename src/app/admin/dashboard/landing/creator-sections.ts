const root = "/admin/dashboard/landing";

export const creatorSections = {
    hero: { path: root, title: "Kreator sekcji powitalnej", name: "powitalnej" },
    about: { path: `${root}/about`, title: "Kreator sekcji „O mnie”", name: "„O mnie”" },
    "support-areas": { path: `${root}/support-areas`, title: "Kreator obszarów wsparcia", name: "Obszary wsparcia" },
};

export type CreatorSection = keyof typeof creatorSections;
