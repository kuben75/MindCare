// @vitest-environment node
import { readdirSync, readFileSync } from "node:fs";
import { PGlite } from "@electric-sql/pglite";
import { PGLiteSocketServer } from "@electric-sql/pglite-socket";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "@prisma/client";
import { afterAll, beforeAll, beforeEach, expect, it, vi } from "vitest";
import { GET as list, POST } from "@/app/api/admin/support-areas/route";
import { GET, PUT, DELETE } from "@/app/api/admin/support-areas/[id]/route";
import { PATCH } from "@/app/api/admin/support-areas/[id]/activate/route";
import { requireAdmin } from "@/lib/requireAdmin";
import type { SupportTemplate } from "@/schemas/support-areas";
import { DEFAULT_SECTION_TEMPLATE_ID, defaultSupportContent } from "@/lib/default-section-content";

vi.mock("@/lib/requireAdmin", () => ({ requireAdmin: vi.fn() }));
vi.mock("@/infrastructure/prisma", () => ({ get default() { return client; } }));

let client: PrismaClient;
let database: PGlite;
let server: PGLiteSocketServer;

beforeAll(async () => {
    database = await PGlite.create();
    const migrations = "prisma/migrations";
    for (const directory of readdirSync(migrations, { withFileTypes: true })
        .filter(entry => entry.isDirectory()).map(entry => entry.name).sort()) {
        await database.exec(readFileSync(`${migrations}/${directory}/migration.sql`, "utf8"));
    }
    server = new PGLiteSocketServer({ db: database, host: "127.0.0.1", port: 0 });
    await server.start();
    client = new PrismaClient({ adapter: new PrismaPg({
        connectionString: `postgresql://postgres:postgres@${server.getServerConn()}/postgres`, max: 1,
    }) });
}, 30000);

afterAll(async () => {
    await client?.$disconnect();
    await server?.stop();
    await database?.close();
});

beforeEach(async () => {
    vi.mocked(requireAdmin).mockResolvedValue({ email: "admin@example.org", sessionId: "test" });
    await client.supportTemplate.deleteMany();
});

const trauma = { title: "Trauma", description: "Wsparcie po traumie.", icon: "SHIELD" };
const relations = { title: "Relacje", description: "Wsparcie w relacjach." };
const data = { title: "Obszary wsparcia", items: [trauma, relations] };
const request = (body: unknown = data) => new Request("http://localhost/api/admin/support-areas", {
    method: "POST",
    body: JSON.stringify(body),
});
const context = (id: string) => ({ params: Promise.resolve({ id }) });

async function createTemplate(): Promise<SupportTemplate> {
    const response = await POST(request());
    expect(response.status).toBe(201);
    return response.json();
}

it("saves all main cards and allows users to return to the main template without deleting it", async () => {
    const main = context(DEFAULT_SECTION_TEMPLATE_ID);
    expect((await DELETE(request(), main)).status).toBe(409);
    const result = await PUT(request({ ...defaultSupportContent, showReviews: false }), main);
    expect(result.status).toBe(200);
    expect(await result.json()).toMatchObject({
        title: defaultSupportContent.title,
        showReviews: false,
        items: defaultSupportContent.items.map((item, position) => ({ ...item, position })),
    });
    const custom = await createTemplate();
    expect((await PATCH(request(), context(custom.id))).status).toBe(200);
    expect((await DELETE(request(), main)).status).toBe(409);
    expect((await PATCH(request(), main)).status).toBe(200);
    expect(await client.supportTemplate.count({ where: { isActive: true } })).toBe(0);
    expect(await client.supportItem.count({ where: { templateId: DEFAULT_SECTION_TEMPLATE_ID } })).toBe(4);
});

it("rejects anonymous access to every operation", async () => {
    vi.mocked(requireAdmin).mockResolvedValue(null);
    const ctx = context("test");
    const results = await Promise.all([list(), POST(request()), GET(request(), ctx),
        PUT(request(), ctx), DELETE(request(), ctx), PATCH(request(), ctx)]);
    expect(results.map(response => response.status)).toEqual([401, 401, 401, 401, 401, 401]);
});

