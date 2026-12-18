// GENERATED CODE - DO NOT MODIFY BY HAND
// coverage:ignore-file
// ignore_for_file: type=lint, type=warning, deprecated_member_use, deprecated_member_use_from_same_package
// ignore_for_file: unused_element, deprecated_member_use, deprecated_member_use_from_same_package, use_function_type_syntax_for_parameters, unnecessary_const, avoid_init_to_null, invalid_override_different_default_values_named, prefer_expression_function_bodies, annotate_overrides, invalid_annotation_target, unnecessary_question_mark

part of 'example_item.dart';

// **************************************************************************
// FreezedGenerator
// **************************************************************************

// GENERATED CODE - DO NOT MODIFY BY HAND
// dart format off
T _$identity<T>(T value) => value;

/// @nodoc
mixin _$ExampleItem {

 String get id; String get nameBn; String? get nameEn;
/// Create a copy of ExampleItem
/// with the given fields replaced by the non-null parameter values.
@JsonKey(includeFromJson: false, includeToJson: false)
@pragma('vm:prefer-inline')
$ExampleItemCopyWith<ExampleItem> get copyWith => _$ExampleItemCopyWithImpl<ExampleItem>(this as ExampleItem, _$identity);

  /// Serializes this ExampleItem to a JSON map.
  Map<String, dynamic> toJson();


@override
bool operator ==(Object other) {
  final _this = this as ExampleItem;
  return identical(this, other) || (other.runtimeType == runtimeType&&other is ExampleItem&&(identical(other.id, _this.id) || other.id == _this.id)&&(identical(other.nameBn, _this.nameBn) || other.nameBn == _this.nameBn)&&(identical(other.nameEn, _this.nameEn) || other.nameEn == _this.nameEn));
}

@JsonKey(includeFromJson: false, includeToJson: false)
@override
int get hashCode {
  final _this = this as ExampleItem;
  return Object.hash(runtimeType,_this.id,_this.nameBn,_this.nameEn);
}

@override
String toString() {
  final _this = this as ExampleItem;
  return 'ExampleItem(id: ${_this.id}, nameBn: ${_this.nameBn}, nameEn: ${_this.nameEn})';
}


}

/// @nodoc
abstract mixin class $ExampleItemCopyWith<$Res>  {
  factory $ExampleItemCopyWith(ExampleItem value, $Res Function(ExampleItem) _then) = _$ExampleItemCopyWithImpl;
@useResult
$Res call({
 String id, String nameBn, String? nameEn
});




}
/// @nodoc
class _$ExampleItemCopyWithImpl<$Res>
    implements $ExampleItemCopyWith<$Res> {
  _$ExampleItemCopyWithImpl(this._self, this._then);

  final ExampleItem _self;
  final $Res Function(ExampleItem) _then;

/// Create a copy of ExampleItem
/// with the given fields replaced by the non-null parameter values.
@pragma('vm:prefer-inline') @override $Res call({Object? id = null,Object? nameBn = null,Object? nameEn = freezed,}) {
  return _then(ExampleItem(
id: null == id ? _self.id : id // ignore: cast_nullable_to_non_nullable
as String,nameBn: null == nameBn ? _self.nameBn : nameBn // ignore: cast_nullable_to_non_nullable
as String,nameEn: freezed == nameEn ? _self.nameEn : nameEn // ignore: cast_nullable_to_non_nullable
as String?,
  ));
}

}


