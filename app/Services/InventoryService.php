<?php

namespace App\Services;

use App\Models\ProductVariant;
use App\Models\StockMovement;
use Illuminate\Support\Facades\DB;
use RuntimeException;

/**
 * Single entry point for every stock change. Rows are locked with lockForUpdate()
 * so concurrent orders cannot oversell, and every change writes a StockMovement.
 */
class InventoryService
{
    public function adjust(
        ProductVariant $variant,
        int $change,
        string $type,
        ?string $referenceType = null,
        ?int $referenceId = null,
        ?string $note = null,
        ?int $userId = null,
    ): StockMovement {
        if ($change === 0) {
            throw new RuntimeException('Stock change cannot be zero.');
        }

        return DB::transaction(function () use ($variant, $change, $type, $referenceType, $referenceId, $note, $userId) {
            $locked = ProductVariant::whereKey($variant->id)->lockForUpdate()->firstOrFail();

            $newBalance = $locked->stock_quantity + $change;
            if ($newBalance < 0) {
                throw new RuntimeException("Insufficient stock for SKU {$locked->sku}. Available: {$locked->stock_quantity}.");
            }

            $locked->update(['stock_quantity' => $newBalance]);

            return StockMovement::create([
                'product_variant_id' => $locked->id,
                'type' => $type,
                'quantity_change' => $change,
                'balance_after' => $newBalance,
                'reference_type' => $referenceType,
                'reference_id' => $referenceId,
                'note' => $note,
                'created_by' => $userId,
            ]);
        });
    }
}
