// Smoke test for the app shell (router + example Cubit).
// The stock counter test was replaced when main.dart became the
// GoRouter shell (PROMPT-011) — counter logic now lives in ExampleCubit.

import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';

import 'package:lebazapp/main.dart';

void main() {
  testWidgets('shell shows welcome and cubit increments', (
    WidgetTester tester,
  ) async {
    await tester.pumpWidget(const MyApp());
    await tester.pump();

    // BN-primary welcome text from AppStrings seam.
    expect(find.textContaining('LEBAZ'), findsWidgets);
    expect(find.text('0'), findsOneWidget);

    await tester.tap(find.byIcon(Icons.add));
    await tester.pump();

    expect(find.text('0'), findsNothing);
    expect(find.text('1'), findsOneWidget);
  });
}
