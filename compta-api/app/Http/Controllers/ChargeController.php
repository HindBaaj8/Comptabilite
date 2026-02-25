<?php
namespace App\Http\Controllers;

use App\Models\Charge;
use Illuminate\Http\Request;

class ChargeController extends Controller
{
    public function index(Request $request)
    {
        $charges = Charge::where('user_id', $request->user()->id)
            ->orderBy('date', 'desc')
            ->get();
        return response()->json($charges);
    }

    public function store(Request $request)
    {
        $request->validate([
            'categorie'   => 'required|string',
            'montant'     => 'required|numeric',
            'date'        => 'required|date',
            'compte_paye' => 'required|in:caisse,banque',
        ]);

        $charge = Charge::create([
            'user_id'     => $request->user()->id,
            'categorie'   => $request->categorie,
            'montant'     => $request->montant,
            'description' => $request->description,
            'date'        => $request->date,
            'compte_paye' => $request->compte_paye,
        ]);

        return response()->json($charge, 201);
    }

    public function update(Request $request, $id)
    {
        $charge = Charge::where('user_id', $request->user()->id)
            ->findOrFail($id);
        $charge->update($request->all());
        return response()->json($charge);
    }

    public function destroy(Request $request, $id)
    {
        $charge = Charge::where('user_id', $request->user()->id)
            ->findOrFail($id);
        $charge->delete();
        return response()->json(['message' => 'Supprimé']);
    }
}