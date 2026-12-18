import 'package:freezed_annotation/freezed_annotation.dart';

part 'example_item.freezed.dart';
part 'example_item.g.dart';

/// Codegen-proof model (Freezed + JSON). Real catalogue models arrive with
/// the catalogue feature (PROMPT-045+) from the frozen OpenAPI shapes —
/// this type exists only to prove the codegen pipeline.
@freezed
abstract class ExampleItem with _$ExampleItem {
  const factory ExampleItem({
    required String id,
    required String nameBn,
    String? nameEn,
  }) = _ExampleItem;

  factory ExampleItem.fromJson(Map<String, dynamic> json) =>
      _$ExampleItemFromJson(json);
}
