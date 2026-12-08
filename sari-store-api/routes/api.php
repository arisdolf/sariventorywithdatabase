<?php

use App\Http\Controllers\ActivityController as Ac;
use App\Http\Controllers\AnalyticsController as A;
use App\Http\Controllers\AuthController;
use App\Http\Controllers\ExpenseController as E;
use App\Http\Controllers\ProfileController as P;
use App\Http\Controllers\SettingsController as Se;
use App\Http\Controllers\StoreController as S;
use App\Http\Controllers\StoreVerificationController as V;
use App\Http\Controllers\TeamController as T;
use App\Http\Controllers\PaymentMethodController as PM;
use Illuminate\Support\Facades\Route;

// Public: no token needed

Route::post('/forgot-password', [AuthController::class, 'forgot'])
    ->middleware('throttle:5,1');

Route::post('/reset-password', [AuthController::class, 'reset'])
    ->middleware('throttle:10,1');

Route::post('/login', [AuthController::class, 'login'])
    ->middleware('throttle:10,1');

Route::post('/register', [AuthController::class, 'register'])
    ->middleware('throttle:5,1');

Route::post('/rejoin', [AuthController::class, 'rejoin'])
    ->middleware('throttle:5,1');

Route::post('/verify-email', [AuthController::class, 'verify'])
    ->middleware('throttle:10,1');

Route::post('/resend-code', [AuthController::class, 'resend'])
    ->middleware('throttle:5,1');

// Private: needs a logged-in token

Route::middleware('auth:sanctum')->group(function () {


   Route::get('/payment-methods', [PM::class, 'index']);
Route::post('/payment-methods', [PM::class, 'store']);
Route::put('/payment-methods/{id}', [PM::class, 'update']);
Route::delete('/payment-methods/{id}', [PM::class, 'destroy']);

    Route::post('/logout', [AuthController::class, 'logout']);
    Route::get('/data', [S::class, 'data']);
    Route::get('/store/verification', [V::class, 'show']);
    Route::post('/store/verification/documents', [V::class, 'upload']);

    Route::post('/products', [S::class, 'storeProduct']);
    Route::put('/products/{id}', [S::class, 'updateProduct']);
    Route::delete('/products/{id}', [S::class, 'destroyProduct']);
    Route::post('/products/{id}/restore', [S::class, 'restoreProduct']);

    Route::get('/activity', [Ac::class, 'index']);
    Route::get('/notifications', [Se::class, 'feed']);
    Route::put('/settings/notifications', [Se::class, 'notify']);
    Route::put('/settings/orders', [Se::class, 'orders']);

    Route::post('/categories', [S::class, 'storeCategory']);
    Route::put('/categories/{id}', [S::class, 'updateCategory']);
    Route::delete('/categories/{id}', [S::class, 'destroyCategory']);

    Route::post('/inventory/batches', [S::class, 'receiveStock']);
    Route::put('/inventory/batches/{id}', [S::class, 'updateBatch']);
    Route::post('/stock/remove', [S::class, 'removeStock']);

    Route::post('/sales', [S::class, 'sale']);
    Route::get('/sales', [S::class, 'sales']);
    Route::post('/sales/{id}/void', [S::class, 'voidSale']);

    Route::post('/suppliers', [S::class, 'storeSupplier']);
    Route::put('/suppliers/{id}', [S::class, 'updateSupplier']);
    Route::delete('/suppliers/{id}', [S::class, 'destroySupplier']);

    Route::get('/analytics', [A::class, 'index']);

    Route::get('/team', [T::class, 'index']);
    Route::post('/team/code', [T::class, 'newCode']);
    Route::put('/team/{id}', [T::class, 'update']);
    Route::delete('/team/{id}', [T::class, 'destroy']);
    Route::post('/team/{id}/approve', [T::class, 'approve']);
    Route::post('/team/{id}/decline', [T::class, 'decline']);
    Route::post('/team/{id}/suspend', [T::class, 'suspend']);
    Route::post('/team/{id}/reactivate', [T::class, 'reactivate']);

    Route::get('/expenses', [E::class, 'index']);
    Route::post('/expenses', [E::class, 'store']);
    Route::put('/expenses/{id}', [E::class, 'update']);
    Route::delete('/expenses/{id}', [E::class, 'destroy']);

    Route::get('/profile', [P::class, 'show']);
    Route::put('/profile', [P::class, 'update']);
    Route::put('/profile/password', [P::class, 'password']);
    Route::put('/store', [P::class, 'renameStore']);
    Route::delete('/account', [P::class, 'destroy']);

});
