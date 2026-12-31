import { FaWhatsapp } from 'react-icons/fa';
import { getCompanyInfo } from '@/lib/config/site';

export function WhatsAppFloatingButton() {
  const company = getCompanyInfo();

  const waHref = `https://wa.me/${company.contacts.whatsappNumber}?text=${encodeURIComponent(
    'Hello Universal Camper, I would like help choosing and booking an upcoming Himalayan trek.'
  )}`;

  return (
    <a
      href={waHref}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Chat with Universal Camper on WhatsApp"
      title="Chat on WhatsApp"
      className="fixed bottom-5 right-5 z-40 flex h-13 w-13 items-center justify-center rounded-full bg-[#25D366] text-white shadow-lg transition-transform duration-200 hover:scale-105 hover:bg-[#20BA5A] focus:outline-none focus:ring-4 focus:ring-[#25D366]/40"
    >
      <FaWhatsapp className="h-7 w-7" />
    </a>
  );
}
