import 'package:flutter/material.dart';
import 'package:flutter_bloc/flutter_bloc.dart';
import 'package:go_router/go_router.dart';

import '../../features/home/data/home_repository_impl.dart';
import '../../features/home/domain/home_repository.dart';
import '../../features/home/presentation/home_cubit.dart';
import '../../features/home/presentation/home_page.dart';
import '../../features/shell/presentation/main_shell.dart';
import '../l10n/app_strings.dart';
import '../network/api_client.dart';
import '../theme/app_theme.dart';
import '../widgets/under_construction_page.dart';

/// App routing (GoRouter) with the bottom-navigation shell.
///
/// Branches: / (home), /shop, /cart, /track, /account — full screens keep the
/// bottom bar visible. Auth redirects land with the auth feature (PROMPT-044,
/// OD-07 subset); deep links for product/order in PROMPT-049.
GoRouter createAppRouter({HomeRepository? homeRepository}) {
  final repository = homeRepository ?? HomeRepositoryImpl(createApiClient());
  final strings = AppStrings.of('bn');

  return GoRouter(
    initialLocation: '/',
    routes: [
      StatefulShellRoute.indexedStack(
        builder: (context, state, navigationShell) =>
            MainShell(navigationShell: navigationShell),
        branches: [
          StatefulShellBranch(
            routes: [
              GoRoute(
                path: '/',
                builder: (context, state) => BlocProvider(
                  create: (_) => HomeCubit(repository),
                  child: const HomePage(),
                ),
                routes: [
                  GoRoute(
                    path: 'search',
                    builder: (context, state) =>
                        UnderConstructionPage(title: strings['search']),
                  ),
                  GoRoute(
                    path: 'wishlist',
                    builder: (context, state) =>
                        UnderConstructionPage(title: strings['wishlist']),
                  ),
                  GoRoute(
                    path: 'product/:slug',
                    builder: (context, state) =>
                        UnderConstructionPage(title: strings['productDetails']),
                  ),
                  GoRoute(
                    path: 'category/:slug',
                    builder: (context, state) =>
                        UnderConstructionPage(title: strings['categories']),
                  ),
                ],
              ),
            ],
          ),
          StatefulShellBranch(
            routes: [
              GoRoute(
                path: '/shop',
                builder: (context, state) =>
                    UnderConstructionPage(title: strings['shop']),
              ),
            ],
          ),
          StatefulShellBranch(
            routes: [
              GoRoute(
                path: '/cart',
                builder: (context, state) =>
                    UnderConstructionPage(title: strings['cart']),
              ),
            ],
          ),
          StatefulShellBranch(
            routes: [
              GoRoute(
                path: '/track',
                builder: (context, state) =>
                    UnderConstructionPage(title: strings['trackOrder']),
              ),
            ],
          ),
          StatefulShellBranch(
            routes: [
              GoRoute(
                path: '/account',
                builder: (context, state) =>
                    UnderConstructionPage(title: strings['account']),
              ),
            ],
          ),
        ],
      ),
    ],
  );
}

/// Root widget kept under the stock name so existing imports stay valid.
class MyApp extends StatefulWidget {
  const MyApp({super.key, this.homeRepository});

  /// Test seam: inject a fake repository in widget tests (no network).
  final HomeRepository? homeRepository;

  @override
  State<MyApp> createState() => _MyAppState();
}

class _MyAppState extends State<MyApp> {
  late final GoRouter _router;

  @override
  void initState() {
    super.initState();
    _router = createAppRouter(homeRepository: widget.homeRepository);
  }

  @override
  void dispose() {
    _router.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    return MaterialApp.router(
      title: 'LEBAZ',
      debugShowCheckedModeBanner: false,
      theme: buildAppTheme(),
      routerConfig: _router,
    );
  }
}
