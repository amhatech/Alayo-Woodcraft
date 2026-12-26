import { MessageCircle } from "lucide-react";
export function WhatsAppFloat() {
  const whatsapp = "2348141734044";
  return (
    <a href={`https://wa.me/${whatsapp}`} target="_blank" rel="noreferrer" className="whatsapp-float" aria-label="Chat with Alayo Woodcraft on WhatsApp">
      <MessageCircle size={21} fill="currentColor" />
      <span className="hidden sm:inline">WhatsApp</span>
    </a>
  );
}
