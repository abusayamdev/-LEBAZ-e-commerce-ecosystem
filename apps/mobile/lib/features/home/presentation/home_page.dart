import 'package:flutter/material.dart';
import 'package:flutter_bloc/flutter_bloc.dart';
import 'package:go_router/go_router.dart';

import '../../../core/l10n/app_strings.dart';
import '../../../core/theme/app_theme.dart';
import '../domain/models/home_catalogue.dart';
import 'home_cubit.dart';
import 'widgets/home_categories_section.dart';
import 'widgets/home_hero_card.dart';
import 'widgets/home_products_section.dart';
import 'widgets/home_search_bar.dart';

/// Mobile-first home (parity with the web mobile home): compact top app bar
/// (brand + search + wishlist), prominent search bar, neutral brand hero,
/// category tiles and "New arrivals". All money/availability values come from
/// the API payload; the screen performs no pricing/discount computation.
class HomePage extends StatelessWidget {
  const HomePage({super.key});

  @override
  Widget build(BuildContext context) {
    return SafeArea(
      bottom: false,
      child: Column(
        children: [
          const _HomeTopBar(),
          Expanded(
            child: BlocBuilder<HomeCubit, HomeState>(
              builder: (context, state) {
                return switch (state) {
                  HomeLoading() => const _HomeSkeleton(),
                  HomeFailure() => _HomeErrorView(
                    onRetry: () => context.read<HomeCubit>().load(),
                  ),
                  HomeLoaded(:final catalogue) => RefreshIndicator(
                    onRefresh: () => context.read<HomeCubit>().refresh(),
                    color: AppColors.ink,
                    child: _HomeContent(catalogue: catalogue),
                  ),
                };
              },
            ),
          ),
        ],
      ),
    );
  }
}

class _HomeTopBar extends StatelessWidget {
  const _HomeTopBar();

  @override
  Widget build(BuildContext context) {
    final strings = AppStrings.of('bn');
    return Container(
      height: 56,
      padding: const EdgeInsets.only(left: 16, right: 4),
      decoration: const BoxDecoration(
        color: AppColors.surface,
        border: Border(bottom: BorderSide(color: AppColors.border)),
      ),
      child: Row(
        children: [
          Tooltip(
            message: strings['brandHome'],
            child: InkWell(
              onTap: () => context.go('/'),
              borderRadius: BorderRadius.circular(8),
              child: Padding(
                padding: const EdgeInsets.symmetric(vertical: 8),
                child: Row(
                  mainAxisSize: MainAxisSize.min,
                  children: [
                    Container(
                      width: 32,
                      height: 32,
                      alignment: Alignment.center,
                      decoration: BoxDecoration(
                        color: AppColors.ink,
                        borderRadius: BorderRadius.circular(8),
                      ),
                      child: const ExcludeSemantics(
                        child: Text(
                          'L',
                          style: TextStyle(
                            color: Colors.white,
                            fontWeight: FontWeight.w700,
                            fontSize: 16,
                            height: 1,
                          ),
                        ),
                      ),
                    ),
                    const SizedBox(width: 8),
                    Text(
                      strings['appTitle'],
                      style: const TextStyle(
                        fontSize: 20,
                        fontWeight: FontWeight.w600,
                        letterSpacing: 3.2,
                        height: 1,
                        color: AppColors.ink,
                      ),
                    ),
                  ],
                ),
              ),
            ),
          ),
          const Spacer(),
          IconButton(
            tooltip: strings['search'],
            onPressed: () => context.push('/search'),
            icon: const Icon(Icons.search_rounded),
            color: AppColors.ink,
          ),
          IconButton(
            tooltip: strings['wishlist'],
            onPressed: () => context.push('/wishlist'),
            icon: const Icon(Icons.favorite_border_rounded),
            color: AppColors.ink,
          ),
        ],
      ),
    );
  }
}

class _HomeContent extends StatelessWidget {
  const _HomeContent({required this.catalogue});

  final HomeCatalogue catalogue;

  @override
  Widget build(BuildContext context) {
    return ListView(
      physics: const AlwaysScrollableScrollPhysics(),
      padding: const EdgeInsets.fromLTRB(16, 12, 16, 28),
      children: [
        const HomeSearchBar(),
        const SizedBox(height: 16),
        const HomeHeroCard(),
        const SizedBox(height: 24),
        HomeCategoriesSection(categories: catalogue.categories),
        const SizedBox(height: 24),
        HomeProductsSection(products: catalogue.products),
      ],
    );
  }
}

