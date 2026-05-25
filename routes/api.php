<?php
Route::get('/products/{product}/preorder-stock', [PreorderController::class, 'stock']);
Route::post('/products/{product}/preorder', [PreorderController::class, 'store']);