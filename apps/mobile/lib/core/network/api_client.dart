import 'package:dio/dio.dart';

import 'api_exception.dart';

/// Builds the shared Dio client for the LEBAZ API.
///
/// - Base URL: `--dart-define=API_BASE_URL=...` (default http://localhost:4000;
///   on Android emulator use http://10.0.2.2:4000 — see .env.example).
/// - Sends `x-locale` (default `bn`, owner-preferred P-5 seam).
/// - Auth attach seam: pass [tokenReader] later (OD-07) — no token logic here.
/// - Errors are converted to [ApiException] via interceptor.
Dio createApiClient({
  String locale = 'bn',
  Future<String?> Function()? tokenReader,
}) {
  const baseUrl = String.fromEnvironment(
    'API_BASE_URL',
    defaultValue: 'http://localhost:4000',
  );

  final dio = Dio(
    BaseOptions(
      baseUrl: baseUrl,
      connectTimeout: const Duration(seconds: 10),
      receiveTimeout: const Duration(seconds: 15),
      headers: {'x-locale': locale},
    ),
  );

  dio.interceptors.add(
    InterceptorsWrapper(
      onRequest: (options, handler) async {
        final token = await tokenReader?.call();
        if (token != null && token.isNotEmpty) {
          options.headers['Authorization'] = 'Bearer $token';
        }
        handler.next(options);
      },
      onError: (error, handler) {
        handler.reject(
          DioException(
            requestOptions: error.requestOptions,
            response: error.response,
            type: error.type,
            error: ApiException.fromDio(error),
          ),
        );
      },
    ),
  );

  return dio;
}
