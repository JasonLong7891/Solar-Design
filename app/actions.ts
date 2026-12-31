"use server";
import { cookies } from "next/headers";
import { revalidatePath } from "next/cache";
import { asLang } from "@/lib/i18n";

/** The language button. */
export async function setLang(form: FormData) {
  (await cookies()).set("lang", asLang(form.get("lang")), { path: "/", maxAge: 365 * 86400, sameSite: "lax" });
  revalidatePath("/", "layout");
}
