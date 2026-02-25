<?php
namespace App\Http\Controllers;

use App\Models\Produit;
use Illuminate\Http\Request;

class ProduitController extends Controller
{
    public function index(Request $request)
    {
        $produits = Produit::where('user_id', $request->user()->id)
            ->orderBy('date', 'desc')
            ->get();
        return response()->json($produits);
    }

    public function store(Request $request)
    {
        $request->validate([
            'categorie'   => 'required|string',
            'montant'     => 'required|numeric',
            'date'        => 'required|date',
            'compte_recu' => 'required|in:caisse,banque,clients',
        ]);

        $produit = Produit::create([
            'user_id'     => $request->user()->id,
            'categorie'   => $request->categorie,
            'montant'     => $request->montant,
            'description' => $request->description,
            'date'        => $request->date,
            'compte_recu' => $request->compte_recu,
        ]);

        return response()->json($produit, 201);
    }

    public function update(Request $request, $id)
    {
        $produit = Produit::where('user_id', $request->user()->id)
            ->findOrFail($id);
        $produit->update($request->all());
        return response()->json($produit);
    }

    public function destroy(Request $request, $id)
    {
        $produit = Produit::where('user_id', $request->user()->id)
            ->findOrFail($id);
        $produit->delete();
        return response()->json(['message' => 'Supprimé']);
    }
}