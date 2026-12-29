import { MessageCircle } from "lucide-react";

interface WhatsAppFloatProps {
  message?: string;
  productName?: string;
}

export function WhatsAppFloat({ message, productName }: WhatsAppFloatProps) {
  const defaultMessage = productName
    ? `Hello! I'm interested in "${productName}". Please share more photos, dimensions and pricing details.`
    : "Hello! I'd like to know more about your cane furniture products.";

  const encodedMessage = encodeURIComponent(message || defaultMessage);
  const whatsappUrl = `https://wa.me/919751141124?text=${encodedMessage}`;

  return (
    <a
      href={whatsappUrl}
      target="_blank"
      rel="noopener noreferrer"
      className="whatsapp-float"
      aria-label="Contact us on WhatsApp"
      title="Chat with us on WhatsApp"
    >
      <MessageCircle size={22} />
    </a>
  );
}
