// GENERATED CODE - DO NOT MODIFY BY HAND
// coverage:ignore-file
// ignore_for_file: type=lint, type=warning, deprecated_member_use, deprecated_member_use_from_same_package
// ignore_for_file: unused_element, deprecated_member_use, deprecated_member_use_from_same_package, use_function_type_syntax_for_parameters, unnecessary_const, avoid_init_to_null, invalid_override_different_default_values_named, prefer_expression_function_bodies, annotate_overrides, invalid_annotation_target, unnecessary_question_mark

part of 'home_product.dart';

// **************************************************************************
// FreezedGenerator
// **************************************************************************

// GENERATED CODE - DO NOT MODIFY BY HAND
// dart format off
T _$identity<T>(T value) => value;
/// @nodoc
mixin _$HomeProduct {

 String get id; String get slug; String get name; String get imageAlt; int get pricePoisha; bool get isAvailable; String? get categoryName; String? get imageUrl; int? get compareAtPoisha;
/// Create a copy of HomeProduct
/// with the given fields replaced by the non-null parameter values.
@JsonKey(includeFromJson: false, includeToJson: false)
@pragma('vm:prefer-inline')
$HomeProductCopyWith<HomeProduct> get copyWith => _$HomeProductCopyWithImpl<HomeProduct>(this as HomeProduct, _$identity);



@override
bool operator ==(Object other) {
  final _this = this as HomeProduct;
  return identical(this, other) || (other.runtimeType == runtimeType&&other is HomeProduct&&(identical(other.id, _this.id) || other.id == _this.id)&&(identical(other.slug, _this.slug) || other.slug == _this.slug)&&(identical(other.name, _this.name) || other.name == _this.name)&&(identical(other.imageAlt, _this.imageAlt) || other.imageAlt == _this.imageAlt)&&(identical(other.pricePoisha, _this.pricePoisha) || other.pricePoisha == _this.pricePoisha)&&(identical(other.isAvailable, _this.isAvailable) || other.isAvailable == _this.isAvailable)&&(identical(other.categoryName, _this.categoryName) || other.categoryName == _this.categoryName)&&(identical(other.imageUrl, _this.imageUrl) || other.imageUrl == _this.imageUrl)&&(identical(other.compareAtPoisha, _this.compareAtPoisha) || other.compareAtPoisha == _this.compareAtPoisha));
}


@override
int get hashCode {
  final _this = this as HomeProduct;
  return Object.hash(runtimeType,_this.id,_this.slug,_this.name,_this.imageAlt,_this.pricePoisha,_this.isAvailable,_this.categoryName,_this.imageUrl,_this.compareAtPoisha);
}

@override
String toString() {
  final _this = this as HomeProduct;
  return 'HomeProduct(id: ${_this.id}, slug: ${_this.slug}, name: ${_this.name}, imageAlt: ${_this.imageAlt}, pricePoisha: ${_this.pricePoisha}, isAvailable: ${_this.isAvailable}, categoryName: ${_this.categoryName}, imageUrl: ${_this.imageUrl}, compareAtPoisha: ${_this.compareAtPoisha})';
}


}

