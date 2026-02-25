<?php
namespace App\Http\Controllers;

use App\Models\Transaction;
use Illuminate\Http\Request;

class TransactionController extends Controller
{
    public function index(Request $request)
    {
        $transactions = Transaction::where('user_id', $request->user()->id)
            ->orderBy('date', 'desc')
            ->get();
        return response()->json($transactions);
    }

    public function store(Request $request)
    {
        $request->validate([
            'type'        => 'required|in:entree,sortie',
            'montant'     => 'required|numeric',
            'compte'      => 'required|in:caisse,banque,clients',
            'description' => 'required|string',
            'date'        => 'required|date',
        ]);

        $transaction = Transaction::create([
            'user_id'     => $request->user()->id,
            'type'        => $request->type,
            'montant'     => $request->montant,
            'compte'      => $request->compte,
            'description' => $request->description,
            'date'        => $request->date,
        ]);

        return response()->json($transaction, 201);
    }

    public function destroy(Request $request, $id)
    {
        $transaction = Transaction::where('user_id', $request->user()->id)
            ->findOrFail($id);
        $transaction->delete();
        return response()->json(['message' => 'Supprimé']);
    }
}