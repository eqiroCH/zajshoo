import { guard } from "@/lib/admin-guard";
import { markOrderPaid } from "@/lib/fulfil";
import { fail, json, readJson } from "@/lib/http";
import { getOrder, listOrders, saveOrder } from "@/lib/records";

export const dynamic = "force-dynamic";

export async function GET() {
  const denied = await guard();
  if (denied) return denied;
  return json({ orders: await listOrders() });
}

/** { id, action: "paid" | "cancel" | "reopen" } */
export async function PATCH(req: Request) {
  const denied = await guard();
  if (denied) return denied;
  const body = await readJson(req);
  const order = typeof body.id === "string" ? await getOrder(body.id) : null;
  if (!order) return fail("Bestellung nicht gefunden", 404);
  if (body.action === "paid") await markOrderPaid(order);
  else if (body.action === "cancel" || body.action === "reopen") {
    order.status = body.action === "cancel" ? "cancelled" : "pending";
    await saveOrder(order);
  } else return fail("Unbekannte Aktion");
  return json({ order: await getOrder(order.id) });
}
