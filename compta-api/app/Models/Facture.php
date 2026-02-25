<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Facture extends Model
{
    protected $fillable = [
        'user_id', 'numero', 'type', 'client', 'fournisseur',
        'articles', 'date_facture', 'date_echeance', 'statut',
        'total_ht', 'total_tva', 'total_ttc', 'notes', 'conditions'
    ];

    protected $casts = [
        'articles' => 'array',
    ];

    public function user()
    {
        return $this->belongsTo(User::class);
    }
}
