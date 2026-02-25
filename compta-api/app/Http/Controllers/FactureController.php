<?php
namespace App\Http\Controllers;

use App\Models\Facture;
use Illuminate\Http\Request;

class FactureController extends Controller
{
    public function index(Request $request)
    {
        $factures = Facture::where('user_id', $request->user()->id)
            ->orderBy('date_facture', 'desc')
            ->get();
        return response()->json($factures);
    }

    public function store(Request $request)
    {
        $request->validate([
            'type'         => 'required|in:client,fournisseur',
            'articles'     => 'required|array',
            'date_facture' => 'required|date',
            'total_ht'     => 'required|numeric',
            'total_tva'    => 'required|numeric',
            'total_ttc'    => 'required|numeric',
        ]);

        $annee = date('Y', strtotime($request->date_facture));
        $count = Facture::where('user_id', $request->user()->id)->count() + 1;
        $numero = $annee . '-' . str_pad($count, 4, '0', STR_PAD_LEFT);

        $facture = Facture::create([
            'user_id'       => $request->user()->id,
            'numero'        => $numero,
            'type'          => $request->type,
            'client'        => $request->client,
            'fournisseur'   => $request->fournisseur,
            'articles'      => $request->articles,
            'date_facture'  => $request->date_facture,
            'date_echeance' => $request->date_echeance,
            'statut'        => $request->statut ?? 'brouillon',
            'total_ht'      => $request->total_ht,
            'total_tva'     => $request->total_tva,
            'total_ttc'     => $request->total_ttc,
            'notes'         => $request->notes,
            'conditions'    => $request->conditions,
        ]);

        return response()->json($facture, 201);
    }

    public function update(Request $request, $id)
    {
        $facture = Facture::where('user_id', $request->user()->id)
            ->findOrFail($id);
        $facture->update($request->all());
        return response()->json($facture);
    }

    public function destroy(Request $request, $id)
    {
        $facture = Facture::where('user_id', $request->user()->id)
            ->findOrFail($id);
        $facture->delete();
        return response()->json(['message' => 'Supprimé']);
    }
}