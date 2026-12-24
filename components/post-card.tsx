import Link from "next/link";
import { BatteryCharging, Building2, Cpu, FileText, Landmark, Lightbulb, Ship, Waves, Wallet } from "lucide-react";
import { CATEGORY_LABEL, type Post, type PostCategory } from "@/content/posts";

export const CATEGORY_ICON: Record<PostCategory, typeof FileText> = {
  "net-billing": FileText, policy: Landmark, imports: Ship, government: Building2, projects: Waves, inverters: Cpu, prices: Wallet, guides: Lightbulb,
};
const TINT: Record<PostCategory, string> = {
  "net-billing": "from-yellow-400 to-amber-500", policy: "from-amber-400 to-orange-500", imports: "from-sky-400 to-blue-500", government: "from-emerald-400 to-green-600",
  projects: "from-cyan-400 to-teal-500", inverters: "from-violet-400 to-purple-600", prices: "from-orange-400 to-red-500", guides: "from-yellow-300 to-yellow-500",
};

export const fmtDate = (iso: string) => new Date(`${iso}T00:00:00`).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });

export function PostArt({ category, className = "" }: { category: PostCategory; className?: string }) {
  const Icon = category === "inverters" ? BatteryCharging : CATEGORY_ICON[category];
  return (
    <div className={`relative grid place-items-center overflow-hidden bg-gradient-to-br ${TINT[category]} ${className}`}>
      <div className="absolute -right-6 -top-6 size-24 rounded-full bg-white/15" /><div className="absolute -bottom-8 -left-4 size-28 rounded-full bg-white/10" />
      <Icon className="relative size-10 text-white drop-shadow" strokeWidth={1.8} />
    </div>
  );
}

export function PostCard({ post }: { post: Post }) {
  return (
    <Link href={`/blog/${post.slug}`} className="card lift group flex flex-col overflow-hidden">
      <PostArt category={post.category} className="h-28" />
      <div className="flex flex-1 flex-col p-4">
        <p className="text-xs font-semibold text-yellow-700">{CATEGORY_LABEL[post.category]} · <span className="font-normal text-gray-500">{fmtDate(post.date)}</span></p>
        <h3 className="mt-1 font-bold leading-snug text-gray-900 group-hover:text-yellow-700">{post.title}</h3>
        <p className="mt-1.5 line-clamp-3 text-sm text-gray-600">{post.summary}</p>
      </div>
    </Link>
  );
}
