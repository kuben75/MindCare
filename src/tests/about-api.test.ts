// @vitest-environment node
import { readFileSync } from "node:fs";
import { PGlite } from "@electric-sql/pglite";
import { PGLiteSocketServer } from "@electric-sql/pglite-socket";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "@prisma/client";
import { afterAll, beforeAll, beforeEach, expect, it, vi } from "vitest";
import { GET as list, POST } from "@/app/api/admin/about/route";
import { GET, PUT, DELETE } from "@/app/api/admin/about/[id]/route";
import { PATCH } from "@/app/api/admin/about/[id]/activate/route";
import { requireAdmin } from "@/lib/requireAdmin";
import { DEFAULT_SECTION_TEMPLATE_ID, defaultAboutContent } from "@/lib/default-section-content";

vi.mock("@/lib/requireAdmin", () => ({ requireAdmin: vi.fn() }));
vi.mock("@/infrastructure/prisma", () => ({ get default() { return client; } }));

let client: PrismaClient;
let db: PGlite;
let server: PGLiteSocketServer;

beforeAll(async () => {
    db = await PGlite.create();
    await db.exec(readFileSync("prisma/migrations/20261230120000_about_templates/migration.sql", "utf8"));
    server = new PGLiteSocketServer({ db, host: "127.0.0.1", port: 0 });
    await server.start();
    const adapter = new PrismaPg({
        connectionString: `postgresql://postgres:postgres@${server.getServerConn()}/postgres`,
        max: 1,
    });
    client = new PrismaClient({ adapter });
}, 30000);

afterAll(async () => {
    await client?.$disconnect();
    await server?.stop();
    await db?.close();
});

beforeEach(async () => {
    vi.mocked(requireAdmin).mockResolvedValue({ email: "admin@example.org", sessionId: "test" });
    await client.aboutTemplate.deleteMany();
});

const data = { title: "O mnie", biographyHtml: "<p>Biografia</p>" };
const request = (body: unknown = data) => new Request("http://localhost/api/admin/about", {
    method: "POST", body: JSON.stringify(body),
});
const context = (id: string) => ({ params: Promise.resolve({ id }) });

it("saves the main biography and disallows deleting it even when a custom template is active", async () => {
    const main = context(DEFAULT_SECTION_TEMPLATE_ID);
    expect((await DELETE(request(), main)).status).toBe(409);
    const saved = await PUT(request({ ...defaultAboutContent, imageUrl: "/photo-horizontal.jpg" }), main);
    expect(saved.status).toBe(200);
    expect(await saved.json()).toMatchObject({
        title: defaultAboutContent.title, biographyHtml: defaultAboutContent.biographyHtml, imageUrl: "/photo-horizontal.jpg",
    });
    const custom = await (await POST(request())).json();
    expect((await PATCH(request(), context(custom.id))).status).toBe(200);
    expect((await DELETE(request(), main)).status).toBe(409);
    expect((await PATCH(request(), main)).status).toBe(200);
    expect(await client.aboutTemplate.count({ where: { isActive: true } })).toBe(0);
    expect(await client.aboutTemplate.count({ where: { id: DEFAULT_SECTION_TEMPLATE_ID } })).toBe(1);
});

it("rejects anonymous access to every operation", async () => {
    vi.mocked(requireAdmin).mockResolvedValue(null);
    const ctx = context("test");
    const results = await Promise.all([list(), POST(request()), GET(request(), ctx),
        PUT(request(), ctx), DELETE(request(), ctx), PATCH(request(), ctx)]);
    expect(results.map(r => r.status)).toEqual([401, 401, 401, 401, 401, 401]);
});

it.each([
    { title: " " }, { biographyHtml: "<script>alert(1)</script><br>" },
    { layout: "invalid" }, { imageUrl: "//evil.example/x" }, { imageUrl: "javascript:alert(1)" },
    { isActive: true }, { qualifications: [""] }, { memberships: [{ name: "" }] },
])("rejects invalid input %j on create and update", async invalid => {
    expect((await POST(request({ ...data, ...invalid }))).status).toBe(400);
    expect((await PUT(request({ ...data, ...invalid }), context("missing"))).status).toBe(400);
});

it("creates a sanitized draft, lists, updates and removes it", async () => {
    const response = await POST(request({
        ...data, biographyHtml: '<p onclick="alert(1)"><strong>Tekst</strong><script>bad()</script></p>',
        memberships: [{ name: "APA" }], qualifications: ["Psycholog"],
    }));
    expect(response.status).toBe(201);
    const draft = await response.json();
    expect(draft).toMatchObject({ isActive: false, biographyHtml: "<p><strong>Tekst</strong></p>",
        qualifications: ["Psycholog"], memberships: [{ name: "APA", description: "" }] });
    const ctx = context(draft.id);
    expect(await (await list()).json()).toEqual([draft]);
    expect((await PUT(request({ ...data, layout: "MINIMAL" }), ctx)).status).toBe(200);
    expect(await (await GET(request(), ctx)).json()).toMatchObject({ layout: "MINIMAL" });
    expect((await DELETE(request(), ctx)).status).toBe(200);
    expect((await GET(request(), ctx)).status).toBe(404);
    expect((await DELETE(request(), ctx)).status).toBe(404);
});

it("protects the active version, rolls back failed activation and enforces uniqueness in SQL", async () => {
    const a = await (await POST(request())).json();
    const b = await (await POST(request())).json();
    expect((await PATCH(request(), context(a.id))).status).toBe(200);
    expect((await DELETE(request(), context(a.id))).status).toBe(409);
    expect((await PATCH(request(), context("missing"))).status).toBe(404);
    expect(await client.aboutTemplate.findFirst({ where: { isActive: true } })).toMatchObject({ id: a.id });
    await expect(db.query('UPDATE "AboutTemplate" SET "isActive" = true WHERE id = $1', [b.id]))
        .rejects.toMatchObject({ code: "23505" });
    expect((await PATCH(request(), context(b.id))).status).toBe(200);
    expect(await client.aboutTemplate.findMany({ where: { isActive: true }, select: { id: true } }))
        .toEqual([{ id: b.id }]);
});