class _HomeErrorView extends StatelessWidget {
  const _HomeErrorView({required this.onRetry});

  final VoidCallback onRetry;

  @override
  Widget build(BuildContext context) {
    final strings = AppStrings.of('bn');
    return Center(
      child: Padding(
        padding: const EdgeInsets.symmetric(horizontal: 32),
        child: Column(
          mainAxisSize: MainAxisSize.min,
          children: [
            Container(
              width: 48,
              height: 48,
              decoration: const BoxDecoration(
                color: AppColors.surfaceMuted,
                shape: BoxShape.circle,
              ),
              child: const Icon(
                Icons.cloud_off_rounded,
                color: AppColors.muted,
              ),
            ),
            const SizedBox(height: 12),
            Text(
              strings['loadErrorTitle'],
              textAlign: TextAlign.center,
              style: const TextStyle(
                fontSize: 15,
                fontWeight: FontWeight.w600,
                color: AppColors.ink,
              ),
            ),
            const SizedBox(height: 4),
            Text(
              strings['loadErrorBody'],
              textAlign: TextAlign.center,
              style: const TextStyle(
                fontSize: 13,
                height: 1.5,
                color: AppColors.muted,
              ),
            ),
            const SizedBox(height: 16),
            FilledButton(onPressed: onRetry, child: Text(strings['retry'])),
          ],
        ),
      ),
    );
  }
}

/// Static skeleton (no blocking spinner; reduced-motion friendly).
class _HomeSkeleton extends StatelessWidget {
  const _HomeSkeleton();

  @override
  Widget build(BuildContext context) {
    return ListView(
      physics: const NeverScrollableScrollPhysics(),
      padding: const EdgeInsets.fromLTRB(16, 12, 16, 28),
      children: [
        const _SkeletonBox(height: 50, radius: 999),
        const SizedBox(height: 16),
        const _SkeletonBox(height: 210, radius: 24),
        const SizedBox(height: 24),
        const Row(
          mainAxisAlignment: MainAxisAlignment.spaceBetween,
          children: [
            _SkeletonBox(width: 90, height: 16, radius: 6),
            _SkeletonBox(width: 56, height: 12, radius: 6),
          ],
        ),
        const SizedBox(height: 12),
        Row(
          children: List.generate(4, (index) {
            return Expanded(
              child: Padding(
                padding: EdgeInsets.only(right: index == 3 ? 0 : 10),
                child: const Column(
                  children: [
                    AspectRatio(
                      aspectRatio: 1,
                      child: _SkeletonBox(height: double.infinity, radius: 16),
                    ),
                    SizedBox(height: 6),
                    _SkeletonBox(width: 42, height: 10, radius: 4),
                  ],
                ),
              ),
            );
          }),
        ),
        const SizedBox(height: 24),
        const Row(
          mainAxisAlignment: MainAxisAlignment.spaceBetween,
          children: [
            _SkeletonBox(width: 110, height: 16, radius: 6),
            _SkeletonBox(width: 56, height: 12, radius: 6),
          ],
        ),
        const SizedBox(height: 12),
        Row(
          children: [
            Expanded(
              child: Column(
                children: const [
                  AspectRatio(
                    aspectRatio: 4 / 5,
                    child: _SkeletonBox(height: double.infinity, radius: 16),
                  ),
                  SizedBox(height: 8),
                  _SkeletonBox(height: 12, radius: 4),
                ],
              ),
            ),
            const SizedBox(width: 12),
            Expanded(
              child: Column(
                children: const [
                  AspectRatio(
                    aspectRatio: 4 / 5,
                    child: _SkeletonBox(height: double.infinity, radius: 16),
                  ),
                  SizedBox(height: 8),
                  _SkeletonBox(height: 12, radius: 4),
                ],
              ),
            ),
          ],
        ),
      ],
    );
  }
}

class _SkeletonBox extends StatelessWidget {
  const _SkeletonBox({this.width, required this.height, required this.radius});

  final double? width;
  final double height;
  final double radius;

  @override
  Widget build(BuildContext context) {
    return Container(
      width: width,
      height: height,
      decoration: BoxDecoration(
        color: const Color(0xFFEDEDED),
        borderRadius: BorderRadius.circular(radius),
      ),
    );
  }
}
