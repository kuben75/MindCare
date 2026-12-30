import type { AboutContent } from "@/schemas/about";
import type { SupportContent } from "@/schemas/support-areas";

export const DEFAULT_SECTION_TEMPLATE_ID = "default";

export const defaultAboutContent: AboutContent = {
    title: "Psycholog z wyboru,",
    highlightedTitle: "człowiek z doświadczenia.",
    biographyHtml: "<p>Jestem <strong>psychologiem</strong> ze specjalnością kliniczną. Obecnie realizuję specjalizację z <strong>traumatologii</strong>, co pozwala mi pracować z osobami doświadczającymi skutków traumy, przewlekłego stresu i obciążających wydarzeń życiowych.</p>\n\n<p>Szczególnie bliski jest mi temat relacji między psychiką a światem online. Badałam związek między poczuciem własnej wartości a mediami społecznościowymi – to ważny element mojego myślenia o zdrowiu psychicznym, zwłaszcza w pracy z młodymi dorosłymi.</p>\n\n<p>Wierzę, że zdrowie psychiczne buduje się nie tylko w gabinecie, ale także w jakości relacji i momentach zatrzymania. Jeśli szukasz miejsca, w którym możesz zostać wysłuchanym bez oceny – jesteś we właściwym miejscu.</p>",
    quote: "Mam również osobiste doświadczenie ciężkiej choroby nowotworowej. To doświadczenie w naturalny sposób pogłębiło moją wrażliwość na cierpienie, bezradność i lęk. Nauczyło mnie ono szczególnego szacunku do granic, siły i kruchości drugiego człowieka.",
    qualifications: [
        "Magister Psychologii",
        "Traumatologia"
    ],
    memberships: [
        {
            name: "Członek APA",
            description: "American Psychological Association. Największa organizacja psychologiczna na świecie, wyznaczająca najwyższe standardy etyczne i naukowe."
        }
    ],
    imageUrl: "/hero-photo.jpg",
    imageAlt: "Paulina Kawka-Mirek",
    layout: "TEXT_LEFT",
    showImage: true,
    showQuote: true,
    showQualifications: true,
    showMemberships: true
};

export const defaultSupportContent: SupportContent = {
    title: "W czym mogę Ci pomóc?",
    description: "Swoją pracę opieram na aktualnej wiedzy naukowej i standardach etycznych. Oferuję wsparcie w sytuacjach trudności emocjonalnych, kryzysów życiowych oraz długotrwałego przeciążenia.",
    layout: "CLASSIC",
    showReviews: true,
    items: [
        {
            title: "Trauma i PTSD",
            description: "Wsparcie dla osób zmagających się z Zespołem Stresu Pourazowego (PTSD) oraz skutkami traumy. Praca nad zrozumieniem mechanizmów, psychoedukacja i odzyskiwanie poczucia bezpieczeństwa po trudnych wydarzeniach.\n- Traumatologia\n- Przewlekły stres\n- Kryzysy życiowe",
            icon: "SHIELD",
            isVisible: true
        },
        {
            title: "Spektrum Autyzmu (ASD)",
            description: "Wsparcie dzieci ze spektrum autyzmu oraz ich rodzin. Praca nad zrozumieniem specyfiki funkcjonowania, metody wspierające rozwój w środowisku domowym oraz codzienne strategie radzenia sobie z wyzwaniami.\n- Psychoedukacja rodziców\n- Wsparcie w środowisku domowym\n- Dostosowanie aktywności",
            icon: "PUZZLE",
            isVisible: true
        },
        {
            title: "Młodzież i Cyfrowy Świat",
            description: "Specjalizuję się w relacji między psychiką a światem online. Pomagam młodym dorosłym i nastolatkom w problemach z samooceną, wizerunkiem i presją mediów społecznościowych.\n- Poczucie własnej wartości\n- Trudności okresu dorastania\n- Wpływ social mediów",
            icon: "DEVICE",
            isVisible: true
        },
        {
            title: "Redukcja Szkód",
            description: "Praca z osobami używającymi substancji psychoaktywnych w podejściu Harm Reduction. Skupienie na bezpieczeństwie, relacji i minimalizowaniu negatywnych skutków zachowań ryzykownych.\n- Uzależnienia\n- Zachowania ryzykowne\n- Bezpieczna relacja",
            icon: "HEART",
            isVisible: true
        }
    ]
};
