import 'package:flutter_test/flutter_test.dart';

import 'package:lebazapp/core/format/currency.dart';

void main() {
  group('formatBdt', () {
    test('formats whole taka with Bengali numerals + grouping', () {
      expect(formatBdt(185000), '৳১,৮৫০');
      expect(formatBdt(450000), '৳৪,৫০০');
      expect(formatBdt(65000), '৳৬৫০');
      expect(formatBdt(0), '৳০');
      expect(formatBdt(123456789), '৳১,২৩৪,৫৬৭.৮৯');
    });

    test('keeps poisha fraction when present', () {
      expect(formatBdt(185075), '৳১,৮৫০.৭৫');
      expect(formatBdt(5), '৳০.০৫');
    });

    test('supports EN locale digits', () {
      expect(formatBdt(185000, localeCode: 'en'), '৳1,850');
      expect(formatBdt(185075, localeCode: 'en'), '৳1,850.75');
    });
  });
}
