import { LangProvider } from "@/components/lang-provider";
/** The office is in English, whatever language the visitor picked for the site. */
export default function OfficeRoot({ children }: { children: React.ReactNode }) { return <LangProvider lang="en"><div dir="ltr" lang="en" className="office">{children}</div></LangProvider>; }
