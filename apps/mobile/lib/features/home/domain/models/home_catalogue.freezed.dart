// GENERATED CODE - DO NOT MODIFY BY HAND
// coverage:ignore-file
// ignore_for_file: type=lint, type=warning, deprecated_member_use, deprecated_member_use_from_same_package
// ignore_for_file: unused_element, deprecated_member_use, deprecated_member_use_from_same_package, use_function_type_syntax_for_parameters, unnecessary_const, avoid_init_to_null, invalid_override_different_default_values_named, prefer_expression_function_bodies, annotate_overrides, invalid_annotation_target, unnecessary_question_mark

part of 'home_catalogue.dart';

// **************************************************************************
// FreezedGenerator
// **************************************************************************

// GENERATED CODE - DO NOT MODIFY BY HAND
// dart format off
T _$identity<T>(T value) => value;
/// @nodoc
mixin _$HomeCatalogue {

 List<HomeCategory> get categories; List<HomeProduct> get products; int get productTotal;
/// Create a copy of HomeCatalogue
/// with the given fields replaced by the non-null parameter values.
@JsonKey(includeFromJson: false, includeToJson: false)
@pragma('vm:prefer-inline')
$HomeCatalogueCopyWith<HomeCatalogue> get copyWith => _$HomeCatalogueCopyWithImpl<HomeCatalogue>(this as HomeCatalogue, _$identity);



@override
bool operator ==(Object other) {
  final _this = this as HomeCatalogue;
  return identical(this, other) || (other.runtimeType == runtimeType&&other is HomeCatalogue&&const DeepCollectionEquality().equals(other.categories, _this.categories)&&const DeepCollectionEquality().equals(other.products, _this.products)&&(identical(other.productTotal, _this.productTotal) || other.productTotal == _this.productTotal));
}


@override
int get hashCode {
  final _this = this as HomeCatalogue;
  return Object.hash(runtimeType,const DeepCollectionEquality().hash(_this.categories),const DeepCollectionEquality().hash(_this.products),_this.productTotal);
}

@override
String toString() {
  final _this = this as HomeCatalogue;
  return 'HomeCatalogue(categories: ${_this.categories}, products: ${_this.products}, productTotal: ${_this.productTotal})';
}


}

/// @nodoc
abstract mixin class $HomeCatalogueCopyWith<$Res>  {
  factory $HomeCatalogueCopyWith(HomeCatalogue value, $Res Function(HomeCatalogue) _then) = _$HomeCatalogueCopyWithImpl;
@useResult
$Res call({
 List<HomeCategory> categories, List<HomeProduct> products, int productTotal
});




}
/// @nodoc
class _$HomeCatalogueCopyWithImpl<$Res>
    implements $HomeCatalogueCopyWith<$Res> {
  _$HomeCatalogueCopyWithImpl(this._self, this._then);

  final HomeCatalogue _self;
  final $Res Function(HomeCatalogue) _then;

/// Create a copy of HomeCatalogue
/// with the given fields replaced by the non-null parameter values.
@pragma('vm:prefer-inline') @override $Res call({Object? categories = null,Object? products = null,Object? productTotal = null,}) {
  return _then(HomeCatalogue(
categories: null == categories ? _self.categories : categories // ignore: cast_nullable_to_non_nullable
as List<HomeCategory>,products: null == products ? _self.products : products // ignore: cast_nullable_to_non_nullable
as List<HomeProduct>,productTotal: null == productTotal ? _self.productTotal : productTotal // ignore: cast_nullable_to_non_nullable
as int,
  ));
}

}


