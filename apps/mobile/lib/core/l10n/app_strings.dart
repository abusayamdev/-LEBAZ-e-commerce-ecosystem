/// Minimal string seam for BN-primary / EN-secondary (owner-preferred P-5,
/// still PROPOSED until OD-18 is approved). Feature screens must read from
/// here (or generated l10n later) — never hard-code copy in widgets.
/// Fallback rule (proposed): missing EN falls back to BN.
class AppStrings {
  const AppStrings._(this._values);

  final Map<String, String> _values;

  String operator [](String key) => _values[key] ?? _bn[key] ?? key;

  static const Map<String, String> _bn = {
    'appTitle': 'LEBAZ',
    'brandHome': 'LEBAZ — হোমপেজে যান',
    'skipToContent': 'মূল কন্টেন্টে যান',
    'home': 'হোম',
    'shop': 'শপ',
    'categories': 'ক্যাটাগরি',
    'allProducts': 'সব পণ্য দেখুন',
    'trackOrder': 'অর্ডার ট্র্যাক',
    'trackShort': 'ট্র্যাক',
    'search': 'সার্চ',
    'searchLabel': 'পণ্য খুঁজুন',
    'searchPlaceholder': 'পণ্য, ব্র্যান্ড বা ক্যাটাগরি খুঁজুন',
    'searchSubmit': 'খুঁজুন',
    'wishlist': 'উইশলিস্ট',
    'account': 'অ্যাকাউন্ট',
    'cart': 'কার্ট',
    'noCategories': 'এখনো কোনো ক্যাটাগরি যুক্ত হয়নি',
    'categoriesEmptyBody': 'ক্যাটাগরি যুক্ত হলে এখানে দেখা যাবে।',
    'heroTitle': 'LEBAZ-এ স্বাগতম',
    'viewAll': 'সব দেখুন',
    'newArrivals': 'নতুন এসেছে',
    'productsEmptyTitle': 'পণ্য এখনো যুক্ত হয়নি',
    'productsEmptyBody': 'নতুন পণ্য যুক্ত হলে এখানেই দেখা যাবে।',
    'loadErrorTitle': 'ক্যাটালগ লোড করা যায়নি',
    'loadErrorBody': 'একটু পরে আবার চেষ্টা করুন।',
    'retry': 'আবার চেষ্টা করুন',
    'outOfStock': 'স্টক শেষ',
    'productDetails': 'পণ্যের বিস্তারিত',
    'underConstructionBody': 'ক্যাটালগ ও শপিং অভিজ্ঞতা ধাপে ধাপে যুক্ত হচ্ছে।',
    'backHome': 'হোমপেজে ফিরে যান',
    'exploreShop': 'শপ দেখুন',
  };

  static const Map<String, String> _en = {
    'appTitle': 'LEBAZ',
    'brandHome': 'LEBAZ — go to homepage',
    'skipToContent': 'Skip to main content',
    'home': 'Home',
    'shop': 'Shop',
    'categories': 'Categories',
    'allProducts': 'Browse all products',
    'trackOrder': 'Track order',
    'trackShort': 'Track',
    'search': 'Search',
    'searchLabel': 'Search products',
    'searchPlaceholder': 'Search products, brands or categories',
    'searchSubmit': 'Search',
    'wishlist': 'Wishlist',
    'account': 'Account',
    'cart': 'Cart',
    'noCategories': 'No categories published yet',
    'categoriesEmptyBody': 'Categories will appear here once published.',
    'heroTitle': 'Welcome to LEBAZ',
    'viewAll': 'View all',
    'newArrivals': 'New arrivals',
    'productsEmptyTitle': 'No products yet',
    'productsEmptyBody': 'New products will appear here once published.',
    'loadErrorTitle': 'Could not load the catalogue',
    'loadErrorBody': 'Please try again in a moment.',
    'retry': 'Try again',
    'outOfStock': 'Out of stock',
    'productDetails': 'Product details',
    'underConstructionBody':
        'Catalogue and shopping experience are being added step by step.',
    'backHome': 'Back to homepage',
    'exploreShop': 'Explore shop',
  };

  /// Resolve strings for [localeCode] (`bn` default, `en` secondary).
  static AppStrings of(String localeCode) {
    final values = Map<String, String>.from(_bn);
    if (localeCode == 'en') {
      values.addAll(_en);
    }
    return AppStrings._(values);
  }
}
