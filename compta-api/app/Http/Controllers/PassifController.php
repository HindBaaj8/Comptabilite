<?php
namespace App\Http\Controllers;

use App\Models\Passif;
use Illuminate\Http\Request;

class PassifController extends Controller
{
    public function index(Request $request)
    {
        $passifs = Passif::where('user_id', $request->user()->id)
            ->orderBy('date', 'desc')
            ->get();
        return response()->json($passifs);
    }

    public function store(Request $request)
    {
        $request->validate([
            'type'        => 'required|in:fournisseurs,dettes,tvaAPayer',
            'montant'     => 'required|numeric',
            'description' => 'required|string',
            'date'        => 'required|date',
        ]);

        $passif = Passif::create([
            'user_id'     => $request->user()->id,
            'type'        => $request->type,
            'montant'     => $request->montant,
            'description' => $request->description,
            'date'        => $request->date,
        ]);

        return response()->json($passif, 201);
    }

    public function update(Request $request, $id)
    {
        $passif = Passif::where('user_id', $request->user()->id)
            ->findOrFail($id);
        $passif->update($request->all());
        return response()->json($passif);
    }

    public function destroy(Request $request, $id)
    {
        $passif = Passif::where('user_id', $request->user()->id)
            ->findOrFail($id);
        $passif->delete();
        return response()->json(['message' => 'Supprimé']);
    }
}