/// Adds pattern-matching-related methods to [HomeCatalogue].
extension HomeCataloguePatterns on HomeCatalogue {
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

@optionalTypeArgs TResult maybeMap<TResult extends Object?>(TResult Function( _HomeCatalogue value)?  $default,{required TResult orElse(),}){
final _that = this;
switch (_that) {
case _HomeCatalogue() when $default != null:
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

@optionalTypeArgs TResult map<TResult extends Object?>(TResult Function( _HomeCatalogue value)  $default,){
final _that = this;
switch (_that) {
case _HomeCatalogue():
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

@optionalTypeArgs TResult? mapOrNull<TResult extends Object?>(TResult? Function( _HomeCatalogue value)?  $default,){
final _that = this;
switch (_that) {
case _HomeCatalogue() when $default != null:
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

@optionalTypeArgs TResult maybeWhen<TResult extends Object?>(TResult Function( List<HomeCategory> categories,  List<HomeProduct> products,  int productTotal)?  $default,{required TResult orElse(),}) {final _that = this;
switch (_that) {
case _HomeCatalogue() when $default != null:
return $default(_that.categories,_that.products,_that.productTotal);case _:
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

@optionalTypeArgs TResult when<TResult extends Object?>(TResult Function( List<HomeCategory> categories,  List<HomeProduct> products,  int productTotal)  $default,) {final _that = this;
switch (_that) {
case _HomeCatalogue():
return $default(_that.categories,_that.products,_that.productTotal);case _:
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

@optionalTypeArgs TResult? whenOrNull<TResult extends Object?>(TResult? Function( List<HomeCategory> categories,  List<HomeProduct> products,  int productTotal)?  $default,) {final _that = this;
switch (_that) {
case _HomeCatalogue() when $default != null:
return $default(_that.categories,_that.products,_that.productTotal);case _:
  return null;

}
}

}

/// @nodoc


class _HomeCatalogue implements HomeCatalogue {
  const _HomeCatalogue({required  List<HomeCategory> categories, required  List<HomeProduct> products, this.productTotal = 0}): _categories = categories,_products = products;
  

 final  List<HomeCategory> _categories;
@override List<HomeCategory> get categories {
  if (_categories is EqualUnmodifiableListView) return _categories;
  // ignore: implicit_dynamic_type
  return EqualUnmodifiableListView(_categories);
}

 final  List<HomeProduct> _products;
@override List<HomeProduct> get products {
  if (_products is EqualUnmodifiableListView) return _products;
  // ignore: implicit_dynamic_type
  return EqualUnmodifiableListView(_products);
}

@override@JsonKey() final  int productTotal;

/// Create a copy of HomeCatalogue
/// with the given fields replaced by the non-null parameter values.
@override @JsonKey(includeFromJson: false, includeToJson: false)
@pragma('vm:prefer-inline')
_$HomeCatalogueCopyWith<_HomeCatalogue> get copyWith => __$HomeCatalogueCopyWithImpl<_HomeCatalogue>(this, _$identity);



@override
bool operator ==(Object other) {
    return identical(this, other) || (other.runtimeType == runtimeType&&other is _HomeCatalogue&&const DeepCollectionEquality().equals(other.categories, _categories)&&const DeepCollectionEquality().equals(other.products, _products)&&(identical(other.productTotal, productTotal) || other.productTotal == productTotal));
}


@override
int get hashCode {
    return Object.hash(runtimeType,const DeepCollectionEquality().hash(_categories),const DeepCollectionEquality().hash(_products),productTotal);
}

@override
String toString() {
    return 'HomeCatalogue(categories: $categories, products: $products, productTotal: $productTotal)';
}


}

/// @nodoc
abstract mixin class _$HomeCatalogueCopyWith<$Res> implements $HomeCatalogueCopyWith<$Res> {
  factory _$HomeCatalogueCopyWith(_HomeCatalogue value, $Res Function(_HomeCatalogue) _then) = __$HomeCatalogueCopyWithImpl;
@override @useResult
$Res call({
 List<HomeCategory> categories, List<HomeProduct> products, int productTotal
});




}
/// @nodoc
class __$HomeCatalogueCopyWithImpl<$Res>
    implements _$HomeCatalogueCopyWith<$Res> {
  __$HomeCatalogueCopyWithImpl(this._self, this._then);

  final _HomeCatalogue _self;
  final $Res Function(_HomeCatalogue) _then;

/// Create a copy of HomeCatalogue
/// with the given fields replaced by the non-null parameter values.
@override @pragma('vm:prefer-inline') $Res call({Object? categories = null,Object? products = null,Object? productTotal = null,}) {
  return _then(_HomeCatalogue(
categories: null == categories ? _self._categories : categories // ignore: cast_nullable_to_non_nullable
as List<HomeCategory>,products: null == products ? _self._products : products // ignore: cast_nullable_to_non_nullable
as List<HomeProduct>,productTotal: null == productTotal ? _self.productTotal : productTotal // ignore: cast_nullable_to_non_nullable
as int,
  ));
}


}

// dart format on
