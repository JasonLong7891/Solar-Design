import type { Metadata } from "next";
import Link from "next/link";
import { CATEGORY_LABEL, POSTS, type PostCategory } from "@/content/posts";
import { PostCard } from "@/components/post-card";

export const metadata: Metadata = { title: "Solar news & guides", description: "Net billing, NEPRA rules, government solar schemes, imports, prices and new inverters in Pakistan." };

export default async function Blog({ searchParams }: { searchParams: Promise<{ c?: string }> }) {
  const { c } = await searchParams;
  const cat = c && c in CATEGORY_LABEL ? (c as PostCategory) : null;
  const posts = cat ? POSTS.filter((p) => p.category === cat) : POSTS;
  const chip = (active: boolean) => `shrink-0 rounded-full px-3 py-1.5 text-sm font-medium transition ${active ? "bg-yellow-500 text-white shadow-sm" : "bg-gray-100 text-gray-700 hover:bg-yellow-50 hover:text-yellow-700"}`;
  return (
    <div className="mx-auto max-w-7xl px-4 py-10 md:px-6">
      <h1 className="text-3xl font-extrabold tracking-tight text-gray-900 md:text-4xl">Solar <span className="text-gradient">news & guides</span></h1>
      <p className="mt-2 max-w-2xl text-gray-600">What's changing for solar in Pakistan: net billing, NEPRA and budget decisions, government schemes, imports, prices and the latest inverters. Each article links to its sources.</p>
      <div className="mt-6 flex gap-2 overflow-x-auto pb-1 [scrollbar-width:none]">
        <Link href="/blog" className={chip(!cat)}>All</Link>
        {(Object.keys(CATEGORY_LABEL) as PostCategory[]).filter((k) => POSTS.some((p) => p.category === k)).map((k) => <Link key={k} href={`/blog?c=${k}`} className={chip(cat === k)}>{CATEGORY_LABEL[k]}</Link>)}
      </div>
      <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">{posts.map((p) => <PostCard key={p.slug} post={p} />)}</div>
    </div>
  );
}
