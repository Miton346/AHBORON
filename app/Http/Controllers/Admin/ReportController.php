<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\ProductVariant;
use App\Models\PurchaseItem;
use Illuminate\Http\Request;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\DB;
use Symfony\Component\HttpFoundation\StreamedResponse;
use Inertia\Inertia;
use Inertia\Response;

/**
 * Every figure comes from recorded orders, purchases, payments, and stock.
 * Definitions used throughout:
 *  - Net sales      = subtotal - discount (excludes delivery charge, which is passed through)
 *  - Cost of goods  = unit_cost (weighted purchase rate at time of sale) x quantity
 *  - Gross profit   = net sales - cost of goods - delivery cost (courier costs are not recorded yet, so 0)
 * Cancelled and returned orders are excluded from sales.
 */
class ReportController extends Controller
{
    private const TYPES = [
        'sales' => 'বিক্রয় (সময় অনুযায়ী)',
        'products' => 'পণ্য বিক্রয়',
        'categories' => 'ক্যাটাগরি বিক্রয়',
        'suppliers' => 'সরবরাহকারী ক্রয়',
        'inventory' => 'ইনভেন্টরি মূল্য',
        'payments' => 'পেমেন্ট ও ফেরত',
        'pnl' => 'লাভ ও ক্ষতি',
    ];

    public function __construct()
    {
        $this->middleware('permission:reports.view');
    }

    public function index(Request $request): Response|StreamedResponse
    {
        $data = $request->validate([
            'type' => ['nullable', 'in:' . implode(',', array_keys(self::TYPES))],
            'from' => ['nullable', 'date'],
            'to' => ['nullable', 'date', 'after_or_equal:from'],
            'group' => ['nullable', 'in:day,month'],
            'export' => ['nullable', 'in:csv'],
        ]);

        $type = $data['type'] ?? 'sales';
        $from = Carbon::parse($data['from'] ?? now()->startOfMonth()->toDateString())->startOfDay();
        $to = Carbon::parse($data['to'] ?? now()->toDateString())->endOfDay();
        $group = $data['group'] ?? 'day';

        $report = match ($type) {
            'sales' => $this->sales($from, $to, $group),
            'products' => $this->products($from, $to),
            'categories' => $this->categories($from, $to),
            'suppliers' => $this->suppliers($from, $to),
            'inventory' => $this->inventory(),
            'payments' => $this->payments($from, $to),
            'pnl' => $this->pnl($from, $to),
        };

        if (($data['export'] ?? null) === 'csv') {
            return $this->csv($type, $report);
        }

        return Inertia::render('Admin/Reports/Index', [
            'type' => $type,
            'types' => self::TYPES,
            'from' => $from->toDateString(),
            'to' => $to->toDateString(),
            'group' => $group,
            'report' => $report,
        ]);
    }

    private function salesBase($from, $to)
    {
        return DB::table('orders')->whereBetween('created_at', [$from, $to])
            ->whereNotIn('status', ['cancelled', 'returned']);
    }

    private function cogsFor($from, $to): float
    {
        return (float) DB::table('order_items')
            ->join('orders', 'orders.id', '=', 'order_items.order_id')
            ->whereBetween('orders.created_at', [$from, $to])
            ->whereNotIn('orders.status', ['cancelled', 'returned'])
            ->sum(DB::raw('order_items.unit_cost * order_items.quantity'));
    }

    private function sales($from, $to, string $group): array
    {
        $expr = $group === 'month' ? "DATE_FORMAT(created_at, '%Y-%m')" : 'DATE(created_at)';

        $rows = $this->salesBase($from, $to)
            ->selectRaw("{$expr} AS period, COUNT(*) AS orders, SUM(subtotal) AS gross, SUM(discount) AS discount, SUM(delivery_charge) AS delivery, SUM(total) AS revenue")
            ->groupBy('period')->orderBy('period')->get();

        $cogs = DB::table('order_items')->join('orders', 'orders.id', '=', 'order_items.order_id')
            ->whereBetween('orders.created_at', [$from, $to])->whereNotIn('orders.status', ['cancelled', 'returned'])
            ->selectRaw("{$expr} AS period, SUM(order_items.unit_cost * order_items.quantity) AS cogs")
            ->groupBy('period')->pluck('cogs', 'period');

        $body = $rows->map(function ($r) use ($cogs) {
            $net = (float) $r->gross - (float) $r->discount;
            $cost = (float) ($cogs[$r->period] ?? 0);

            return [$r->period, (int) $r->orders, $this->money($net), $this->money($cost), $this->money($net - $cost), $this->money((float) $r->revenue)];
        })->all();

        $totals = $this->sumColumns($rows, $cogs);

        return [
            'summary' => [
                ['label' => 'অর্ডার', 'value' => $totals['orders']],
                ['label' => 'নেট বিক্রয়', 'value' => $totals['net']],
                ['label' => 'পণ্যের মূল্য (COGS)', 'value' => $totals['cogs']],
                ['label' => 'আনুমানিক লাভ', 'value' => $totals['profit']],
            ],
            'headers' => ['সময়', 'অর্ডার', 'নেট বিক্রয় (৳)', 'COGS (৳)', 'লাভ (৳)', 'মোট পরিশোধযোগ্য (৳)'],
            'rows' => $body,
        ];
    }

