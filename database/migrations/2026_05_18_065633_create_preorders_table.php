<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('preorders', function (Blueprint $table) {
            $table->id();
            $table->foreignId('product_id')->constrained();
            $table->foreignId('user_id')->nullable()->constrained();
            $table->string('name');
            $table->string('email');
            $table->string('phone')->nullable();
            $table->integer('quantity')->default(1);
            $table->string('status')->default('pending');
            $table->timestamps();
        });

        Schema::table('products', function (Blueprint $table) {
            $table->boolean('is_preorder')->default(false);
            $table->integer('preorder_stock')->default(0);
            $table->timestamp('preorder_ends_at')->nullable();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('preorders');
        Schema::table('products', function (Blueprint $table) {
            $table->dropColumn(['is_preorder', 'preorder_stock', 'preorder_ends_at']);
        });
    }
};