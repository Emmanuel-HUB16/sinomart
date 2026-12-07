// Storefront settings. Keep all integrations in this file for easy setup.
window.SINOMART_CONFIG = {
  currency: "USD",
  locale: "en-US",
  freeShippingThreshold: 75,
  flatShippingRate: 6.95,
  whatsappPhone: "", // International format, digits only; leave blank to let customers choose a WhatsApp recipient.
  contactEmail: "hello@sinomart.example",
  contactFormEndpoint: "", // Formspree/Web3Forms endpoint, e.g. https://formspree.io/f/your-form-id
  newsletterFormEndpoint: "",
  coupons: {
    WELCOME10: { type: "percent", value: 10 },
    FREESHIP: { type: "shipping", value: 0 }
  }
};
