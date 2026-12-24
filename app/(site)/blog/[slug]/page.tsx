import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Calculator, ExternalLink, Info } from "lucide-react";
import { CATEGORY_LABEL, POSTS, postBySlug } from "@/content/posts";
import { PostArt, PostCard, fmtDate } from "@/components/post-card";

export function generateStaticParams() { return POSTS.map((p) => ({ slug: p.slug })); }

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const post = postBySlug((await params).slug);
  return post ? { title: post.title, description: post.summary } : {};
}

export default async function PostPage({ params }: { params: Promise<{ slug: string }> }) {
  const post = postBySlug((await params).slug);
  if (!post) notFound();
  const more = POSTS.filter((p) => p.slug !== post.slug && (p.category === post.category || p.category === "net-billing")).slice(0, 3);
  return (
    <article className="mx-auto max-w-3xl px-4 py-8 md:px-6">
      <Link href="/blog" className="inline-flex items-center gap-1.5 text-sm font-semibold text-yellow-700 hover:text-yellow-800"><ArrowLeft className="size-4" />All news & guides</Link>
      <PostArt category={post.category} className="mt-4 h-40 rounded-2xl" />
      <p className="mt-6 text-sm font-semibold text-yellow-700">{CATEGORY_LABEL[post.category]} · <span className="font-normal text-gray-500">{fmtDate(post.date)}</span></p>
      <h1 className="mt-1 text-3xl font-extrabold leading-tight tracking-tight text-gray-900 md:text-4xl">{post.title}</h1>
      <p className="mt-3 text-lg text-gray-600">{post.summary}</p>
      <div className="mt-6 space-y-4 text-[15.5px] leading-relaxed text-gray-800">
        {post.body.map((b, i) => {
          if ("p" in b) return <p key={i}>{b.p}</p>;
          if ("h" in b) return <h2 key={i} className="pt-2 text-xl font-bold text-gray-900">{b.h}</h2>;
          if ("list" in b) return <ul key={i} className="list-disc space-y-2 pl-5 marker:text-yellow-500">{b.list.map((x) => <li key={x}>{x}</li>)}</ul>;
          if ("note" in b) return <p key={i} className="flex gap-2 rounded-xl bg-yellow-50 p-4 text-sm text-yellow-900"><Info className="mt-0.5 size-4 shrink-0" />{b.note}</p>;
          return (
            <div key={i} className="card overflow-x-auto">
              <table className="w-full text-sm"><thead><tr>{b.table.head.map((h) => <th key={h} className="th">{h}</th>)}</tr></thead>
                <tbody>{b.table.rows.map((r, j) => <tr key={j}>{r.map((c, k) => <td key={k} className={`td ${k === 0 ? "font-medium text-gray-900" : ""}`}>{c}</td>)}</tr>)}</tbody></table>
            </div>
          );
        })}
      </div>
      {post.sources.length > 0 && (
        <section className="mt-10 border-t border-gray-100 pt-6">
          <h2 className="text-sm font-bold uppercase tracking-wide text-gray-500">Sources</h2>
          <ul className="mt-3 space-y-2 text-sm">
            {post.sources.map((s) => (
              <li key={s.url}><a href={s.url} target="_blank" rel="noopener noreferrer" className="font-medium text-gray-900 hover:text-yellow-700">{s.title}<ExternalLink className="ml-1 inline size-3 text-gray-400" /></a><span className="text-gray-500"> · {s.publisher}, {s.date}</span></li>
            ))}
          </ul>
        </section>
      )}
      <div className="mt-10 flex flex-wrap items-center justify-between gap-4 rounded-2xl bg-gradient-to-r from-yellow-400 to-orange-500 p-5 text-white">
        <div><b className="text-lg">What would solar cost for your home?</b><p className="text-sm text-white/90">Add your appliances and get a design and a full quote in two minutes.</p></div>
        <Link href="/design" className="btn bg-white text-yellow-800 hover:bg-yellow-50"><Calculator className="size-4" />Design my system</Link>
      </div>
      {more.length > 0 && <div className="mt-12"><h2 className="text-lg font-bold text-gray-900">Read next</h2><div className="mt-4 grid gap-4 sm:grid-cols-3">{more.map((p) => <PostCard key={p.slug} post={p} />)}</div></div>}
    </article>
  );
}