    private function sumColumns($rows, $cogs): array
    {
        $orders = (int) $rows->sum('orders');
        $net = (float) $rows->sum(fn ($r) => (float) $r->gross - (float) $r->discount);
        $cost = (float) $cogs->sum();

        return ['orders' => $orders, 'net' => $this->money($net), 'cogs' => $this->money($cost), 'profit' => $this->money($net - $cost)];
    }

    private function products($from, $to): array
    {
        $rows = DB::table('order_items')->join('orders', 'orders.id', '=', 'order_items.order_id')
            ->whereBetween('orders.created_at', [$from, $to])->whereNotIn('orders.status', ['cancelled', 'returned'])
            ->groupBy('order_items.sku', 'order_items.product_name')
            ->selectRaw('order_items.sku, order_items.product_name, SUM(order_items.quantity) qty, SUM(order_items.line_total) revenue, SUM(order_items.unit_cost * order_items.quantity) cost')
            ->orderByDesc('revenue')->limit(200)->get();

        return [
            'summary' => [
                ['label' => 'পণ্য সংখ্যা', 'value' => $rows->count()],
                ['label' => 'বিক্রিত ইউনিট', 'value' => (int) $rows->sum('qty')],
            ],
            'headers' => ['পণ্য', 'SKU', 'বিক্রিত ইউনিট', 'বিক্রয় (৳)', 'COGS (৳)', 'লাভ (৳)'],
            'rows' => $rows->map(fn ($r) => [$r->product_name, $r->sku, (int) $r->qty, $this->money($r->revenue), $this->money($r->cost), $this->money($r->revenue - $r->cost)])->all(),
        ];
    }

    private function categories($from, $to): array
    {
        $rows = DB::table('order_items')->join('orders', 'orders.id', '=', 'order_items.order_id')
            ->join('products', 'products.id', '=', 'order_items.product_id')
            ->join('categories', 'categories.id', '=', 'products.category_id')
            ->whereBetween('orders.created_at', [$from, $to])->whereNotIn('orders.status', ['cancelled', 'returned'])
            ->groupBy('categories.id', 'categories.name_bn')
            ->selectRaw('categories.name_bn, SUM(order_items.quantity) qty, SUM(order_items.line_total) revenue, SUM(order_items.unit_cost * order_items.quantity) cost')
            ->orderByDesc('revenue')->get();

        return [
            'summary' => [['label' => 'ক্যাটাগরি', 'value' => $rows->count()]],
            'headers' => ['ক্যাটাগরি', 'বিক্রিত ইউনিট', 'বিক্রয় (৳)', 'COGS (৳)', 'লাভ (৳)'],
            'rows' => $rows->map(fn ($r) => [$r->name_bn, (int) $r->qty, $this->money($r->revenue), $this->money($r->cost), $this->money($r->revenue - $r->cost)])->all(),
        ];
    }

    private function suppliers($from, $to): array
    {
        $rows = DB::table('purchases')->join('suppliers', 'suppliers.id', '=', 'purchases.supplier_id')
            ->whereBetween('purchases.purchase_date', [$from->toDateString(), $to->toDateString()])
            ->where('purchases.status', '!=', 'cancelled')
            ->groupBy('suppliers.id', 'suppliers.supplier_name')
            ->selectRaw('suppliers.supplier_name, COUNT(*) cnt, SUM(purchases.total_cost) total, SUM(purchases.paid_amount) paid, SUM(purchases.due_amount) due')
            ->orderByDesc('total')->get();

        return [
            'summary' => [
                ['label' => 'ক্রয় মোট', 'value' => $this->money($rows->sum('total'))],
                ['label' => 'বকেয়া', 'value' => $this->money($rows->sum('due'))],
            ],
            'headers' => ['সরবরাহকারী', 'ক্রয় সংখ্যা', 'মোট (৳)', 'পরিশোধিত (৳)', 'বকেয়া (৳)'],
            'rows' => $rows->map(fn ($r) => [$r->supplier_name, (int) $r->cnt, $this->money($r->total), $this->money($r->paid), $this->money($r->due)])->all(),
        ];
    }

