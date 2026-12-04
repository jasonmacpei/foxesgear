export const homepageFields = [
  { name: "shopLabel", label: "Shop name above the logo", maxLength: 100, required: true },
  { name: "headline", label: "Headline", maxLength: 150, required: true },
  { name: "description", label: "Intro text", maxLength: 500, required: false },
  { name: "orderNotice", label: "Order or pickup notice", maxLength: 500, required: false },
  { name: "closedHeadline", label: "Closed-store headline", maxLength: 150, required: true },
] as const;

export type HomepageCopy = Record<(typeof homepageFields)[number]["name"], string>;

export const defaultHomepageCopy: HomepageCopy = {
  shopLabel: "Stratford Foxes Official Shop",
  headline: "Premium team apparel for players and families",
  description: "Order your gear with secure Stripe checkout.",
  orderNotice:
    "The order window closes Sunday, November 9th — pick up from your coach at practice.",
  closedHeadline: "We’re currently closed",
};

export const defaultHomepageLogo = "/foxes-logo.png";
export const homepageLogoMaxBytes = 3 * 1024 * 1024;
