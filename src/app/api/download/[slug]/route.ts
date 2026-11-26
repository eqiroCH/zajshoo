import { getCurrentUser } from "@/lib/auth";
import { productFile } from "@/lib/files";
import { hasPaid } from "@/lib/records";
import { PRODUCT_SLUGS, type ProductSlug } from "@/lib/settings";

export const dynamic = "force-dynamic";

export async function GET(_req: Request, ctx: RouteContext<"/api/download/[slug]">) {
  const { slug } = await ctx.params;
  if (!PRODUCT_SLUGS.includes(slug as ProductSlug)) return new Response("Nicht gefunden", { status: 404 });
  const user = await getCurrentUser();
  if (!user) return new Response("Bitte anmelden", { status: 401 });
  if (!(await hasPaid(user.email, slug as ProductSlug))) return new Response("Kein Zugriff", { status: 403 });
  const file = await productFile(slug as ProductSlug, true);
  if (!file?.data) return new Response("Datei noch nicht verfügbar", { status: 404 });
  return new Response(file.data, {
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `attachment; filename="${file.filename.replace(/[^\x20-\x7e]/g, "_").replace(/"/g, "")}"; filename*=UTF-8''${encodeURIComponent(file.filename)}`,
      "Cache-Control": "private, no-store",
    },
  });
}