/// @nodoc
abstract mixin class $HomeProductCopyWith<$Res>  {
  factory $HomeProductCopyWith(HomeProduct value, $Res Function(HomeProduct) _then) = _$HomeProductCopyWithImpl;
@useResult
$Res call({
 String id, String slug, String name, String imageAlt, int pricePoisha, bool isAvailable, String? categoryName, String? imageUrl, int? compareAtPoisha
});




}
/// @nodoc
class _$HomeProductCopyWithImpl<$Res>
    implements $HomeProductCopyWith<$Res> {
  _$HomeProductCopyWithImpl(this._self, this._then);

  final HomeProduct _self;
  final $Res Function(HomeProduct) _then;

/// Create a copy of HomeProduct
/// with the given fields replaced by the non-null parameter values.
@pragma('vm:prefer-inline') @override $Res call({Object? id = null,Object? slug = null,Object? name = null,Object? imageAlt = null,Object? pricePoisha = null,Object? isAvailable = null,Object? categoryName = freezed,Object? imageUrl = freezed,Object? compareAtPoisha = freezed,}) {
  return _then(HomeProduct(
id: null == id ? _self.id : id // ignore: cast_nullable_to_non_nullable
as String,slug: null == slug ? _self.slug : slug // ignore: cast_nullable_to_non_nullable
as String,name: null == name ? _self.name : name // ignore: cast_nullable_to_non_nullable
as String,imageAlt: null == imageAlt ? _self.imageAlt : imageAlt // ignore: cast_nullable_to_non_nullable
as String,pricePoisha: null == pricePoisha ? _self.pricePoisha : pricePoisha // ignore: cast_nullable_to_non_nullable
as int,isAvailable: null == isAvailable ? _self.isAvailable : isAvailable // ignore: cast_nullable_to_non_nullable
as bool,categoryName: freezed == categoryName ? _self.categoryName : categoryName // ignore: cast_nullable_to_non_nullable
as String?,imageUrl: freezed == imageUrl ? _self.imageUrl : imageUrl // ignore: cast_nullable_to_non_nullable
as String?,compareAtPoisha: freezed == compareAtPoisha ? _self.compareAtPoisha : compareAtPoisha // ignore: cast_nullable_to_non_nullable
as int?,
  ));
}

}


