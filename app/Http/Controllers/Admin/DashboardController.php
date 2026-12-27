<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Order;
use App\Models\Product;
use App\Models\ProductVariant;
use App\Models\PurchaseItem;
use App\Models\Purchase;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;
use Inertia\Response;

/**
 * Every number here is a live aggregate of recorded data. Nothing is hardcoded.
 */
class DashboardController extends Controller
{
    public function __invoke(): Response
    {
        $countable = Order::whereNotIn('status', ['cancelled', 'returned']);

        $revenue = (float) (clone $countable)->sum('total');
        $netSales = (float) (clone $countable)->selectRaw('COALESCE(SUM(subtotal - discount), 0) as net')->value('net');
        $cogs = (float) DB::table('order_items')
            ->join('orders', 'orders.id', '=', 'order_items.order_id')
            ->whereNotIn('orders.status', ['cancelled', 'returned'])
            ->sum(DB::raw('order_items.unit_cost * order_items.quantity'));
        $deliveryCost = 0.0; // Courier costs are not recorded yet; shown as 0 until entered.
        $purchases = (float) Purchase::where('status', '!=', 'cancelled')->sum('total_cost');

        $todayOrders = Order::whereDate('created_at', today())->count();
        $pendingVerification = \App\Models\Payment::where('status', 'pending')->count();

        $lowStock = ProductVariant::with('product:id,name_bn,sku')
            ->whereColumn('stock_quantity', '<=', 'low_stock_threshold')
            ->orderBy('stock_quantity')->limit(10)->get()
            ->map(fn ($v) => ['sku' => $v->sku, 'name' => $v->product->name_bn, 'size' => $v->size, 'stock' => $v->stock_quantity]);

        $recent = Order::latest()->limit(8)->get(['id', 'order_number', 'customer_name', 'total', 'status', 'created_at'])
            ->map(fn ($o) => ['id' => $o->id, 'order_number' => $o->order_number, 'customer_name' => $o->customer_name,
                'total' => (float) $o->total, 'status' => $o->status, 'at' => $o->created_at->format('d M, h:i A')]);

        $since = now()->subDays(29)->startOfDay();
        $live = fn () => Order::whereNotIn('status', ['cancelled', 'returned']);
        $sum = fn (int $days) => (float) $live()->where('created_at', '>=', now()->subDays($days - 1)->startOfDay())->sum('total');
        $byDay = $live()->where('created_at', '>=', now()->subDays(13)->startOfDay())
            ->selectRaw('DATE(created_at) as d, SUM(total) as total')->groupBy('d')->pluck('total', 'd');

        return Inertia::render('Admin/Dashboard', [
            'kpi' => [
                'today' => $sum(1), 'week' => $sum(7), 'month' => $sum(30),
                'pending' => Order::where('status', 'pending')->count(),
                'delivered' => Order::where('status', 'delivered')->where('created_at', '>=', $since)->count(),
                'cancelled' => Order::where('status', 'cancelled')->where('created_at', '>=', $since)->count(),
                'low' => ProductVariant::where('stock_quantity', '>', 0)->whereColumn('stock_quantity', '<=', 'low_stock_threshold')->count(),
                'out' => ProductVariant::where('stock_quantity', '<=', 0)->count(),
            ],
            'chart' => collect(range(13, 0))->map(fn ($n) => [
                'day' => now()->subDays($n)->format('d M'),
                'total' => (float) ($byDay[now()->subDays($n)->toDateString()] ?? 0),
            ])->values(),
            'top' => DB::table('order_items')->join('orders', 'orders.id', '=', 'order_items.order_id')
                ->whereNotIn('orders.status', ['cancelled', 'returned'])->where('orders.created_at', '>=', $since)
                ->selectRaw('order_items.product_name as name, SUM(order_items.quantity) as units, SUM(order_items.line_total) as revenue')
                ->groupBy('order_items.product_name')->orderByDesc('revenue')->limit(5)->get(),
            'stats' => [
                'total_revenue' => round($revenue, 2),
                'total_orders' => (clone $countable)->count(),
                'orders_today' => $todayOrders,
                'pending_verification' => $pendingVerification,
                'purchase_costs' => round($purchases, 2),
                'cogs' => round($cogs, 2),
                'delivery_costs' => $deliveryCost,
                'net_sales' => round($netSales, 2),
                'estimated_profit' => round($netSales - $cogs - $deliveryCost, 2),
                'active_products' => Product::where('status', 'active')->count(),
            ],
            'low_stock' => $lowStock,
            'recent_orders' => $recent,
        ]);
    }
}
