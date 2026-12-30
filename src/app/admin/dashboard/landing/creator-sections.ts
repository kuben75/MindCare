const root = "/admin/dashboard/landing";

export const creatorSections = {
    hero: { path: root, title: "Kreator Hero", name: "Hero" },
    about: { path: `${root}/about`, title: "Kreator sekcji „O mnie”", name: "„O mnie”" },
    "support-areas": { path: `${root}/support-areas`, title: "Kreator obszarów wsparcia", name: "Obszary wsparcia" },
};

export type CreatorSection = keyof typeof creatorSections;
