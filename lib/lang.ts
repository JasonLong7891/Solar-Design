import "server-only";
import { cookies } from "next/headers";
import { asLang, makeT } from "./i18n";

/** The language this visitor picked. The language button saves it in a cookie. */
export async function getT() {
  return makeT(asLang((await cookies()).get("lang")?.value));
}
