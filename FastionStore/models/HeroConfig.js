import mongoose from 'mongoose';

const heroSlideSchema = new mongoose.Schema({
  id: { type: String, default: () => `slide-${Date.now()}` },
  number: { type: String, default: "01" },
  badge: { type: String, default: "DROP 04 - 2026" },
  tag: { type: String, default: "OVERSIZED FIT" },
  title: { type: String, default: "Heavyweight Boxy Streetwear." },
  specHeadline: { type: String, default: "Clear Silhouettes" },
  specDetail: { type: String, default: "280 GSM combed organic cotton with relaxed drop-shoulder cut and anti-fade reactive dye." },
  primaryCta: { type: String, default: "Explore Drop 04" },
  primaryLink: { type: String, default: "/new-arrivals" },
  accentBadge: { type: String, default: "100% Supima Cotton" },
  stats: { type: String, default: "280 GSM • Heavy Combed" },
  image: { type: String, default: "https://res.cloudinary.com/jjnebbsj/image/upload/v1793088794/clothing_store_products/gxr03vhxqekrirt16l3w.png" },
}, { _id: false });

const heroSpotlightSchema = new mongoose.Schema({
  productId: { type: String, default: "" },
  targetCategory: { type: String, default: "hoodie" },
  badgeText: { type: String, default: "HEAVYWEIGHT 380 GSM" },
  title: { type: String, default: "TAGAS HOODIE FOR MEN SWEATSHIRT" },
  subtitle: { type: String, default: "Drop shoulder & double-needle ribbed hem." },
  tagPill: { type: String, default: "SIGNATURE FIT" },
  customPrice: { type: String, default: "549" },
  customImage: { type: String, default: "" },
  cardTheme: { type: String, default: "dark" },
}, { _id: false });

const tacticalDropSchema = new mongoose.Schema({
  tag: { type: String, default: "TRENDING CARGO" },
  badgeText: { type: String, default: "HEAVYWEIGHT 280 GSM" },
  title: { type: String, default: "SAMFOR PARACHUTE CARGO" },
  subtitle: { type: String, default: "Raw Ecru • Relaxed Fit" },
  brand: { type: String, default: "GENZ ARCHIVE" },
  image: { type: String, default: "https://res.cloudinary.com/jjnebbsj/image/upload/v1792942402/clothing_store_products/ap3eg8gt2lkjtkppwc4t.png" },
  link: { type: String, default: "/collections/cargos" },
  price: { type: String, default: "479" },
  originalPrice: { type: String, default: "799" },
}, { _id: false });

const lookbookCardSchema = new mongoose.Schema({
  id: { type: String, default: () => `card-${Date.now()}` },
  badgeLeft: { type: String, default: "" },
  badgeRight: { type: String, default: "" },
  title: { type: String, default: "" },
  subtitle: { type: String, default: "" },
  buttonText: { type: String, default: "SHOP THIS LOOK" },
  image: { type: String, default: "" },
  link: { type: String, default: "/new-arrivals" },
}, { _id: false });

const archivedCatalogSchema = new mongoose.Schema({
  campaignTag: { type: String, default: "02 - CURATED CAMPAIGN LOOKBOOK" },
  sectionTitle: { type: String, default: "THIS SEASON'S" },
  sectionSubtitle: { type: String, default: "winter drops" },
  seeAllText: { type: String, default: "VIEW COMPLETE ARCHIVE (09)" },
  seeAllLink: { type: String, default: "/new-arrivals" },
  cards: [lookbookCardSchema],
}, { _id: false });

const offDaysHeroSchema = new mongoose.Schema({
  leadText: { type: String, default: "Made for" },
  headline: { type: String, default: "Off days" },
  description: {
    type: String,
    default: "No seasons. New pieces every Friday, in small runs, until they're gone.",
  },
  primaryCta: { type: String, default: "Explore the drop" },
  primaryLink: { type: String, default: "#catalog" },
  secondaryCta: { type: String, default: "New in" },
  secondaryLink: { type: String, default: "/new-arrivals" },
  showDiscountSticker: { type: Boolean, default: true },
  showNewArrivalsSticker: { type: Boolean, default: true },
  showReviews: { type: Boolean, default: false },
  fanProductIds: [{ type: String }],
  tickerItems: [{ type: String }],
}, { _id: false });

const nextDropSchema = new mongoose.Schema({
  enabled: { type: Boolean, default: true },
  eyebrow: { type: String, default: "Next drop" },
  heading: { type: String, default: "Friday, 6pm" },
  targetMode: { type: String, default: "weekly" },
  dropDay: { type: Number, default: 5 },
  dropTime: { type: String, default: "18:00" },
  customTargetIso: { type: String, default: "" },
  description: {
    type: String,
    default: "New pieces, made once. Make an account so your bag and wishlist are ready when they go live.",
  },
  primaryCta: { type: String, default: "Create account" },
  primaryLink: { type: String, default: "/register" },
  secondaryCta: { type: String, default: "Shop new arrivals" },
  secondaryLink: { type: String, default: "/new-arrivals" },
}, { _id: false });

const letterTileSchema = new mongoose.Schema({
  char: { type: String, default: "G" },
  bg: { type: String, default: "#ee8a74" },
  image: { type: String, default: "https://res.cloudinary.com/jjnebbsj/image/upload/v1796373281/clothing_store_products/cymvogtuimjs4qpc8rym.png" },
}, { _id: false });

const letterHeroSchema = new mongoose.Schema({
  enabled: { type: Boolean, default: true },
  description: {
    type: String,
    default: "Heavyweight basics, loud graphics and small-batch drops. Built for the off days.",
  },
  buttonText: { type: String, default: "Scroll through the letters" },
  letters: [letterTileSchema],
}, { _id: false });

const heroConfigSchema = new mongoose.Schema({
  configKey: { type: String, default: "master_hero_config", unique: true, index: true },
  slides: [heroSlideSchema],
  spotlight: heroSpotlightSchema,
  tactical: tacticalDropSchema,
  archivedCatalog: archivedCatalogSchema,
  offDaysHero: offDaysHeroSchema,
  nextDrop: nextDropSchema,
  letterHero: letterHeroSchema,
}, { timestamps: true });

const HeroConfig = mongoose.model('HeroConfig', heroConfigSchema);
export default HeroConfig;
