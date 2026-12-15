export type FaqCategoryId =
  | "orders-payments"
  | "shipping-delivery"
  | "returns-exchanges"
  | "products-sizing"
  | "account-website";

export type FaqItem = {
  id: string;
  question: string;
  answer: string;
};

export type FaqCategory = {
  id: FaqCategoryId;
  label: string;
  eyebrow: string;
  items: FaqItem[];
};

// Centralized FAQ content.
// Verified store details (Cash on Delivery, EUR VAT included, XS–XXL sizing, guest checkout)
// are reflected below; policy placeholders can be customized directly in this file.
export const FAQ_CATEGORIES: FaqCategory[] = [
  {
    id: "orders-payments",
    label: "ORDERS & PAYMENTS",
    eyebrow: "01 / CHECKOUT",
    items: [
      {
        id: "op-1",
        question: "How can I place an order?",
        answer:
          "Browse Men, Women, or Accessories, add your selected pieces to the cart, and proceed to Checkout. Complete your delivery details, choose your payment method, and submit your order — no account is required.",
      },
      {
        id: "op-2",
        question: "How can I track my order?",
        answer:
          "After placing your order, keep your order number (formatted like LMN-XXXXXX) from the confirmation screen. You can contact our Customer Care team on the Contact page with your order number for a status update (self-service tracking link configurable).",
      },
      {
        id: "op-3",
        question: "What payment methods do you accept?",
        answer:
          "Cash on Delivery (in EUR) is always available at checkout. Additional methods such as PayPal, Google Pay, or Crypto (USDT) appear automatically when enabled in your store configuration. All prices include VAT.",
      },
      {
        id: "op-4",
        question: "Can I modify or cancel my order?",
        answer:
          "Because orders are prepared promptly after confirmation, please reach out via our Contact page with your order number as soon as possible. Modification and cancellation cutoff windows can be configured to match your fulfillment workflow.",
      },
      {
        id: "op-5",
        question: "How will I know if my order is confirmed?",
        answer:
          "Once submitted, you will immediately see an order confirmation page displaying your unique order number, item summary, total in EUR, and payment status.",
      },
    ],
  },
  {
    id: "shipping-delivery",
    label: "SHIPPING & DELIVERY",
    eyebrow: "02 / DISPATCH",
    items: [
      {
        id: "sd-1",
        question: "Where does LUMEN deliver?",
        answer:
          "Delivery regions and supported countries can be configured here once your shipping zones are finalized. Enter your city and postal code at checkout when placing an order.",
      },
      {
        id: "sd-2",
        question: "How long does delivery take?",
        answer:
          "Estimated delivery windows depend on your city and local courier schedule. Standard and express transit timeframes can be configured here to match your courier agreements.",
      },
      {
        id: "sd-3",
        question: "How can I track my package?",
        answer:
          "Courier tracking details can be provided once dispatched (configurable). In the meantime, share your LMN-XXXXXX order number with Customer Care on the Contact page for an update.",
      },
      {
        id: "sd-4",
        question: "What happens if my package is delayed?",
        answer:
          "If your delivery takes longer than expected, contact Customer Care with your order number and we will coordinate with the courier to check on your shipment.",
      },
      {
        id: "sd-5",
        question: "What should I do if my order never arrives?",
        answer:
          "If an order does not arrive within the expected delivery window, reach out to us via the Contact page with your order number and delivery address so our team can investigate promptly.",
      },
    ],
  },
  {
    id: "returns-exchanges",
    label: "RETURNS & EXCHANGES",
    eyebrow: "03 / AFTERCARE",
    items: [
      {
        id: "re-1",
        question: "What is your return policy?",
        answer:
          "Your store return window and item condition requirements (such as unworn items with original tags) can be configured here once your return policy is finalized.",
      },
      {
        id: "re-2",
        question: "Can I exchange an item for another size?",
        answer:
          "Size exchange availability depends on current stock levels. Contact Customer Care with your order number and desired size to check availability (exchange policy configurable).",
      },
      {
        id: "re-3",
        question: "How do I request a return?",
        answer:
          "Send a message through our Contact page, select \"Returns & Exchanges\" as the subject, and include your order number and the item you wish to return.",
      },
      {
        id: "re-4",
        question: "How long does a refund take?",
        answer:
          "Refund processing times depend on your payment method (Cash on Delivery vs. online payment) and can be configured here to match your accounting process.",
      },
      {
        id: "re-5",
        question: "Can I return an item purchased on sale?",
        answer:
          "Eligibility for items purchased in New Deals or promotional markdowns can be configured here according to your store policy.",
      },
    ],
  },
  {
    id: "products-sizing",
    label: "PRODUCTS & SIZING",
    eyebrow: "04 / GARMENTS",
    items: [
      {
        id: "ps-1",
        question: "How can I choose the correct size?",
        answer:
          "LUMEN garments are designed across sizes XS–XXL with relaxed, contemporary proportions. Detailed garment measurement charts can be added per product; if you are between sizes, contact us with the product name for guidance.",
      },
      {
        id: "ps-2",
        question: "Are the product images accurate?",
        answer:
          "We present every piece in clean, evenly lit studio and editorial photography so silhouette, texture, and color are represented as accurately as possible. Minor tonal variation may occur depending on screen calibration.",
      },
      {
        id: "ps-3",
        question: "Will sold-out products be restocked?",
        answer:
          "Items marked \"Sold out\" are temporarily unavailable. Core essentials may be restocked seasonally, while limited drops may not return (restock notifications configurable).",
      },
      {
        id: "ps-4",
        question: "How can I find product information?",
        answer:
          "Click any product card to open its dedicated product page with full description, pricing (VAT included), live stock availability, and imagery.",
      },
      {
        id: "ps-5",
        question: "How should I care for my clothing?",
        answer:
          "Always follow the care label inside each garment. For wool, cashmere, silk, and structured outerwear, we recommend gentle cold washes or specialist dry cleaning to preserve drape and finish.",
      },
    ],
  },
  {
    id: "account-website",
    label: "ACCOUNT & WEBSITE",
    eyebrow: "05 / EXPERIENCE",
    items: [
      {
        id: "aw-1",
        question: "Do I need an account to shop?",
        answer:
          "No. LUMEN supports full guest shopping — you can browse, save Favorites, manage your Cart, and complete Checkout without creating an account.",
      },
      {
        id: "aw-2",
        question: "How can I update my account information?",
        answer:
          "Customer accounts are planned for a future phase. Currently, your cart and favorites are stored locally in your browser, and delivery details are entered at checkout.",
      },
      {
        id: "aw-3",
        question: "How can I reset my password?",
        answer:
          "Because checkout currently operates in guest mode without passwords, no password reset is needed to place an order.",
      },
      {
        id: "aw-4",
        question: "Is my personal information secure?",
        answer:
          "Yes. Orders are processed server-side with strict database Row Level Security so visitors cannot read or modify other orders, and LUMEN never stores payment card data.",
      },
      {
        id: "aw-5",
        question: "How can I contact customer support?",
        answer:
          "Visit our Contact page anytime to send a direct message to Customer Care, or reach out using the support email listed there.",
      },
    ],
  },
];
