import Link from "next/link";
import { Icon } from "@/lib/icons";

export const metadata = {
  title: "Требуется подключение базы данных",
  robots: { index: false, follow: false },
};

export default function StorageRequiredPage() {
  return (
    <div className="container-page py-16">
      <div className="card mx-auto max-w-[620px] p-6">
        <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-soft text-brand-600">
          <Icon name="shield" size={26} />
        </div>
        <h1 className="mt-3 text-[22px] font-extrabold">Нужен серверный бэкенд базы данных</h1>
        <p className="mt-2 text-[13px] text-ink-2">
          Витрина, каталог, поиск и SEO-страницы работают. Аккаунты, эскроу, заказы, выплаты и админ-панель
          требуют постоянного хранилища — на serverless-хостинге файловая система только для чтения.
        </p>
        <div className="mt-4 rounded-xl bg-soft p-3 text-[12px] text-ink-2">
          <div className="font-bold text-ink">Что нужно подключить (ключи от владельца проекта):</div>
          <ol className="mt-1.5 list-decimal space-y-1 pl-4">
            <li>Vercel KV / Upstash Redis: UPSTASH_REDIS_REST_URL, UPSTASH_REDIS_REST_TOKEN</li>
            <li>BOOTSTRAP_TOKEN — для создания первого администратора</li>
            <li>ЮKassa: YOOKASSA_SHOP_ID, YOOKASSA_SECRET_KEY, YOOKASSA_WEBHOOK_SECRET</li>
          </ol>
          Код хранилища и интеграций уже готов: достаточно добавить переменные окружения и передеплоить.
        </div>
        <div className="mt-4 flex flex-wrap gap-2">
          <Link href="/" className="btn btn-primary h-10 px-5 text-[13px]">На главную</Link>
          <Link href="/catalog" className="btn btn-outline h-10 px-4 text-[13px]">В каталог</Link>
        </div>
      </div>
    </div>
  );
}
