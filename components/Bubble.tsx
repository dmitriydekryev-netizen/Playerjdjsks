import type { ChatMessage } from "@/lib/store";

export function Bubble({ m }: { m: ChatMessage }) {
  if (m.role === "system") {
    return (
      <div className="text-center">
        <div className="inline-block text-[10.5px] text-ink-3 bg-soft rounded-full px-2.5 py-1">{m.text}</div>
      </div>
    );
  }
  const mine = m.role === "me";
  return (
    <div className={`flex ${mine ? "justify-end" : "justify-start"}`}>
      <div className={`max-w-[85%] rounded-2xl px-3 py-2 text-[12.5px] leading-snug ${mine ? "bg-brand-500 text-white rounded-br-md" : "bg-soft text-ink rounded-bl-md"}`}>
        {m.text}
        <div className={`text-[9.5px] mt-1 ${mine ? "text-white/60" : "text-ink-3"}`}>
          {new Date(m.at).toLocaleTimeString("ru-RU", { hour: "2-digit", minute: "2-digit" })}
        </div>
      </div>
    </div>
  );
}
