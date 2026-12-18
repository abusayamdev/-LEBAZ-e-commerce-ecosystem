import 'package:flutter/material.dart';
import 'package:go_router/go_router.dart';

import '../../../../core/l10n/app_strings.dart';
import '../../../../core/theme/app_theme.dart';

/// Prominent home search bar (mobile-first, AliExpress-style).
/// Submits to the `/search?q=...` placeholder route until search lands.
class HomeSearchBar extends StatefulWidget {
  const HomeSearchBar({super.key});

  @override
  State<HomeSearchBar> createState() => _HomeSearchBarState();
}

class _HomeSearchBarState extends State<HomeSearchBar> {
  final TextEditingController _controller = TextEditingController();

  @override
  void dispose() {
    _controller.dispose();
    super.dispose();
  }

  void _submit() {
    final query = _controller.text.trim();
    final encoded = Uri.encodeQueryComponent(query);
    context.push(encoded.isEmpty ? '/search' : '/search?q=$encoded');
  }

  @override
  Widget build(BuildContext context) {
    final strings = AppStrings.of('bn');
    return Container(
      height: 50,
      padding: const EdgeInsets.only(left: 14, right: 3),
      decoration: BoxDecoration(
        color: AppColors.surfaceMuted,
        borderRadius: BorderRadius.circular(999),
        border: Border.all(color: AppColors.border),
      ),
      child: Row(
        children: [
          const Icon(Icons.search_rounded, size: 20, color: AppColors.muted),
          const SizedBox(width: 8),
          Expanded(
            child: TextField(
              controller: _controller,
              textInputAction: TextInputAction.search,
              onSubmitted: (_) => _submit(),
              style: const TextStyle(
                fontSize: 13.5,
                color: AppColors.ink,
                height: 1.2,
              ),
              decoration: InputDecoration(
                isDense: true,
                border: InputBorder.none,
                contentPadding: EdgeInsets.zero,
                hintText: strings['searchPlaceholder'],
                hintStyle: const TextStyle(
                  fontSize: 13.5,
                  color: AppColors.muted,
                ),
              ),
            ),
          ),
          const SizedBox(width: 6),
          IconButton(
            onPressed: _submit,
            tooltip: strings['searchSubmit'],
            icon: const Icon(Icons.search_rounded, size: 18),
            style: IconButton.styleFrom(
              backgroundColor: AppColors.ink,
              foregroundColor: Colors.white,
              padding: EdgeInsets.zero,
              minimumSize: const Size(40, 40),
              maximumSize: const Size(40, 40),
            ),
          ),
        ],
      ),
    );
  }
}
