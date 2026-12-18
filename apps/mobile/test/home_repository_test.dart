import 'dart:convert';
import 'dart:typed_data';

import 'package:dio/dio.dart';
import 'package:flutter_test/flutter_test.dart';

import 'package:lebazapp/features/home/data/home_repository_impl.dart';

class _FakeAdapter implements HttpClientAdapter {
  _FakeAdapter(this.handler);

  final ResponseBody Function(RequestOptions options) handler;
  final List<RequestOptions> requests = [];

  @override
  Future<ResponseBody> fetch(
    RequestOptions options,
    Stream<Uint8List>? requestStream,
    Future<void>? cancelFuture,
  ) async {
    requests.add(options);
    return handler(options);
  }

  @override
  void close({bool force = false}) {}
}

ResponseBody _json(Object body) => ResponseBody.fromString(
  jsonEncode(body),
  200,
  headers: {
    Headers.contentTypeHeader: ['application/json'],
  },
);

void main() {
  test('maps categories and products verbatim from API envelope', () async {
    final adapter = _FakeAdapter((options) {
      if (options.path == '/catalog/categories') {
        return _json({
          'categories': [
            {
              '_id': 'cat1',
              'nameBn': 'পাঞ্জাবি',
              'nameEn': 'Panjabi',
              'slug': 'panjabi',
              'imageUrl': 'https://example.test/cat1.jpg',
            },
            {
              '_id': 'cat2',
              'parentId': 'cat1',
              'nameBn': 'ঈদ পাঞ্জাবি',
              'slug': 'eid-panjabi',
            },
          ],
        });
      }
      if (options.path == '/catalog/products') {
        return _json({
          'items': [
            {
              '_id': 'p1',
              'categoryId': 'cat1',
              'slug': 'premium-panjabi',
              'nameBn': 'প্রিমিয়াম পাঞ্জাবি',
              'nameEn': 'Premium Panjabi',
              'images': [
                {'url': 'https://example.test/second.jpg', 'sortOrder': 2},
                {
                  'url': 'https://example.test/first.jpg',
                  'altBn': 'প্রথম ছবি',
                  'sortOrder': 1,
                },
              ],
              'variants': [
                {'pricePoisha': 225000, 'isAvailable': false},
                {
                  'pricePoisha': 185000,
                  'compareAtPoisha': 225000,
                  'isAvailable': true,
                },
              ],
            },
            {
              // No priced variant -> skipped (not purchasable display).
              '_id': 'p2',
              'categoryId': 'cat1',
              'slug': 'draft-only',
              'nameBn': 'খালি',
              'variants': [],
            },
          ],
          'totalItems': 2,
        });
      }
      return ResponseBody.fromString('{}', 404);
    });

    final dio = Dio(BaseOptions(baseUrl: 'http://test.local'))
      ..httpClientAdapter = adapter;
    final repository = HomeRepositoryImpl(dio);

    final catalogue = await repository.fetchHomeCatalogue();

    // top-level categories only (child excluded), max 8.
    expect(catalogue.categories, hasLength(1));
    expect(catalogue.categories.single.name, 'পাঞ্জাবি');
    expect(catalogue.categories.single.slug, 'panjabi');
    expect(
      catalogue.categories.single.imageUrl,
      'https://example.test/cat1.jpg',
    );

    // products: lowest active variant price, compareAt only when higher,
    // availability boolean from API, first image by sortOrder, category name.
    expect(catalogue.products, hasLength(1));
    final product = catalogue.products.single;
    expect(product.name, 'প্রিমিয়াম পাঞ্জাবি');
    expect(product.pricePoisha, 185000);
    expect(product.compareAtPoisha, 225000);
    expect(product.isAvailable, isTrue);
    expect(product.imageUrl, 'https://example.test/first.jpg');
    expect(product.imageAlt, 'প্রথম ছবি');
    expect(product.categoryName, 'পাঞ্জাবি');
    expect(catalogue.productTotal, 2);

    final productsRequest = adapter.requests.firstWhere(
      (r) => r.path == '/catalog/products',
    );
    expect(productsRequest.queryParameters['pageSize'], 8);
  });

  test('EN locale prefers nameEn with BN fallback', () async {
    final adapter = _FakeAdapter((options) {
      if (options.path == '/catalog/categories') {
        return _json({
          'categories': [
            {'_id': 'cat1', 'nameBn': 'পাঞ্জাবি', 'slug': 'panjabi'},
          ],
        });
      }
      return _json({'items': [], 'totalItems': 0});
    });
    final dio = Dio(BaseOptions(baseUrl: 'http://test.local'))
      ..httpClientAdapter = adapter;
    final repository = HomeRepositoryImpl(dio, localeCode: 'en');

    final catalogue = await repository.fetchHomeCatalogue();
    expect(catalogue.categories.single.name, 'পাঞ্জাবি');
  });
}
