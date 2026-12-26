<!DOCTYPE html>
<html lang="bn">
<head>
<meta charset="utf-8">
<style>
    @font-face { font-family: "NotoBn"; font-weight: normal; src: url("{{ resource_path("fonts/NotoSansBengali.ttf") }}") format("truetype"); }
    body { font-family: "NotoBn", DejaVu Sans, sans-serif; font-size: 9px; color: #000; }
    .c { text-align: center; }
    .r { text-align: right; }
    hr { border: 0; border-top: 1px dashed #000; }
    table { width: 100%; }
    td { padding: 1px 0; vertical-align: top; }
</style>
</head>
<body>
<p class="c" style="margin: 0;"><img src="{{ public_path('assets/images/logo.png') }}" alt="AHBORON" style="height: 60px;"></p>
<p class="c" style="margin: 2px 0;">{{ $order->order_number }}</p>
<p class="c" style="margin: 2px 0;">{{ $order->created_at->format('d/m/Y h:i A') }}</p>
<hr>
<p style="margin: 2px 0;">{{ $order->customer_name }}<br>{{ $order->mobile }}</p>
<hr>
<table>
    @foreach ($order->items as $item)
    <tr>
        <td>{{ $item->product_name }} ({{ $item->size ?? '-' }}) x{{ $item->quantity }}</td>
        <td class="r">৳{{ number_format($item->line_total, 0) }}</td>
    </tr>
    @endforeach
</table>
<hr>
<table>
    <tr><td>সাবটোটাল</td><td class="r">৳{{ number_format($order->subtotal, 0) }}</td></tr>
    @if ($order->discount > 0)<tr><td>ছাড়</td><td class="r">-৳{{ number_format($order->discount, 0) }}</td></tr>@endif
    <tr><td>ডেলিভারি</td><td class="r">৳{{ number_format($order->delivery_charge, 0) }}</td></tr>
    <tr><td><strong>মোট</strong></td><td class="r"><strong>৳{{ number_format($order->total, 0) }}</strong></td></tr>
</table>
<hr>
<p class="c" style="margin: 4px 0;">ধন্যবাদ · AHBORON</p>
</body>
</html>
