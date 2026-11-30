import { guard } from "@/lib/admin-guard";
import { layout, sendEmail } from "@/lib/email";
import { confirmBooking } from "@/lib/fulfil";
import { fail, json, readJson, str } from "@/lib/http";
import { cancelBooking, getBooking, listBookings, saveBooking } from "@/lib/records";
import { site } from "@/lib/site";
import { formatDateLong } from "@/lib/time";

export const dynamic = "force-dynamic";

export async function GET() {
  const denied = await guard();
  if (denied) return denied;
  return json({ bookings: await listBookings() });
}

/** { id, action: "confirm" | "paid" | "unpaid" | "cancel" | "link", meetingLink?, notify? } */
export async function PATCH(req: Request) {
  const denied = await guard();
  if (denied) return denied;
  const body = await readJson(req);
  const booking = typeof body.id === "string" ? await getBooking(body.id) : null;
  if (!booking) return fail("Buchung nicht gefunden", 404);

  switch (body.action) {
    case "confirm":
      if (booking.status === "cancelled") return fail("Stornierte Buchungen können nicht bestätigt werden.");
      await confirmBooking(booking, false);
      break;
    case "paid":
    case "unpaid":
      booking.paid = body.action === "paid";
      await saveBooking(booking);
      break;
    case "cancel":
      await cancelBooking(booking);
      if (body.notify) {
        await sendEmail(
          booking.email,
          "Dein Coaching-Termin wurde abgesagt",
          layout("Termin abgesagt", [
            `Hey ${booking.name}, dein Termin am ${formatDateLong(booking.date)} um ${booking.time} Uhr findet leider nicht statt.`,
            `Bei Fragen oder für einen neuen Termin: ${site.contact.email}`,
          ], { label: "Neuen Termin buchen", href: `${site.coachUrl}/buchen` }),
        );
      }
      break;
    case "link": {
      const link = str(body.meetingLink, 500);
      if (link && !/^https:\/\//.test(link)) return fail("Der Link muss mit https:// beginnen.");
      booking.meetingLink = link || undefined;
      await saveBooking(booking);
      if (link && body.notify) {
        await sendEmail(
          booking.email,
          `Dein Link fürs Coaching am ${formatDateLong(booking.date)}`,
          layout("Dein Video-Call-Link", [
            `Hey ${booking.name}, hier ist der Link für dein Coaching am ${formatDateLong(booking.date)} um ${booking.time} Uhr.`,
            link,
          ], { label: "Zum Video-Call", href: link }),
        );
      }
      break;
    }
    default:
      return fail("Unbekannte Aktion");
  }
  return json({ booking: await getBooking(booking.id) });
}
