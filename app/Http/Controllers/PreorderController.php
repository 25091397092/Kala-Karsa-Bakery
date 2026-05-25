<?php
class PreorderController extends Controller {
    public function store(Request $request, Product $product) {
        // Cek apakah produk open preorder
        abort_if(!$product->is_preorder, 422, 'Produk ini tidak dalam masa preorder.');
        abort_if($product->preorder_ends_at < now(), 422, 'Masa preorder sudah berakhir.');

        $data = $request->validate([
            'name'     => 'required|string|max:100',
            'email'    => 'required|email',
            'phone'    => 'nullable|string|max:20',
            'quantity' => 'required|integer|min:1',
        ]);

        // Cek stok preorder dengan database transaction
        DB::transaction(function () use ($product, $data) {
            $totalOrdered = Preorder::where('product_id', $product->id)
                ->whereIn('status', ['pending','confirmed'])
                ->sum('quantity');

            if ($totalOrdered + $data['quantity'] > $product->preorder_stock) {
                abort(422, 'Stok preorder tidak mencukupi.');
            }

            $preorder = Preorder::create([...$data, 'product_id' => $product->id]);

            // Kirim email notifikasi
            Mail::to($preorder->email)->send(new PreorderConfirmation($preorder));
        });

        return response()->json(['message' => 'Preorder berhasil! Cek email kamu.']);
    }

    public function stock(Product $product) {
        $ordered = Preorder::where('product_id', $product->id)
            ->whereIn('status', ['pending','confirmed'])
            ->sum('quantity');

        return response()->json([
            'preorder_stock' => $product->preorder_stock,
            'remaining'      => max(0, $product->preorder_stock - $ordered),
            'ends_at'        => $product->preorder_ends_at,
            'is_preorder'    => $product->is_preorder,
        ]);
    }
}