import Link from "next/link";
import { CheckCircle2 } from "lucide-react";

export default async function Thanks({ searchParams }: { searchParams: Promise<{ ref?: string }> }) {
  const { ref } = await searchParams;
  return (
    <div className="mx-auto max-w-xl px-4 py-16 text-center">
      <span className="icon-chip mx-auto size-14 bg-green-50 text-green-600"><CheckCircle2 className="size-7" /></span>
      <h1 className="mt-4 text-3xl font-extrabold tracking-tight text-gray-900">Request received</h1>
      {ref && <p className="mt-2 text-sm text-gray-500">Reference <b className="text-gray-900">SOL-{ref.replace(/\D/g, "").padStart(5, "0")}</b></p>}
      <p className="mt-4 text-gray-600">Our solar desk will call you within one working day to fix a time for the survey.</p>
      <div className="mt-8 flex justify-center gap-3"><Link href="/blog" className="btn-ghost">Read our guides</Link><Link href="/" className="btn-primary">Back to home</Link></div>
    </div>
  );
}
