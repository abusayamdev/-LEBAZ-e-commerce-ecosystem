import 'package:flutter_bloc/flutter_bloc.dart';

/// Skeleton Cubit proving the BLoC wiring (replaced by feature cubits later).
class ExampleCubit extends Cubit<int> {
  ExampleCubit() : super(0);

  void increment() => emit(state + 1);
}
