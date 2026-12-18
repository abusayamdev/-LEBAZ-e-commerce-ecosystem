const List<String> _bengaliDigits = [
  '০',
  '১',
  '২',
  '৩',
  '৪',
  '৫',
  '৬',
  '৭',
  '৮',
  '৯',
];

/// Poisha -> BDT display string.
///
/// Money stays integer poisha internally (server-computed); this helper only
/// formats for display. Symbol/digit presentation is still OPEN (OD-18 /
/// OQ-05), so the choice is isolated in this one file (parity with
/// `apps/web/src/lib/format.ts`). Default locale `bn` uses Bengali numerals
/// and Western 3-digit grouping.
String formatBdt(int poisha, {String localeCode = 'bn'}) {
  final negative = poisha < 0;
  final abs = poisha.abs();
  final whole = abs ~/ 100;
  final fraction = abs % 100;

  final grouped = _groupThousands(whole.toString());
  final amount = fraction == 0
      ? grouped
      : '$grouped.${fraction.toString().padLeft(2, '0')}';
  final localized = localeCode == 'bn' ? _toBengaliDigits(amount) : amount;
  return '${negative ? '-' : ''}৳$localized';
}

String _groupThousands(String digits) {
  if (digits.length <= 3) return digits;
  final buffer = StringBuffer();
  final firstGroupLength = digits.length % 3 == 0 ? 3 : digits.length % 3;
  buffer.write(digits.substring(0, firstGroupLength));
  for (var i = firstGroupLength; i < digits.length; i += 3) {
    buffer
      ..write(',')
      ..write(digits.substring(i, i + 3));
  }
  return buffer.toString();
}

String _toBengaliDigits(String input) {
  final buffer = StringBuffer();
  for (final rune in input.runes) {
    if (rune >= 0x30 && rune <= 0x39) {
      buffer.write(_bengaliDigits[rune - 0x30]);
    } else {
      buffer.writeCharCode(rune);
    }
  }
  return buffer.toString();
}
