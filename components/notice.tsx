/** The result of the last office action, passed back in the address. */
export function Notice({ ok, err }: { ok?: string; err?: string }) {
  return ok ? <p role="status" className="mb-5 rounded-lg bg-green-50 p-3 text-sm font-semibold text-green-800">{ok}</p> : err ? <p role="alert" className="mb-5 rounded-lg bg-red-50 p-3 text-sm font-semibold text-red-700">{err}</p> : null;
}
