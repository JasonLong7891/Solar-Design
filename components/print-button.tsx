"use client";
import { Printer } from "lucide-react";
export function PrintButton() {
  return <button type="button" onClick={() => window.print()} className="btn-ghost px-3 py-2"><Printer className="size-4" />Print or save as PDF</button>;
}