    /** Stock value uses each variant's average received purchase rate. Variants with no purchase rate are valued at 0 and flagged. */
    private function inventory(): array
    {
        $avg = PurchaseItem::where('received_quantity', '>', 0)->groupBy('product_variant_id')
            ->selectRaw('product_variant_id, AVG(rate) rate')->pluck('rate', 'product_variant_id');

        $variants = ProductVariant::with('product:id,name_bn')->orderBy('stock_quantity', 'asc')->get();
        $value = 0.0;
        $rows = $variants->map(function ($v) use ($avg, &$value) {
            $rate = (float) ($avg[$v->id] ?? 0);
            $line = $rate * $v->stock_quantity;
            $value += $line;

            return [$v->product->name_bn, $v->sku, $v->size ?? '—', (int) $v->stock_quantity, $this->money($rate), $this->money($line)];
        })->all();

        return [
            'summary' => [
                ['label' => 'মোট স্টক মূল্য (ক্রয়মূল্যে)', 'value' => $this->money($value)],
                ['label' => 'মোট ইউনিট', 'value' => (int) $variants->sum('stock_quantity')],
            ],
            'headers' => ['পণ্য', 'SKU', 'সাইজ', 'স্টক', 'গড় ক্রয় দর (৳)', 'মূল্য (৳)'],
            'rows' => $rows,
        ];
    }

    private function payments($from, $to): array
    {
        $rows = DB::table('payments')->whereBetween('created_at', [$from, $to])
            ->groupBy('method', 'status')
            ->selectRaw('method, status, COUNT(*) cnt, SUM(amount) amount')
            ->orderBy('method')->get();

        $refunds = (float) DB::table('refunds')->whereBetween('created_at', [$from, $to])->sum('amount');

        return [
            'summary' => [['label' => 'ফেরত মোট', 'value' => $this->money($refunds)]],
            'headers' => ['পদ্ধতি', 'স্ট্যাটাস', 'সংখ্যা', 'মোট (৳)'],
            'rows' => $rows->map(fn ($r) => [$r->method, $r->status, (int) $r->cnt, $this->money($r->amount)])->all(),
        ];
    }

    private function pnl($from, $to): array
    {
        $sales = $this->salesBase($from, $to)->selectRaw('COALESCE(SUM(subtotal - discount),0) net, COALESCE(SUM(delivery_charge),0) delivery')->first();
        $cogs = $this->cogsFor($from, $to);
        $refunds = (float) DB::table('refunds')->whereBetween('created_at', [$from, $to])->sum('amount');
        $purchases = (float) DB::table('purchases')->whereBetween('purchase_date', [$from->toDateString(), $to->toDateString()])
            ->where('status', '!=', 'cancelled')->sum('total_cost');
        $gross = (float) $sales->net - $cogs;

        $lines = [
            ['নেট বিক্রয়', $this->money($sales->net)],
            ['ডেলিভারি চার্জ আয় (হিসাবের বাইরে)', $this->money($sales->delivery)],
            ['বাদ: পণ্যের মূল্য (COGS)', $this->money(-$cogs)],
            ['বাদ: কুরিয়ার খরচ (এখনো রেকর্ড হয়নি)', 0],
            ['বাদ: রিফান্ড (এই সময়ে)', $this->money(-$refunds)],
            ['মোট লাভ', $this->money($gross - $refunds)],
        ];

        return [
            'summary' => [
                ['label' => 'মোট লাভ', 'value' => $this->money($gross - $refunds)],
                ['label' => 'ক্রয় খরচ (ক্যাশ ভিত্তিক, তথ্যমূলক)', 'value' => $this->money($purchases)],
            ],
            'headers' => ['বিবরণ', 'পরিমাণ (৳)'],
            'rows' => $lines,
        ];
    }

    private function csv(string $type, array $report): StreamedResponse
    {
        $filename = "ahboron-{$type}-" . now()->format('Ymd-His') . '.csv';

        return response()->streamDownload(function () use ($report) {
            $out = fopen('php://output', 'w');
            fwrite($out, "\xEF\xBB\xBF"); // UTF-8 BOM so Excel shows Bangla text correctly
            fputcsv($out, $report['headers']);
            foreach ($report['rows'] as $row) {
                fputcsv($out, $row);
            }
            fclose($out);
        }, $filename, ['Content-Type' => 'text/csv; charset=UTF-8']);
    }

    private function money($value): float
    {
        return round((float) $value, 2);
    }
}
