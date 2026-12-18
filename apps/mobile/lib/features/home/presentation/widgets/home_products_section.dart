import 'package:flutter/material.dart';
import 'package:go_router/go_router.dart';

import '../../../../core/format/currency.dart';
import '../../../../core/l10n/app_strings.dart';
import '../../../../core/theme/app_theme.dart';
import '../../../../core/widgets/remote_image.dart';
import '../../domain/models/home_product.dart';
import 'home_empty_state.dart';
import 'home_section_header.dart';

/// "New arrivals" — newest published products from the API (the endpoint is
/// sorted createdAt desc). Bestsellers/collections need an admin-curated rule
/// (OQ-34) and are intentionally not faked here.
class HomeProductsSection extends StatelessWidget {
  const HomeProductsSection({super.key, required this.products});

  final List<HomeProduct> products;

  @override
  Widget build(BuildContext context) {
    final strings = AppStrings.of('bn');
    return Column(
      crossAxisAlignment: CrossAxisAlignment.stretch,
      children: [
        HomeSectionHeader(
          title: strings['newArrivals'],
          actionLabel: strings['viewAll'],
          onAction: () => context.go('/shop'),
        ),
        const SizedBox(height: 10),
        if (products.isEmpty)
          HomeEmptyState(
            icon: Icons.shopping_bag_outlined,
            title: strings['productsEmptyTitle'],
            body: strings['productsEmptyBody'],
            actionLabel: strings['exploreShop'],
            onAction: () => context.go('/shop'),
          )
        else
          LayoutBuilder(
            builder: (context, constraints) {
              final width = constraints.maxWidth;
              final columns = width >= 720
                  ? 4
                  : width >= 520
                  ? 3
                  : 2;
              const spacing = 12.0;
              final itemWidth = (width - spacing * (columns - 1)) / columns;
              // Image box is 4:5 + ~114dp for the text block (category,
              // 2-line name, price row + comfortable line-height buffer).
              final itemHeight = itemWidth * 1.25 + 114;
              return GridView.builder(
                shrinkWrap: true,
                physics: const NeverScrollableScrollPhysics(),
                padding: EdgeInsets.zero,
                itemCount: products.length,
                gridDelegate: SliverGridDelegateWithFixedCrossAxisCount(
                  crossAxisCount: columns,
                  crossAxisSpacing: spacing,
                  mainAxisSpacing: spacing,
                  mainAxisExtent: itemHeight,
                ),
                itemBuilder: (context, index) =>
                    _ProductCard(product: products[index]),
              );
            },
          ),
      ],
    );
  }
}

class _ProductCard extends StatelessWidget {
  const _ProductCard({required this.product});

  final HomeProduct product;

  @override
  Widget build(BuildContext context) {
    final strings = AppStrings.of('bn');
    final imageUrl = product.imageUrl;
    final categoryName = product.categoryName;

    return Material(
      color: AppColors.surface,
      clipBehavior: Clip.antiAlias,
      shape: RoundedRectangleBorder(
        borderRadius: BorderRadius.circular(16),
        side: const BorderSide(color: AppColors.border),
      ),
      child: InkWell(
        onTap: () => context.push('/product/${product.slug}'),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.stretch,
          children: [
            AspectRatio(
              aspectRatio: 4 / 5,
              child: Stack(
                fit: StackFit.expand,
                children: [
                  if (imageUrl != null && imageUrl.isNotEmpty)
                    RemoteImage(
                      url: imageUrl,
                      semanticLabel: product.imageAlt,
                      fallback: const _ProductImageFallback(),
                    )
                  else
                    const _ProductImageFallback(),
                  if (!product.isAvailable)
                    Positioned(
                      left: 8,
                      top: 8,
                      child: Container(
                        padding: const EdgeInsets.symmetric(
                          horizontal: 8,
                          vertical: 3,
                        ),
                        decoration: BoxDecoration(
                          color: Colors.white.withValues(alpha: 0.95),
                          borderRadius: BorderRadius.circular(999),
                        ),
                        child: Text(
                          strings['outOfStock'],
                          style: const TextStyle(
                            fontSize: 10,
                            fontWeight: FontWeight.w500,
                            color: AppColors.ink,
                          ),
                        ),
                      ),
                    ),
                ],
              ),
            ),
            Expanded(
              child: Padding(
                padding: const EdgeInsets.fromLTRB(10, 8, 10, 10),
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    if (categoryName != null && categoryName.isNotEmpty)
                      Text(
                        categoryName.toUpperCase(),
                        maxLines: 1,
                        overflow: TextOverflow.ellipsis,
                        style: const TextStyle(
                          fontSize: 9.5,
                          fontWeight: FontWeight.w600,
                          letterSpacing: 0.4,
                          color: AppColors.muted,
                        ),
                      ),
                    const SizedBox(height: 2),
                    Text(
                      product.name,
                      maxLines: 2,
                      overflow: TextOverflow.ellipsis,
                      style: const TextStyle(
                        fontSize: 13,
                        fontWeight: FontWeight.w500,
                        height: 1.25,
                        color: AppColors.ink,
                      ),
                    ),
                    const Spacer(),
                    Wrap(
                      spacing: 6,
                      crossAxisAlignment: WrapCrossAlignment.center,
                      children: [
                        Text(
                          formatBdt(product.pricePoisha),
                          style: const TextStyle(
                            fontSize: 14,
                            fontWeight: FontWeight.w700,
                            color: AppColors.ink,
                          ),
                        ),
                        if (product.compareAtPoisha != null)
                          Text(
                            formatBdt(product.compareAtPoisha!),
                            style: const TextStyle(
                              fontSize: 11,
                              color: AppColors.muted,
                              decoration: TextDecoration.lineThrough,
                            ),
                          ),
                      ],
                    ),
                  ],
                ),
              ),
            ),
          ],
        ),
      ),
    );
  }
}

class _ProductImageFallback extends StatelessWidget {
  const _ProductImageFallback();

  @override
  Widget build(BuildContext context) {
    return const ColoredBox(
      color: AppColors.surfaceMuted,
      child: Center(
        child: Icon(
          Icons.shopping_bag_outlined,
          size: 30,
          color: AppColors.muted,
        ),
      ),
    );
  }
}
