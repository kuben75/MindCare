import type { SupportContent } from "@/schemas/support-areas";

export function supportContentFromRecord(record: SupportContent): SupportContent {
    const { title, description, layout, showReviews, items } = record;
    return {
        title, description, layout, showReviews,
        items: items.map(({ title, description, icon, isVisible }) => ({ title, description, icon, isVisible })),
    };
}
