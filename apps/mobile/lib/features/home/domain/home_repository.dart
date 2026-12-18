import 'models/home_catalogue.dart';

/// Home catalogue read (public API — no business rules in the app).
abstract interface class HomeRepository {
  Future<HomeCatalogue> fetchHomeCatalogue();
}
