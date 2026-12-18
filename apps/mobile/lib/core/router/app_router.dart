import 'package:flutter/material.dart';
import 'package:flutter_bloc/flutter_bloc.dart';
import 'package:go_router/go_router.dart';

import '../../features/example/presentation/example_cubit.dart';
import '../../features/example/presentation/example_page.dart';

/// App routing (GoRouter). Auth redirects land with the auth feature
/// (PROMPT-044, OD-07 subset) — deep links for product/order in PROMPT-049.
final appRouter = GoRouter(
  routes: [
    GoRoute(
      path: '/',
      builder: (context, state) => BlocProvider(
        create: (_) => ExampleCubit(),
        child: const ExamplePage(),
      ),
    ),
  ],
);

/// Root widget kept under the stock name so existing imports/tests stay valid.
class MyApp extends StatelessWidget {
  const MyApp({super.key});

  @override
  Widget build(BuildContext context) {
    return MaterialApp.router(
      title: 'LEBAZ',
      theme: ThemeData(
        colorScheme: ColorScheme.fromSeed(seedColor: Colors.deepPurple),
      ),
      routerConfig: appRouter,
    );
  }
}
