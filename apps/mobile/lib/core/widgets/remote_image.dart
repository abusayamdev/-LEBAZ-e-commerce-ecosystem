import 'package:flutter/material.dart';

import '../theme/app_theme.dart';

/// Network image with built-in Flutter image cache, a neutral loading
/// placeholder and a graceful fallback. No extra caching package is added
/// (PROMPT-045 note: flutter_cache_manager is not in the approved stack).
class RemoteImage extends StatelessWidget {
  const RemoteImage({
    super.key,
    required this.url,
    required this.semanticLabel,
    required this.fallback,
  });

  final String url;
  final String semanticLabel;

  /// Shown when the image fails to load.
  final Widget fallback;

  @override
  Widget build(BuildContext context) {
    return Image.network(
      url,
      fit: BoxFit.cover,
      width: double.infinity,
      height: double.infinity,
      semanticLabel: semanticLabel,
      gaplessPlayback: true,
      loadingBuilder: (context, child, loadingProgress) {
        if (loadingProgress == null) return child;
        return const ColoredBox(color: AppColors.surfaceMuted);
      },
      errorBuilder: (context, error, stackTrace) => fallback,
    );
  }
}
