// Widget tests for the LEBAZ shell + mobile home (fake repository — no network).

import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';

import 'package:lebazapp/features/home/domain/home_repository.dart';
import 'package:lebazapp/features/home/domain/models/home_catalogue.dart';
import 'package:lebazapp/features/home/domain/models/home_category.dart';
import 'package:lebazapp/features/home/domain/models/home_product.dart';
import 'package:lebazapp/main.dart';

class _FakeHomeRepository implements HomeRepository {
  _FakeHomeRepository(this.responses);

  final List<Future<HomeCatalogue> Function()> responses;
  int calls = 0;

  @override
  Future<HomeCatalogue> fetchHomeCatalogue() {
    final index = calls < responses.length ? calls : responses.length - 1;
    calls++;
    return responses[index]();
  }
}

HomeCatalogue _sampleCatalogue() => const HomeCatalogue(
  categories: [
    HomeCategory(id: 'c1', slug: 'panjabi', name: 'পাঞ্জাবি'),
    HomeCategory(id: 'c2', slug: 'saree', name: 'শাড়ি'),
  ],
  products: [
    HomeProduct(
      id: 'p1',
      slug: 'premium-cotton-panjabi',
      name: 'প্রিমিয়াম কটন পাঞ্জাবি',
      imageAlt: 'প্রিমিয়াম কটন পাঞ্জাবি',
      pricePoisha: 185000,
      compareAtPoisha: 225000,
      isAvailable: true,
      categoryName: 'পাঞ্জাবি',
    ),
    HomeProduct(
      id: 'p2',
      slug: 'casual-t-shirt',
      name: 'ক্যাজুয়াল টি-শার্ট',
      imageAlt: 'ক্যাজুয়াল টি-শার্ট',
      pricePoisha: 65000,
      isAvailable: false,
      categoryName: 'টি-শার্ট',
    ),
  ],
  productTotal: 2,
);

void _setPhoneViewport(WidgetTester tester) {
  // 320dp width is the supported minimum; tall enough that the lazily-built
  // ListView renders every home section without manual scrolling.
  tester.view.physicalSize = const Size(320, 1400);
  tester.view.devicePixelRatio = 1.0;
  addTearDown(tester.view.resetPhysicalSize);
  addTearDown(tester.view.resetDevicePixelRatio);
}

void main() {
  testWidgets('home renders catalogue and bottom navigation at 320dp', (
    WidgetTester tester,
  ) async {
    _setPhoneViewport(tester);
    await tester.pumpWidget(
      MyApp(
        homeRepository: _FakeHomeRepository([() async => _sampleCatalogue()]),
      ),
    );
    await tester.pumpAndSettle();

    // Brand + hero + sections.
    expect(find.text('LEBAZ'), findsWidgets);
    expect(find.text('LEBAZ-এ স্বাগতম'), findsOneWidget);
    expect(find.text('ক্যাটাগরি'), findsOneWidget);
    expect(find.text('নতুন এসেছে'), findsOneWidget);

    // Bottom navigation destinations.
    final navBar = find.byType(NavigationBar);
    expect(navBar, findsOneWidget);
    for (final label in ['হোম', 'শপ', 'কার্ট', 'ট্র্যাক', 'অ্যাকাউন্ট']) {
      expect(
        find.descendant(of: navBar, matching: find.text(label)),
        findsOneWidget,
      );
    }

    // Category tiles + product card values displayed verbatim.
    expect(find.text('শাড়ি'), findsOneWidget);
    expect(find.text('পাঞ্জাবি'), findsWidgets);
    expect(find.text('প্রিমিয়াম কটন পাঞ্জাবি'), findsOneWidget);
    expect(find.text('৳১,৮৫০'), findsOneWidget);
    expect(find.text('৳২,২৫০'), findsOneWidget);
    expect(find.text('স্টক শেষ'), findsOneWidget);

    // No layout overflow/exceptions at 320dp.
    expect(tester.takeException(), isNull);
  });

  testWidgets('empty catalogue shows designed empty states', (
    WidgetTester tester,
  ) async {
    _setPhoneViewport(tester);
    await tester.pumpWidget(
      MyApp(
        homeRepository: _FakeHomeRepository([
          () async => const HomeCatalogue(categories: [], products: []),
        ]),
      ),
    );
    await tester.pumpAndSettle();

    expect(find.text('এখনো কোনো ক্যাটাগরি যুক্ত হয়নি'), findsOneWidget);
    expect(find.text('পণ্য এখনো যুক্ত হয়নি'), findsOneWidget);
    expect(tester.takeException(), isNull);
  });

  testWidgets('load failure shows retry and recovers', (
    WidgetTester tester,
  ) async {
    _setPhoneViewport(tester);
    final repository = _FakeHomeRepository([
      () async => throw Exception('offline'),
      () async => _sampleCatalogue(),
    ]);
    await tester.pumpWidget(MyApp(homeRepository: repository));
    await tester.pumpAndSettle();

    expect(find.text('ক্যাটালগ লোড করা যায়নি'), findsOneWidget);
    await tester.tap(find.text('আবার চেষ্টা করুন'));
    await tester.pumpAndSettle();

    expect(find.text('নতুন এসেছে'), findsOneWidget);
    expect(find.text('৳১,৮৫০'), findsOneWidget);
  });

  testWidgets('bottom navigation switches tab and product card pushes route', (
    WidgetTester tester,
  ) async {
    _setPhoneViewport(tester);
    await tester.pumpWidget(
      MyApp(
        homeRepository: _FakeHomeRepository([() async => _sampleCatalogue()]),
      ),
    );
    await tester.pumpAndSettle();

    // Switch to the Shop tab -> placeholder page with bottom bar still there.
    final navBar = find.byType(NavigationBar);
    await tester.tap(find.descendant(of: navBar, matching: find.text('শপ')));
    await tester.pumpAndSettle();
    expect(find.text('শপ'), findsWidgets);
    expect(find.byType(NavigationBar), findsOneWidget);

    // Back to Home, then open the first product card.
    await tester.tap(find.descendant(of: navBar, matching: find.text('হোম')));
    await tester.pumpAndSettle();
    final productName = find.text('প্রিমিয়াম কটন পাঞ্জাবি');
    await tester.ensureVisible(productName);
    await tester.pumpAndSettle();
    await tester.tap(productName);
    await tester.pumpAndSettle();
    expect(find.text('পণ্যের বিস্তারিত'), findsWidgets);
  });
}
