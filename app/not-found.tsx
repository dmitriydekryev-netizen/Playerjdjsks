import Link from "next/link";
import { Icon } from "@/lib/icons";

export default function NotFound() {
  return (
    <div className="container-page py-20 text-center">
      <div className="text-[72px] font-black leading-none text-brand-100">404</div>
      <h1 className="font-extrabold text-[24px] mt-2">Страница не найдена</h1>
      <p className="text-[14px] text-ink-2 mt-1">Возможно, товар уже продан или ссылка устарела.</p>
      <div className="flex gap-2 justify-center mt-5">
        <Link href="/" className="btn btn-primary h-11 px-5 text-[14px]">На главную</Link>
        <Link href="/catalog" className="btn btn-ghost h-11 px-5 text-[14px]"><Icon name="grid" size={16} /> В каталог</Link>
      </div>
    </div>
  );
}
