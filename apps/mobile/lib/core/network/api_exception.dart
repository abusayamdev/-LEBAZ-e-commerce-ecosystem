import 'package:dio/dio.dart';

/// Standard API error surface: { error: { code, message, requestId } }.
/// Mirrors apps/api error envelope (see docs/05-api/API-SPECIFICATION.md).
class ApiException implements Exception {
  const ApiException({
    required this.status,
    required this.code,
    required this.message,
    required this.requestId,
  });

  final int status;
  final String code;
  final String message;
  final String requestId;

  /// Parse a Dio error's response body (envelope) when available.
  static ApiException fromDio(DioException error) {
    final status = error.response?.statusCode ?? 0;
    final data = error.response?.data;
    if (data is Map) {
      final envelope = data['error'];
      if (envelope is Map) {
        return ApiException(
          status: status,
          code: (envelope['code'] as String?) ?? 'HTTP_ERROR',
          message: (envelope['message'] as String?) ?? 'Request failed',
          requestId: (envelope['requestId'] as String?) ?? 'unknown',
        );
      }
    }
    return ApiException(
      status: status,
      code: 'NETWORK_ERROR',
      message: error.message ?? 'Network request failed',
      requestId: 'unknown',
    );
  }

  @override
  String toString() => 'ApiException($status, $code, $message, req:$requestId)';
}
