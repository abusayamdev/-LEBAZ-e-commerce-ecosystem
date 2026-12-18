import 'package:flutter_secure_storage/flutter_secure_storage.dart';

/// Secure token storage (platform keystore/keychain).
/// Tokens must NEVER be kept in plaintext shared preferences or logs.
class SecureTokenStorage {
  SecureTokenStorage([this._storage = const FlutterSecureStorage()]);

  final FlutterSecureStorage _storage;

  static const _accessTokenKey = 'lebaz_access_token';
  static const _refreshTokenKey = 'lebaz_refresh_token';

  Future<String?> readAccessToken() => _storage.read(key: _accessTokenKey);

  Future<String?> readRefreshToken() => _storage.read(key: _refreshTokenKey);

  Future<void> saveTokens({
    required String accessToken,
    String? refreshToken,
  }) async {
    await _storage.write(key: _accessTokenKey, value: accessToken);
    if (refreshToken != null) {
      await _storage.write(key: _refreshTokenKey, value: refreshToken);
    }
  }

  /// Logout wipe: tokens + (callers also clear user-scoped caches).
  Future<void> clearAll() async {
    await _storage.delete(key: _accessTokenKey);
    await _storage.delete(key: _refreshTokenKey);
  }
}
