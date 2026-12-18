import 'package:freezed_annotation/freezed_annotation.dart';

part 'home_category.freezed.dart';

/// Category tile projection for the home/navigation shell.
@freezed
abstract class HomeCategory with _$HomeCategory {
  const factory HomeCategory({
    required String id,
    required String slug,
    required String name,
    String? imageUrl,
  }) = _HomeCategory;
}
