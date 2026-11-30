import type { Metadata } from "next";
import { ResetForm } from "@/components/auth/ResetForm";

export const metadata: Metadata = { title: "Neues Passwort", robots: { index: false } };

export default async function ResetPage(props: PageProps<"/konto/passwort">) {
  const { token } = await props.searchParams;
  return (
    <div className="mx-auto max-w-md px-4 py-16 sm:py-24">
      <h1 className="heading mb-8 text-6xl">Neues Passwort</h1>
      {typeof token === "string" && token ? (
        <ResetForm token={token} />
      ) : (
        <p className="text-fg-muted">Der Link ist unvollständig. Fordere unter «Kundenbereich» einen neuen an.</p>
      )}
    </div>
  );
}
