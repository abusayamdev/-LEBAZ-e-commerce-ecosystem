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
    'welcome': 'LEBAZ-এ স্বাগতম',
    'homeExample': 'Foundation skeleton — কোনো feature এখনো নেই',
  };

  static const Map<String, String> _en = {
    'appTitle': 'LEBAZ',
    'welcome': 'Welcome to LEBAZ',
    'homeExample': 'Foundation skeleton — no features yet',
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