/// Adds pattern-matching-related methods to [HomeProduct].
extension HomeProductPatterns on HomeProduct {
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

@optionalTypeArgs TResult maybeMap<TResult extends Object?>(TResult Function( _HomeProduct value)?  $default,{required TResult orElse(),}){
final _that = this;
switch (_that) {
case _HomeProduct() when $default != null:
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

@optionalTypeArgs TResult map<TResult extends Object?>(TResult Function( _HomeProduct value)  $default,){
final _that = this;
switch (_that) {
case _HomeProduct():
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

@optionalTypeArgs TResult? mapOrNull<TResult extends Object?>(TResult? Function( _HomeProduct value)?  $default,){
final _that = this;
switch (_that) {
case _HomeProduct() when $default != null:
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

@optionalTypeArgs TResult maybeWhen<TResult extends Object?>(TResult Function( String id,  String slug,  String name,  String imageAlt,  int pricePoisha,  bool isAvailable,  String? categoryName,  String? imageUrl,  int? compareAtPoisha)?  $default,{required TResult orElse(),}) {final _that = this;
switch (_that) {
case _HomeProduct() when $default != null:
return $default(_that.id,_that.slug,_that.name,_that.imageAlt,_that.pricePoisha,_that.isAvailable,_that.categoryName,_that.imageUrl,_that.compareAtPoisha);case _:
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

@optionalTypeArgs TResult when<TResult extends Object?>(TResult Function( String id,  String slug,  String name,  String imageAlt,  int pricePoisha,  bool isAvailable,  String? categoryName,  String? imageUrl,  int? compareAtPoisha)  $default,) {final _that = this;
switch (_that) {
case _HomeProduct():
return $default(_that.id,_that.slug,_that.name,_that.imageAlt,_that.pricePoisha,_that.isAvailable,_that.categoryName,_that.imageUrl,_that.compareAtPoisha);case _:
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

@optionalTypeArgs TResult? whenOrNull<TResult extends Object?>(TResult? Function( String id,  String slug,  String name,  String imageAlt,  int pricePoisha,  bool isAvailable,  String? categoryName,  String? imageUrl,  int? compareAtPoisha)?  $default,) {final _that = this;
switch (_that) {
case _HomeProduct() when $default != null:
return $default(_that.id,_that.slug,_that.name,_that.imageAlt,_that.pricePoisha,_that.isAvailable,_that.categoryName,_that.imageUrl,_that.compareAtPoisha);case _:
  return null;

}
}

}

/// @nodoc


class _HomeProduct implements HomeProduct {
  const _HomeProduct({required this.id, required this.slug, required this.name, required this.imageAlt, required this.pricePoisha, required this.isAvailable, this.categoryName, this.imageUrl, this.compareAtPoisha});
  

@override final  String id;
@override final  String slug;
@override final  String name;
@override final  String imageAlt;
@override final  int pricePoisha;
@override final  bool isAvailable;
@override final  String? categoryName;
@override final  String? imageUrl;
@override final  int? compareAtPoisha;

/// Create a copy of HomeProduct
/// with the given fields replaced by the non-null parameter values.
@override @JsonKey(includeFromJson: false, includeToJson: false)
@pragma('vm:prefer-inline')
_$HomeProductCopyWith<_HomeProduct> get copyWith => __$HomeProductCopyWithImpl<_HomeProduct>(this, _$identity);



@override
bool operator ==(Object other) {
    return identical(this, other) || (other.runtimeType == runtimeType&&other is _HomeProduct&&(identical(other.id, id) || other.id == id)&&(identical(other.slug, slug) || other.slug == slug)&&(identical(other.name, name) || other.name == name)&&(identical(other.imageAlt, imageAlt) || other.imageAlt == imageAlt)&&(identical(other.pricePoisha, pricePoisha) || other.pricePoisha == pricePoisha)&&(identical(other.isAvailable, isAvailable) || other.isAvailable == isAvailable)&&(identical(other.categoryName, categoryName) || other.categoryName == categoryName)&&(identical(other.imageUrl, imageUrl) || other.imageUrl == imageUrl)&&(identical(other.compareAtPoisha, compareAtPoisha) || other.compareAtPoisha == compareAtPoisha));
}


@override
int get hashCode {
    return Object.hash(runtimeType,id,slug,name,imageAlt,pricePoisha,isAvailable,categoryName,imageUrl,compareAtPoisha);
}

@override
String toString() {
    return 'HomeProduct(id: $id, slug: $slug, name: $name, imageAlt: $imageAlt, pricePoisha: $pricePoisha, isAvailable: $isAvailable, categoryName: $categoryName, imageUrl: $imageUrl, compareAtPoisha: $compareAtPoisha)';
}


}

/// @nodoc
abstract mixin class _$HomeProductCopyWith<$Res> implements $HomeProductCopyWith<$Res> {
  factory _$HomeProductCopyWith(_HomeProduct value, $Res Function(_HomeProduct) _then) = __$HomeProductCopyWithImpl;
@override @useResult
$Res call({
 String id, String slug, String name, String imageAlt, int pricePoisha, bool isAvailable, String? categoryName, String? imageUrl, int? compareAtPoisha
});




}
/// @nodoc
class __$HomeProductCopyWithImpl<$Res>
    implements _$HomeProductCopyWith<$Res> {
  __$HomeProductCopyWithImpl(this._self, this._then);

  final _HomeProduct _self;
  final $Res Function(_HomeProduct) _then;

/// Create a copy of HomeProduct
/// with the given fields replaced by the non-null parameter values.
@override @pragma('vm:prefer-inline') $Res call({Object? id = null,Object? slug = null,Object? name = null,Object? imageAlt = null,Object? pricePoisha = null,Object? isAvailable = null,Object? categoryName = freezed,Object? imageUrl = freezed,Object? compareAtPoisha = freezed,}) {
  return _then(_HomeProduct(
id: null == id ? _self.id : id // ignore: cast_nullable_to_non_nullable
as String,slug: null == slug ? _self.slug : slug // ignore: cast_nullable_to_non_nullable
as String,name: null == name ? _self.name : name // ignore: cast_nullable_to_non_nullable
as String,imageAlt: null == imageAlt ? _self.imageAlt : imageAlt // ignore: cast_nullable_to_non_nullable
as String,pricePoisha: null == pricePoisha ? _self.pricePoisha : pricePoisha // ignore: cast_nullable_to_non_nullable
as int,isAvailable: null == isAvailable ? _self.isAvailable : isAvailable // ignore: cast_nullable_to_non_nullable
as bool,categoryName: freezed == categoryName ? _self.categoryName : categoryName // ignore: cast_nullable_to_non_nullable
as String?,imageUrl: freezed == imageUrl ? _self.imageUrl : imageUrl // ignore: cast_nullable_to_non_nullable
as String?,compareAtPoisha: freezed == compareAtPoisha ? _self.compareAtPoisha : compareAtPoisha // ignore: cast_nullable_to_non_nullable
as int?,
  ));
}


}

// dart format on