/// Adds pattern-matching-related methods to [ExampleItem].
extension ExampleItemPatterns on ExampleItem {
/// A variant of `map` that fallback to returning `orElse`.
///
/// It is equivalent to doing:
/// ```dart
/// switch (sealedClass) {
///   case final Subclass value:
///     return ...;
///   case _:
///     return orElse();
/// }
/// ```

@optionalTypeArgs TResult maybeMap<TResult extends Object?>(TResult Function( _ExampleItem value)?  $default,{required TResult orElse(),}){
final _that = this;
switch (_that) {
case _ExampleItem() when $default != null:
return $default(_that);case _:
  return orElse();

}
}
/// A `switch`-like method, using callbacks.
///
/// Callbacks receives the raw object, upcasted.
/// It is equivalent to doing:
/// ```dart
/// switch (sealedClass) {
///   case final Subclass value:
///     return ...;
///   case final Subclass2 value:
///     return ...;
/// }
/// ```

@optionalTypeArgs TResult map<TResult extends Object?>(TResult Function( _ExampleItem value)  $default,){
final _that = this;
switch (_that) {
case _ExampleItem():
return $default(_that);case _:
  throw StateError('Unexpected subclass');

}
}
/// A variant of `map` that fallback to returning `null`.
///
/// It is equivalent to doing:
/// ```dart
/// switch (sealedClass) {
///   case final Subclass value:
///     return ...;
///   case _:
///     return null;
/// }
/// ```

@optionalTypeArgs TResult? mapOrNull<TResult extends Object?>(TResult? Function( _ExampleItem value)?  $default,){
final _that = this;
switch (_that) {
case _ExampleItem() when $default != null:
return $default(_that);case _:
  return null;

}
}
/// A variant of `when` that fallback to an `orElse` callback.
///
/// It is equivalent to doing:
/// ```dart
/// switch (sealedClass) {
///   case Subclass(:final field):
///     return ...;
///   case _:
///     return orElse();
/// }
/// ```

@optionalTypeArgs TResult maybeWhen<TResult extends Object?>(TResult Function( String id,  String nameBn,  String? nameEn)?  $default,{required TResult orElse(),}) {final _that = this;
switch (_that) {
case _ExampleItem() when $default != null:
return $default(_that.id,_that.nameBn,_that.nameEn);case _:
  return orElse();

}
}
/// A `switch`-like method, using callbacks.
///
/// As opposed to `map`, this offers destructuring.
/// It is equivalent to doing:
/// ```dart
/// switch (sealedClass) {
///   case Subclass(:final field):
///     return ...;
///   case Subclass2(:final field2):
///     return ...;
/// }
/// ```

@optionalTypeArgs TResult when<TResult extends Object?>(TResult Function( String id,  String nameBn,  String? nameEn)  $default,) {final _that = this;
switch (_that) {
case _ExampleItem():
return $default(_that.id,_that.nameBn,_that.nameEn);case _:
  throw StateError('Unexpected subclass');

}
}
/// A variant of `when` that fallback to returning `null`
///
/// It is equivalent to doing:
/// ```dart
/// switch (sealedClass) {
///   case Subclass(:final field):
///     return ...;
///   case _:
///     return null;
/// }
/// ```

@optionalTypeArgs TResult? whenOrNull<TResult extends Object?>(TResult? Function( String id,  String nameBn,  String? nameEn)?  $default,) {final _that = this;
switch (_that) {
case _ExampleItem() when $default != null:
return $default(_that.id,_that.nameBn,_that.nameEn);case _:
  return null;

}
}

}

/// @nodoc
@JsonSerializable()

class _ExampleItem implements ExampleItem {
  const _ExampleItem({required this.id, required this.nameBn, this.nameEn});
  factory _ExampleItem.fromJson(Map<String, dynamic> json) => _$ExampleItemFromJson(json);

@override final  String id;
@override final  String nameBn;
@override final  String? nameEn;

/// Create a copy of ExampleItem
/// with the given fields replaced by the non-null parameter values.
@override @JsonKey(includeFromJson: false, includeToJson: false)
@pragma('vm:prefer-inline')
_$ExampleItemCopyWith<_ExampleItem> get copyWith => __$ExampleItemCopyWithImpl<_ExampleItem>(this, _$identity);

@override
Map<String, dynamic> toJson() {
  return _$ExampleItemToJson(this, );
}

@override
bool operator ==(Object other) {
    return identical(this, other) || (other.runtimeType == runtimeType&&other is _ExampleItem&&(identical(other.id, id) || other.id == id)&&(identical(other.nameBn, nameBn) || other.nameBn == nameBn)&&(identical(other.nameEn, nameEn) || other.nameEn == nameEn));
}

@JsonKey(includeFromJson: false, includeToJson: false)
@override
int get hashCode {
    return Object.hash(runtimeType,id,nameBn,nameEn);
}

@override
String toString() {
    return 'ExampleItem(id: $id, nameBn: $nameBn, nameEn: $nameEn)';
}


}

/// @nodoc
abstract mixin class _$ExampleItemCopyWith<$Res> implements $ExampleItemCopyWith<$Res> {
  factory _$ExampleItemCopyWith(_ExampleItem value, $Res Function(_ExampleItem) _then) = __$ExampleItemCopyWithImpl;
@override @useResult
$Res call({
 String id, String nameBn, String? nameEn
});




}
/// @nodoc
class __$ExampleItemCopyWithImpl<$Res>
    implements _$ExampleItemCopyWith<$Res> {
  __$ExampleItemCopyWithImpl(this._self, this._then);

  final _ExampleItem _self;
  final $Res Function(_ExampleItem) _then;

/// Create a copy of ExampleItem
/// with the given fields replaced by the non-null parameter values.
@override @pragma('vm:prefer-inline') $Res call({Object? id = null,Object? nameBn = null,Object? nameEn = freezed,}) {
  return _then(_ExampleItem(
id: null == id ? _self.id : id // ignore: cast_nullable_to_non_nullable
as String,nameBn: null == nameBn ? _self.nameBn : nameBn // ignore: cast_nullable_to_non_nullable
as String,nameEn: freezed == nameEn ? _self.nameEn : nameEn // ignore: cast_nullable_to_non_nullable
as String?,
  ));
}


}

// dart format on
