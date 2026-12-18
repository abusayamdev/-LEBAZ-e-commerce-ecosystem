import 'package:freezed_annotation/freezed_annotation.dart';

import 'home_category.dart';
import 'home_product.dart';

part 'home_catalogue.freezed.dart';

/// Home screen payload: top-level categories + newest published products.
@freezed
abstract class HomeCatalogue with _$HomeCatalogue {
  const factory HomeCatalogue({
    required List<HomeCategory> categories,
    required List<HomeProduct> products,
    @Default(0) int productTotal,
  }) = _HomeCatalogue;
}
