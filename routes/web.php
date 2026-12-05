<?php

use Illuminate\Support\Facades\Route;
use App\Http\Controllers\Auth\LoginController;
use App\Http\Controllers\Auth\PasswordResetController;
use App\Http\Controllers\DashboardController;
use App\Http\Controllers\MonitoringController;
use App\Http\Controllers\CashInController;
use App\Http\Controllers\TelecollectionController;
use App\Http\Controllers\InvoiceController;
use App\Http\Controllers\CustomerController;
use App\Http\Controllers\UserController;
use App\Http\Controllers\CollectionLetterController;
use App\Http\Controllers\DataMasterController;
use Inertia\Inertia; 

/*
|--------------------------------------------------------------------------
| Web Routes
|--------------------------------------------------------------------------
*/

// 1. Halaman Login
Route::get('/', function () {
    return Inertia::render('Auth/Login');
})->name('login');

// 2. Proses Login & Logout
Route::post('/login', [LoginController::class, 'login']); 
Route::post('/logout', [LoginController::class, 'logout'])->name('logout');

// Lupa password (link reset dikirim lewat mailer; lokal MAIL_MAILER=log -> storage/logs/laravel.log)
Route::middleware('guest')->group(function () {
    Route::get('/forgot-password', [PasswordResetController::class, 'create'])->name('password.request');
    Route::post('/forgot-password', [PasswordResetController::class, 'store'])->name('password.email');
    Route::get('/reset-password/{token}', [PasswordResetController::class, 'edit'])->name('password.reset');
    Route::post('/reset-password', [PasswordResetController::class, 'update'])->name('password.update');
});

// 3. Middleware Group (Wajib Login)
Route::middleware(['auth', 'verified'])->group(function () {

    // A. Dashboard (Semua Role)
    Route::get('/dashboard', [DashboardController::class, 'index'])->name('dashboard');

    // =================================================================
    // B. MONITORING (Admin, Sales, Collection) - PERBAIKAN UTAMA DISINI
    // =================================================================
    // Kita izinkan 3 role ini mengakses URL yang sama. 
    // Controller yang akan membedakan tampilannya.
    Route::get('/sales/monitoring', [MonitoringController::class, 'index'])
        ->middleware('role:administrator,sales_staff,collection_staff') 
        ->name('sales.monitoring');

    // Aksi Follow Up (Sales & Collection)
    Route::post('/sales/follow-up', [MonitoringController::class, 'storeFollowUp'])
        ->middleware('role:sales_staff,collection_staff,administrator');

        Route::post('/collection/letter', [MonitoringController::class, 'storeLetter'])
    ->middleware('role:collection_staff,administrator') // Sesuaikan hak akses
    ->name('collection.letter.store');

// Route Halaman List Surat
Route::get('/collection/letters', [CollectionLetterController::class, 'index'])
    ->middleware('role:collection_staff,administrator')
    ->name('collection.letters.index');

Route::get('/collection/letters/{letter}/print', [CollectionLetterController::class, 'print'])
    ->middleware('role:collection_staff,administrator')
    ->name('collection.letters.print');
    // =================================================================
    // C. USER MANAGEMENT (KHUSUS ADMIN)
    // =================================================================
    Route::middleware(['role:administrator'])->group(function () {
        // Resource otomatis membuat route index, create, store, edit, update, destroy
        // Jadi tidak perlu mendefinisikan route delete/get manual lagi di bawah
        Route::resource('users', UserController::class);

        Route::get('/data-master', [DataMasterController::class, 'index'])->name('data-master.index');
        Route::post('/data-master/upload', [DataMasterController::class, 'upload'])->name('data-master.upload');
        Route::get('/data-master/template', [DataMasterController::class, 'template'])->name('data-master.template');
    });


    // =================================================================
    // D. FITUR LAINNYA
    // =================================================================

    // 1. Customer Information (Semua Role)
    Route::get('/customer-info', [CustomerController::class, 'index'])->name('customer.index');

    // 2. Invoice (Sales)
    Route::get('/sales/invoice', [InvoiceController::class, 'index'])
        ->middleware('role:sales_staff')
        ->name('sales.invoice');

    Route::get('/sales/invoice/{invoice}/print', [InvoiceController::class, 'print'])
        ->middleware('role:sales_staff')
        ->name('sales.invoice.print');

    // 3. Telecollection (Sales)
    Route::get('/sales/telecollection', [TelecollectionController::class, 'index'])
        ->middleware('role:sales_staff')
        ->name('sales.telecollection');

    // 4. Cash In (Admin & Sales & Collection)
    // Halaman Cash In
    Route::get('/cash-in', [CashInController::class, 'index'])->name('cashin.index');
    
    // Aksi Konfirmasi & Reject (Hanya Admin)
    Route::post('/cash-in/{id}/confirm', [CashInController::class, 'store'])
        ->name('cashin.confirm')
        ->middleware('role:administrator'); 

    Route::post('/cash-in/{id}/reject', [CashInController::class, 'reject'])
        ->name('cashin.reject')
        ->middleware('role:administrator');

});