import AdminPanel from "@/components/AdminPanel";

export const metadata = {
  title: "Админ-панель",
  description: "Управление маркетплейсом: пользователи, объявления, заказы, выплаты, споры и журнал действий.",
  robots: { index: false, follow: false },
};

export default function AdminPage() {
  return <AdminPanel />;
}
