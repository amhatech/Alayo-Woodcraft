import { Images } from "lucide-react";

export function EmptyState({ title, message }: { title: string; message: string }) {
  return (
    <div className="rounded-sm border border-[#173F32]/10 bg-white px-6 py-16 text-center">
      <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[#173F32]/6 text-[#173F32]"><Images size={24} /></div>
      <h2 className="mt-5 font-serif text-2xl font-bold text-[#173F32]">{title}</h2>
      <p className="mx-auto mt-3 max-w-lg text-sm leading-7 text-[#242824]/65">{message}</p>
    </div>
  );
}
