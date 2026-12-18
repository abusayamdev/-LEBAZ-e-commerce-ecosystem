import 'package:flutter/material.dart';
import 'package:go_router/go_router.dart';

import '../../../../core/l10n/app_strings.dart';
import '../../../../core/theme/app_theme.dart';
import '../../../../core/widgets/remote_image.dart';
import '../../domain/models/home_category.dart';
import 'home_empty_state.dart';
import 'home_section_header.dart';

/// Category tiles (4-column grid on phones). Categories come from the public
/// API; when none are published (OQ-06/07 opening catalogue still OPEN) an
/// honest empty state is shown — no category names are invented.
class HomeCategoriesSection extends StatelessWidget {
  const HomeCategoriesSection({super.key, required this.categories});

  final List<HomeCategory> categories;

  @override
  Widget build(BuildContext context) {
    final strings = AppStrings.of('bn');
    return Column(
      crossAxisAlignment: CrossAxisAlignment.stretch,
      children: [
        HomeSectionHeader(
          title: strings['categories'],
          actionLabel: strings['viewAll'],
          onAction: () => context.go('/shop'),
        ),
        const SizedBox(height: 10),
        if (categories.isEmpty)
          HomeEmptyState(
            icon: Icons.grid_view_rounded,
            title: strings['noCategories'],
            body: strings['categoriesEmptyBody'],
          )
        else
          LayoutBuilder(
            builder: (context, constraints) {
              const spacing = 10.0;
              final itemWidth = (constraints.maxWidth - spacing * 3) / 4;
              return GridView.builder(
                shrinkWrap: true,
                physics: const NeverScrollableScrollPhysics(),
                padding: EdgeInsets.zero,
                itemCount: categories.length,
                gridDelegate: SliverGridDelegateWithFixedCrossAxisCount(
                  crossAxisCount: 4,
                  crossAxisSpacing: spacing,
                  mainAxisSpacing: 10,
                  mainAxisExtent: itemWidth + 26,
                ),
                itemBuilder: (context, index) {
                  final category = categories[index];
                  return _CategoryTile(category: category);
                },
              );
            },
          ),
      ],
    );
  }
}

class _CategoryTile extends StatelessWidget {
  const _CategoryTile({required this.category});

  final HomeCategory category;

  @override
  Widget build(BuildContext context) {
    final imageUrl = category.imageUrl;
    final initial = category.name.characters.first;
    return InkWell(
      onTap: () => context.push('/category/${category.slug}'),
      borderRadius: BorderRadius.circular(16),
      child: Column(
        mainAxisSize: MainAxisSize.min,
        children: [
          AspectRatio(
            aspectRatio: 1,
            child: Container(
              decoration: BoxDecoration(
                color: AppColors.surfaceMuted,
                borderRadius: BorderRadius.circular(16),
                border: Border.all(color: AppColors.border),
              ),
              clipBehavior: Clip.antiAlias,
              child: (imageUrl != null && imageUrl.isNotEmpty)
                  ? RemoteImage(
                      url: imageUrl,
                      semanticLabel: '',
                      fallback: _InitialBadge(initial: initial),
                    )
                  : _InitialBadge(initial: initial),
            ),
          ),
          const SizedBox(height: 6),
          Text(
            category.name,
            maxLines: 1,
            overflow: TextOverflow.ellipsis,
            textAlign: TextAlign.center,
            style: const TextStyle(
              fontSize: 11.5,
              fontWeight: FontWeight.w500,
              height: 1.2,
              color: AppColors.inkSoft,
            ),
          ),
        ],
      ),
    );
  }
}

class _InitialBadge extends StatelessWidget {
  const _InitialBadge({required this.initial});

  final String initial;

  @override
  Widget build(BuildContext context) {
    return Center(
      child: Container(
        width: 34,
        height: 34,
        alignment: Alignment.center,
        decoration: const BoxDecoration(
          color: AppColors.surface,
          shape: BoxShape.circle,
        ),
        child: Text(
          initial,
          style: const TextStyle(
            fontSize: 13,
            fontWeight: FontWeight.w600,
            color: AppColors.ink,
          ),
        ),
      ),
    );
  }
}
