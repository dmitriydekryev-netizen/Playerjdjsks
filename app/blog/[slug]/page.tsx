import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { POSTS, POST_BY_SLUG } from "@/lib/blog";
import { Icon } from "@/lib/icons";

export function generateStaticParams() {
  return POSTS.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const post = POST_BY_SLUG[slug];
  return post ? { title: post.title, description: post.desc } : { title: "Статья не найдена" };
}

export default async function BlogPostPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const post = POST_BY_SLUG[slug];
  if (!post) notFound();
  const others = POSTS.filter((p) => p.slug !== slug).slice(0, 3);

  return (
    <div className="container-page pt-6 max-w-[820px]">
      <div className="flex items-center gap-2 text-[12px] text-ink-3">
        <Link href="/blog" className="hover:text-brand-600">Блог</Link>
        <Icon name="chevron-right" size={12} />
        <span className="text-ink-2">{post.tag}</span>
      </div>
      <h1 className="font-extrabold text-[28px] sm:text-[34px] tracking-[-.02em] mt-1.5 leading-tight">{post.title}</h1>
      <div className="mt-2 flex items-center gap-2 text-[12px] text-ink-3">
        <span className="font-bold bg-brand-50 text-brand-600 px-2 py-0.5 rounded-md">{post.tag}</span>
        <span>{new Date(post.date).toLocaleDateString("ru-RU", { day: "numeric", month: "long", year: "numeric" })}</span>
        <span>·</span>
        <span>{post.read} чтения</span>
      </div>
      <div className="h-[180px] rounded-[20px] mt-4 flex items-end p-5 text-white font-black text-[22px]" style={{ background: `linear-gradient(135deg, ${post.color}, #0b1a4a)` }}>
        Playerok
      </div>
      <article className="mt-5 space-y-3.5 text-[14.5px] leading-relaxed text-ink-2">
        {post.body.map((p, i) => (
          <p key={i}>{p}</p>
        ))}
      </article>

      <div className="card p-5 mt-6">
        <div className="font-bold text-[15px]">Читайте также</div>
        <div className="mt-2 divide-y divide-line">
          {others.map((p) => (
            <Link key={p.slug} href={`/blog/${p.slug}`} className="flex items-center gap-3 py-2.5 group">
              <span className="w-9 h-9 rounded-lg shrink-0" style={{ background: `linear-gradient(135deg, ${p.color}, #0b1a4a)` }} />
              <span className="flex-1 text-[13px] font-semibold group-hover:text-brand-600 leading-snug">{p.title}</span>
              <Icon name="chevron-right" size={14} className="text-ink-3" />
            </Link>
          ))}
        </div>
      </div>

      <div className="rounded-2xl bg-brand-50 p-4 mt-4 flex flex-wrap items-center justify-between gap-2">
        <div className="text-[13px] font-semibold text-brand-800">Готовы купить или продать? Каждая сделка защищена гарантом.</div>
        <div className="flex gap-2">
          <Link href="/catalog" className="btn btn-primary h-9 px-4 text-[12.5px]">В каталог</Link>
          <Link href="/seller" className="btn btn-outline h-9 px-4 text-[12.5px]">Стать продавцом</Link>
        </div>
      </div>
    </div>
  );
}