it.each([
    { title: " " },
    { layout: "unknown" },
    { showReviews: "true" },
    { isActive: true },
    { items: [{ ...trauma, icon: "unknown" }] },
    { items: [{ ...trauma, position: 0 }] },
    { items: [{ ...trauma, description: "" }] },
    { items: Array.from({ length: 31 }, () => trauma) },
])("rejects invalid input %j on create and update", async invalid => {
    expect((await POST(request({ ...data, ...invalid }))).status).toBe(400);
    expect((await PUT(request({ ...data, ...invalid }), context("missing"))).status).toBe(400);
});

it("creates a draft and returns cards in their saved order", async () => {
    const draft = await createTemplate();
    expect(draft).toMatchObject({
        isActive: false, layout: "CLASSIC", showReviews: true,
        items: [
            { title: "Trauma", position: 0, icon: "SHIELD", isVisible: true },
            { title: "Relacje", position: 1, icon: "NONE", isVisible: true },
        ],
    });
    expect(await (await list()).json()).toEqual([draft]);
    expect(await (await GET(request(), context(draft.id))).json()).toEqual(draft);
});

it("updates layout, review visibility and order, then removes cards omitted from the replacement", async () => {
    const draft = await createTemplate();
    const ctx = context(draft.id);
    const update = await PUT(request({
        ...data, layout: "ACCORDION", showReviews: false, items: [relations, { ...trauma, isVisible: false }],
    }), ctx);
    expect(update.status).toBe(200);
    expect(await update.json()).toMatchObject({
        layout: "ACCORDION", showReviews: false,
        items: [{ title: "Relacje", position: 0 }, { title: "Trauma", position: 1, isVisible: false }],
    });
    expect((await PUT(request({ ...data, items: [] }), ctx)).status).toBe(200);
    expect(await client.supportItem.count({ where: { templateId: draft.id } })).toBe(0);
});

it("deletes a draft and its cards and returns 404 for missing drafts", async () => {
    const draft = await createTemplate();
    const ctx = context(draft.id);
    expect((await DELETE(request(), ctx)).status).toBe(200);
    expect(await client.supportItem.count({ where: { templateId: draft.id } })).toBe(0);
    expect((await DELETE(request(), ctx)).status).toBe(404);
    expect((await PUT(request(), ctx)).status).toBe(404);
    expect((await GET(request(), ctx)).status).toBe(404);
});

it("preserves the previous title and cards if writing the replacement fails", async () => {
    const draft = await createTemplate();
    const ctx = context(draft.id);
    await database.exec(`ALTER TABLE "SupportItem" ADD CONSTRAINT "test_rejected_title" CHECK (title <> 'Odrzucona karta')`);
    try {
        const response = await PUT(request({
            title: "Nowy tytuł", items: [{ ...trauma, title: "Odrzucona karta" }],
        }), ctx);
        expect(response.status).toBe(500);
        expect(await (await GET(request(), ctx)).json()).toEqual(draft);
    } finally {
        await database.exec(`ALTER TABLE "SupportItem" DROP CONSTRAINT "test_rejected_title"`);
    }
});

it("protects the published template and leaves other sections active", async () => {
    const about = await client.aboutTemplate.create({
        data: { title: "O mnie", highlightedTitle: "", biographyHtml: "<p>Biografia</p>",
            quote: "", imageAlt: "", isActive: true },
    });
    const first = await createTemplate();
    const second = await createTemplate();
    const published = await PATCH(request(), context(first.id));
    expect(published.status).toBe(200);
    expect(await published.json()).toMatchObject({ isActive: true });
    expect((await DELETE(request(), context(first.id))).status).toBe(409);
    expect((await PATCH(request(), context("missing"))).status).toBe(404);
    expect(await client.supportTemplate.count({ where: { id: first.id, isActive: true } })).toBe(1);

    await expect(database.query('UPDATE "SupportTemplate" SET "isActive" = true WHERE id = $1', [second.id]))
        .rejects.toMatchObject({ code: "23505" });
    expect((await PATCH(request(), context(second.id))).status).toBe(200);
    expect(await client.supportTemplate.findMany({ where: { isActive: true }, select: { id: true } }))
        .toEqual([{ id: second.id }]);
    expect(await client.aboutTemplate.count({ where: { id: about.id, isActive: true } })).toBe(1);
});
