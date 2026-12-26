<?php

namespace App\Services;

use App\Models\Order;
use App\Models\OrderStatusHistory;
use Illuminate\Support\Facades\DB;

class OrderStatusService
{
    /** Changes an order's status and writes an immutable history row. */
    public function transition(Order $order, string $newStatus, ?int $userId = null, ?string $note = null): Order
    {
        return DB::transaction(function () use ($order, $newStatus, $userId, $note) {
            $from = $order->status;

            if ($from === $newStatus) {
                return $order;
            }

            $order->update(['status' => $newStatus]);

            OrderStatusHistory::create([
                'order_id' => $order->id,
                'changed_by' => $userId,
                'from_status' => $from,
                'to_status' => $newStatus,
                'note' => $note,
            ]);

            return $order->refresh();
        });
    }
}
