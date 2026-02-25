<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Charge extends Model
{
    protected $fillable = [
        'user_id', 'categorie', 'montant', 'description', 'date', 'compte_paye'
    ];

    public function user()
    {
        return $this->belongsTo(User::class);
    }
}
