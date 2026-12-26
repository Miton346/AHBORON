<?php

namespace App\Services;

use App\Models\Purchase;
use App\Models\PurchaseItem;
use Illuminate\Support\Facades\DB;
use RuntimeException;

class PurchaseService
{
    public function __construct(private InventoryService $inventory) {}

    /**
     * Receives stock for a purchase. Only the quantity not yet received is added,
     * so a purchase can never be counted twice.
     *
     * @param  array<int, int>  $receiveQuantities  purchase_item_id => quantity to receive now
     */
    public function receive(Purchase $purchase, array $receiveQuantities, ?int $userId = null): void
    {
        DB::transaction(function () use ($purchase, $receiveQuantities, $userId) {
            $purchase = Purchase::whereKey($purchase->id)->lockForUpdate()->firstOrFail();

            if ($purchase->status === 'cancelled') {
                throw new RuntimeException('A cancelled purchase cannot be received.');
            }

            foreach ($receiveQuantities as $itemId => $qty) {
                $qty = (int) $qty;
                if ($qty <= 0) {
                    continue;
                }

                /** @var PurchaseItem $item */
                $item = PurchaseItem::where('purchase_id', $purchase->id)->whereKey($itemId)->lockForUpdate()->firstOrFail();

                $remaining = $item->quantity - $item->received_quantity;
                if ($qty > $remaining) {
                    throw new RuntimeException("Only {$remaining} units remain to receive for this item.");
                }

                $this->inventory->adjust(
                    $item->variant,
                    $qty,
                    'purchase_in',
                    Purchase::class,
                    $purchase->id,
                    "Received against {$purchase->invoice_number}",
                    $userId,
                );

                $item->increment('received_quantity', $qty);
            }

            $allReceived = $purchase->items()->whereColumn('received_quantity', '<', 'quantity')->doesntExist();

            $purchase->update([
                'status' => $allReceived ? 'received' : 'ordered',
                'received_at' => $allReceived ? now() : $purchase->received_at,
            ]);
        });
    }
}
