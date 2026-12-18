import 'package:dio/dio.dart';

import '../domain/home_repository.dart';
import '../domain/models/home_catalogue.dart';
import '../domain/models/home_category.dart';
import '../domain/models/home_product.dart';

class _CategoryRecord {
  const _CategoryRecord({
    required this.id,
    required this.parentId,
    required this.slug,
    required this.name,
    this.imageUrl,
  });

  final String id;
  final String? parentId;
  final String slug;
  final String name;
  final String? imageUrl;
}

/// Public catalogue reads for the home screen.
///
/// Mirrors the web mobile home (`apps/web/src/lib/catalog.ts`):
/// - `GET /catalog/categories` -> top-level published categories (max 8)
/// - `GET /catalog/products?pageSize=8` -> newest published products, projected
///   to card fields. Price/availability are taken verbatim from the API;
///   nothing is computed here except picking the lowest active variant price
///   for display (same as web) and formatting happens in the widget layer.
class HomeRepositoryImpl implements HomeRepository {
  HomeRepositoryImpl(this._dio, {this.localeCode = 'bn'});

  final Dio _dio;
  final String localeCode;

  @override
  Future<HomeCatalogue> fetchHomeCatalogue() async {
    final responses = await Future.wait([
      _dio.get<Map<String, dynamic>>('/catalog/categories'),
      _dio.get<Map<String, dynamic>>(
        '/catalog/products',
        queryParameters: {'pageSize': 8},
      ),
    ]);

    final categoriesJson = _asMapList(responses[0].data?['categories']);
    final productsJson = _asMapList(responses[1].data?['items']);
    final totalItems = responses[1].data?['totalItems'];

    final records = categoriesJson
        .map(_mapCategory)
        .whereType<_CategoryRecord>()
        .toList(growable: false);
    final categoryNameById = {
      for (final record in records) record.id: record.name,
    };

    final categories = records
        .where((record) => record.parentId == null)
        .take(8)
        .map(
          (record) => HomeCategory(
            id: record.id,
            slug: record.slug,
            name: record.name,
            imageUrl: record.imageUrl,
          ),
        )
        .toList(growable: false);

    final products = productsJson
        .map((json) => _mapProduct(json, categoryNameById))
        .whereType<HomeProduct>()
        .toList(growable: false);

    return HomeCatalogue(
      categories: categories,
      products: products,
      productTotal: totalItems is int ? totalItems : products.length,
    );
  }

  static List<Map<String, dynamic>> _asMapList(Object? value) {
    if (value is! List) return <Map<String, dynamic>>[];
    return value
        .whereType<Map>()
        .map((item) => Map<String, dynamic>.from(item))
        .toList();
  }

  String _pick(String? bn, String? en) {
    if (localeCode == 'bn') {
      if (bn != null && bn.isNotEmpty) return bn;
      return en ?? '';
    }
    if (en != null && en.isNotEmpty) return en;
    return bn ?? '';
  }

  _CategoryRecord? _mapCategory(Map<String, dynamic> json) {
    final id = (json['_id'] ?? json['id'])?.toString() ?? '';
    final slug = json['slug']?.toString() ?? '';
    final name = _pick(json['nameBn']?.toString(), json['nameEn']?.toString());
    if (id.isEmpty || slug.isEmpty || name.isEmpty) return null;
    final parentId = json['parentId']?.toString();
    final imageUrl = json['imageUrl']?.toString();
    return _CategoryRecord(
      id: id,
      parentId: (parentId == null || parentId.isEmpty) ? null : parentId,
      slug: slug,
      name: name,
      imageUrl: (imageUrl == null || imageUrl.isEmpty) ? null : imageUrl,
    );
  }

  HomeProduct? _mapProduct(
    Map<String, dynamic> json,
    Map<String, String> categoryNameById,
  ) {
    final id = (json['_id'] ?? json['id'])?.toString() ?? '';
    final slug = json['slug']?.toString() ?? '';
    final name = _pick(json['nameBn']?.toString(), json['nameEn']?.toString());
    if (id.isEmpty || slug.isEmpty || name.isEmpty) return null;

    final images = _asMapList(
      json['images'],
    )..sort((a, b) => _asInt(a['sortOrder']).compareTo(_asInt(b['sortOrder'])));
    Map<String, dynamic>? firstImage;
    for (final image in images) {
      final url = image['url']?.toString() ?? '';
      if (url.isNotEmpty) {
        firstImage = image;
        break;
      }
    }
    final imageUrl = firstImage?['url']?.toString();
    final imageAlt = _pick(
      firstImage?['altBn']?.toString(),
      firstImage?['altEn']?.toString(),
    ).ifEmpty(name);

    final variants = _asMapList(json['variants']);
    final priced = variants
        .where((variant) {
          final price = variant['pricePoisha'];
          return price is int && price > 0;
        })
        .toList(growable: false);
    if (priced.isEmpty) return null;

    var lowest = priced.first;
    for (final variant in priced.skip(1)) {
      if ((variant['pricePoisha'] as int) < (lowest['pricePoisha'] as int)) {
        lowest = variant;
      }
    }
    final pricePoisha = lowest['pricePoisha'] as int;
    final compareAtRaw = lowest['compareAtPoisha'];
    final compareAtPoisha = compareAtRaw is int && compareAtRaw > pricePoisha
        ? compareAtRaw
        : null;
    final isAvailable = variants.any(
      (variant) => variant['isAvailable'] == true,
    );

    final categoryId = json['categoryId']?.toString();
    return HomeProduct(
      id: id,
      slug: slug,
      name: name,
      imageAlt: imageAlt,
      pricePoisha: pricePoisha,
      compareAtPoisha: compareAtPoisha,
      isAvailable: isAvailable,
      categoryName: categoryId == null ? null : categoryNameById[categoryId],
      imageUrl: (imageUrl == null || imageUrl.isEmpty) ? null : imageUrl,
    );
  }

  static int _asInt(Object? value) => value is int ? value : 0;
}

extension on String {
  String ifEmpty(String fallback) => isEmpty ? fallback : this;
}
