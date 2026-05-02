<?php

use App\Http\Controllers\Auth\AuthController;
use App\Http\Controllers\Auth\EmailVerificationController;
use App\Http\Controllers\Auth\PhoneVerificationController;
use Illuminate\Support\Facades\Route;

/*
|--------------------------------------------------------------------------
| Web Routes
|--------------------------------------------------------------------------
|
| Here is where you can register web routes for your application. These
| routes are loaded by the RouteServiceProvider within a group which
| contains the "web" middleware group. Now create something great!
|
*/

use App\Http\Controllers\HomeController;

Route::get('/', [HomeController::class, 'index'])->name('home');
Route::get('/api/home', [HomeController::class, 'data']);
Route::get('/quest', function() { return view('welcome')->with('view', 'quest'); })->name('quest');
Route::view('/verification', 'verification')->name('verification');

Route::middleware('guest')->group(function () {
    Route::get('/register', [AuthController::class, 'showRegister'])->name('register');
    Route::post('/register', [AuthController::class, 'register'])->name('register.store');
    Route::get('/login', [AuthController::class, 'showLogin'])->name('login');
    Route::post('/login', [AuthController::class, 'login'])->name('login.store');
});

Route::post('/logout', [AuthController::class, 'logout'])->middleware('auth')->name('logout');

Route::middleware('auth')->group(function () {
    Route::post('/email/verify', [EmailVerificationController::class, 'verify'])->name('email.verify');
    Route::post('/email/resend', [EmailVerificationController::class, 'resend'])->name('email.verify.resend');

    Route::post('/phone/verify', [PhoneVerificationController::class, 'verify'])->name('phone.verify');
    Route::post('/phone/resend', [PhoneVerificationController::class, 'resend'])->name('phone.verify.resend');
});

Route::view('/{any}', 'welcome')->where('any', '.*');
