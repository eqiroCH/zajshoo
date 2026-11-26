import { guard } from "@/lib/admin-guard";
import { deleteProductFile, MAX_PDF_BYTES, productFile, saveProductFile } from "@/lib/files";
import { fail, json } from "@/lib/http";
import { PRODUCT_SLUGS, type ProductSlug } from "@/lib/settings";

export async function POST(req: Request) {
  const denied = await guard();
  if (denied) return denied;
  const form = await req.formData().catch(() => null);
  const slug = form?.get("slug") as ProductSlug;
  const file = form?.get("file");
  if (!PRODUCT_SLUGS.includes(slug)) return fail("Unbekanntes Produkt");
  if (!(file instanceof File)) return fail("Keine Datei");
  if (file.size > MAX_PDF_BYTES) return fail("Die Datei ist zu gross (max. 4.5 MB).");
  const data = await file.arrayBuffer();
  const head = new TextDecoder().decode(data.slice(0, 5));
  if (head !== "%PDF-") return fail("Bitte ein PDF hochladen.");
  const info = await saveProductFile(slug, file.name, data);
  return json({ file: info });
}

export async function DELETE(req: Request) {
  const denied = await guard();
  if (denied) return denied;
  const slug = new URL(req.url).searchParams.get("slug") as ProductSlug;
  if (!PRODUCT_SLUGS.includes(slug)) return fail("Unbekanntes Produkt");
  if (await productFile(slug)) await deleteProductFile(slug);
  return json({ ok: true });
}
