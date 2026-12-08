<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('payment_methods', function (Blueprint $t) {
            $t->id('payment_method_id');
            $t->unsignedBigInteger('store_id');
            $t->string('method_key', 20);
            $t->string('label', 20);
            $t->mediumText('qr')->nullable();
            $t->unique(['store_id', 'method_key']);
        });

        // Lets orders hold your own method names
        Schema::table('orders', function (Blueprint $t) {
            $t->string('payment_method', 20)->nullable()->default('cash')->change();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('payment_methods');
    }
};