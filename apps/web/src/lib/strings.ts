/**
 * Externalised UI strings (locale seam).
 *
 * Decision status: OQ-05 / OD-18 (language fork + default locale) is OPEN.
 * Copy lives here — never inline in components — so switching to EN-only,
 * BN-only, or bilingual routing is additive. `DEFAULT_LOCALE = 'bn'` follows
 * the owner-preferred proposal P-5 (PROPOSED, not approved) and is a single
 * constant to flip once OD-18 is recorded in docs/11-project-management/DECISIONS.md.
 */
export type Locale = 'bn' | 'en';

export const DEFAULT_LOCALE: Locale = 'bn';

export const dictionaries = {
  bn: {
    siteName: 'LEBAZ',
    siteDescription: 'LEBAZ অনলাইন স্টোর',
    skipToContent: 'মূল কন্টেন্টে যান',
    brandHome: 'LEBAZ — হোমপেজে যান',
    primaryNav: 'প্রধান নেভিগেশন',
    mobileNav: 'মোবাইল নেভিগেশন',
    home: 'হোম',
    shop: 'শপ',
    categories: 'ক্যাটাগরি',
    allProducts: 'সব পণ্য দেখুন',
    trackOrder: 'অর্ডার ট্র্যাক',
    trackShort: 'ট্র্যাক',
    search: 'সার্চ',
    searchLabel: 'পণ্য খুঁজুন',
    searchPlaceholder: 'পণ্য, ব্র্যান্ড বা ক্যাটাগরি খুঁজুন',
    searchSubmit: 'খুঁজুন',
    wishlist: 'উইশলিস্ট',
    account: 'অ্যাকাউন্ট',
    cart: 'কার্ট',
    noCategories: 'এখনো কোনো ক্যাটাগরি যুক্ত হয়নি',
    categoriesEmptyBody: 'ক্যাটাগরি যুক্ত হলে এখানে দেখা যাবে।',
    heroTitle: 'LEBAZ-এ স্বাগতম',
    viewAll: 'সব দেখুন',
    newArrivals: 'নতুন এসেছে',
    productsEmptyTitle: 'পণ্য এখনো যুক্ত হয়নি',
    productsEmptyBody: 'নতুন পণ্য যুক্ত হলে এখানেই দেখা যাবে।',
    loadErrorTitle: 'ক্যাটালগ লোড করা যায়নি',
    loadErrorBody: 'একটু পরে আবার চেষ্টা করুন।',
    outOfStock: 'স্টক শেষ',
    productDetails: 'পণ্যের বিস্তারিত',
    underConstructionBody: 'ক্যাটালগ ও শপিং অভিজ্ঞতা ধাপে ধাপে যুক্ত হচ্ছে।',
    backHome: 'হোমপেজে ফিরে যান',
    exploreShop: 'শপ দেখুন',
  },
  en: {
    siteName: 'LEBAZ',
    siteDescription: 'LEBAZ online store',
    skipToContent: 'Skip to main content',
    brandHome: 'LEBAZ — go to homepage',
    primaryNav: 'Primary navigation',
    mobileNav: 'Mobile navigation',
    home: 'Home',
    shop: 'Shop',
    categories: 'Categories',
    allProducts: 'Browse all products',
    trackOrder: 'Track order',
    trackShort: 'Track',
    search: 'Search',
    searchLabel: 'Search products',
    searchPlaceholder: 'Search products, brands or categories',
    searchSubmit: 'Search',
    wishlist: 'Wishlist',
    account: 'Account',
    cart: 'Cart',
    noCategories: 'No categories published yet',
    categoriesEmptyBody: 'Categories will appear here once published.',
    heroTitle: 'Welcome to LEBAZ',
    viewAll: 'View all',
    newArrivals: 'New arrivals',
    productsEmptyTitle: 'No products yet',
    productsEmptyBody: 'New products will appear here once published.',
    loadErrorTitle: 'Could not load the catalogue',
    loadErrorBody: 'Please try again in a moment.',
    outOfStock: 'Out of stock',
    productDetails: 'Product details',
    underConstructionBody: 'Catalogue and shopping experience are being added step by step.',
    backHome: 'Back to homepage',
    exploreShop: 'Explore shop',
  },
} as const;

export type Dictionary = (typeof dictionaries)[Locale];

export function getDictionary(locale: Locale = DEFAULT_LOCALE): Dictionary {
  return dictionaries[locale];
}
