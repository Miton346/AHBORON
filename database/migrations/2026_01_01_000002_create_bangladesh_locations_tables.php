<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('divisions', function (Blueprint $table) {
            $table->id();
            $table->string('name_en', 100);
            $table->string('name_bn', 100);
            $table->unsignedTinyInteger('sort_order')->default(0);
            $table->timestamps();
        });

        Schema::create('districts', function (Blueprint $table) {
            $table->id();
            $table->foreignId('division_id')->constrained()->cascadeOnDelete();
            $table->string('name_en', 100);
            $table->string('name_bn', 100);
            $table->string('slug', 120)->unique();
            $table->timestamps();
        });

        Schema::create('upazilas', function (Blueprint $table) {
            $table->id();
            $table->foreignId('district_id')->constrained()->cascadeOnDelete();
            $table->string('name_en', 120);
            $table->string('name_bn', 120);
            $table->timestamps();
            $table->index(['district_id', 'name_en']);
        });

        Schema::create('delivery_zones', function (Blueprint $table) {
            $table->id();
            $table->string('name', 120);
            $table->string('name_bn', 120)->nullable();
            $table->decimal('charge', 10, 2)->default(0);
            $table->boolean('is_active')->default(true);
            $table->boolean('is_inside_dhaka')->default(false);
            $table->unsignedSmallInteger('estimated_days')->default(3);
            $table->timestamps();
        });

        Schema::create('delivery_zone_districts', function (Blueprint $table) {
            $table->id();
            $table->foreignId('delivery_zone_id')->constrained()->cascadeOnDelete();
            $table->foreignId('district_id')->constrained()->cascadeOnDelete();
            $table->unique(['delivery_zone_id', 'district_id']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('delivery_zone_districts');
        Schema::dropIfExists('delivery_zones');
        Schema::dropIfExists('upazilas');
        Schema::dropIfExists('districts');
        Schema::dropIfExists('divisions');
    }
};
