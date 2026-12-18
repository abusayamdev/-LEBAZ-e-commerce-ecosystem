import 'package:freezed_annotation/freezed_annotation.dart';

part 'home_product.freezed.dart';

/// Product card projection. Values come from the backend payload verbatim:
/// [pricePoisha] is the lowest active variant price returned by the API,
/// [isAvailable] is the API availability boolean only (never an exact stock
/// count — OQ-13 OPEN).
@freezed
abstract class HomeProduct with _$HomeProduct {
  const factory HomeProduct({
    required String id,
    required String slug,
    required String name,
    required String imageAlt,
    required int pricePoisha,
    required bool isAvailable,
    String? categoryName,
    String? imageUrl,
    int? compareAtPoisha,
  }) = _HomeProduct;
}
