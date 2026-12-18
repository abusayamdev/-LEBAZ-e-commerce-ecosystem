import 'package:flutter_bloc/flutter_bloc.dart';

import '../domain/home_repository.dart';
import '../domain/models/home_catalogue.dart';

sealed class HomeState {
  const HomeState();
}

class HomeLoading extends HomeState {
  const HomeLoading();
}

class HomeLoaded extends HomeState {
  const HomeLoaded(this.catalogue);

  final HomeCatalogue catalogue;
}

class HomeFailure extends HomeState {
  const HomeFailure();
}

/// Home screen state. Prices/availability come only from the API result.
class HomeCubit extends Cubit<HomeState> {
  HomeCubit(this._repository) : super(const HomeLoading()) {
    load();
  }

  final HomeRepository _repository;

  Future<void> load() async {
    emit(const HomeLoading());
    try {
      emit(HomeLoaded(await _repository.fetchHomeCatalogue()));
    } catch (_) {
      emit(const HomeFailure());
    }
  }

  /// Pull-to-refresh: keep showing current content while revalidating; only
  /// surface the error state if there is nothing loaded to show.
  Future<void> refresh() async {
    try {
      emit(HomeLoaded(await _repository.fetchHomeCatalogue()));
    } catch (_) {
      if (state is! HomeLoaded) emit(const HomeFailure());
    }
  }
}
