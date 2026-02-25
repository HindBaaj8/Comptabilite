<?php
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;
use App\Http\Controllers\AuthController;
use App\Http\Controllers\TransactionController;
use App\Http\Controllers\ChargeController;
use App\Http\Controllers\ProduitController;
use App\Http\Controllers\PassifController;
use App\Http\Controllers\FactureController;

// Routes publiques
Route::post('/register', [AuthController::class, 'register']);
Route::post('/login', [AuthController::class, 'login']);

// Routes protégées
Route::middleware('auth:sanctum')->group(function () {
    Route::post('/logout', [AuthController::class, 'logout']);

    Route::apiResource('transactions', TransactionController::class);
    Route::apiResource('charges', ChargeController::class);
    Route::apiResource('produits', ProduitController::class);
    Route::apiResource('passifs', PassifController::class);
    Route::apiResource('factures', FactureController::class);
});