<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
{
    Schema::create('factures', function (Blueprint $table) {
        $table->id();
        $table->foreignId('user_id')->constrained()->onDelete('cascade');
        $table->string('numero')->unique();
        $table->enum('type', ['client', 'fournisseur']);
        $table->string('client')->nullable();
        $table->string('fournisseur')->nullable();
        $table->json('articles');
        $table->date('date_facture');
        $table->date('date_echeance')->nullable();
        $table->enum('statut', ['brouillon', 'envoyee', 'payee', 'annulee'])->default('brouillon');
        $table->decimal('total_ht', 15, 2);
        $table->decimal('total_tva', 15, 2);
        $table->decimal('total_ttc', 15, 2);
        $table->text('notes')->nullable();
        $table->string('conditions')->nullable();
        $table->timestamps();
    });
}
    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('factures');
    }
};
