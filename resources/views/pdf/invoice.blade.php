<!DOCTYPE html>
<html lang="bn">
<head>
<meta charset="utf-8">
<style>
    @font-face { font-family: "NotoBn"; font-weight: normal; src: url("{{ resource_path("fonts/NotoSansBengali.ttf") }}") format("truetype"); }
    body { font-family: "NotoBn", DejaVu Sans, sans-serif; color: #5C4632; font-size: 12px; }
    .head { border-bottom: 1px solid #E8DCC8; padding-bottom: 12px; }
    .brand { font-size: 22px; letter-spacing: 4px; }
    table { width: 100%; border-collapse: collapse; margin-top: 14px; }
    th { text-align: left; border-bottom: 1px solid #E8DCC8; padding: 6px 4px; color: #8A7560; font-weight: normal; }
    td { padding: 8px 4px; border-bottom: 1px solid #F5EFE3; }
    .right { text-align: right; }
    .totals td { border: none; }
    .grand { font-size: 14px; font-weight: bold; }
</style>
</head>
<body>
<div class="head">
    <img src="{{ public_path('assets/images/logo-horizontal.png') }}" alt="AHBORON" style="height: 44px;">
    <div>ইনভয়েস · Order: {{ $order->order_number }} · {{ $order->created_at->format('d M Y') }}</div>
</div>

<p>
    <strong>গ্রাহক:</strong> {{ $order->customer_name }}<br>
    {{ $order->mobile }}<br>
    {{ $order->full_address }}<br>
    {{ collect([$order->upazila?->name_bn, $order->district?->name_bn])->filter()->implode(', ') }}
</p>

<table>
    <thead>
        <tr><th>পণ্য</th><th>SKU</th><th>সাইজ</th><th class="right">পরিমাণ</th><th class="right">দাম</th><th class="right">মোট</th></tr>
    </thead>
    <tbody>
        @foreach ($order->items as $item)
        <tr>
            <td>{{ $item->product_name }}</td>
            <td>{{ $item->sku }}</td>
            <td>{{ $item->size ?? '—' }}</td>
            <td class="right">{{ $item->quantity }}</td>
            <td class="right">৳{{ number_format($item->unit_price, 2) }}</td>
            <td class="right">৳{{ number_format($item->line_total, 2) }}</td>
        </tr>
        @endforeach
    </tbody>
</table>

<table class="totals" style="width: 40%; margin-left: auto; margin-top: 16px;">
    <tr><td>সাবটোটাল</td><td class="right">৳{{ number_format($order->subtotal, 2) }}</td></tr>
    @if ($order->discount > 0)
    <tr><td>ছাড়</td><td class="right">-৳{{ number_format($order->discount, 2) }}</td></tr>
    @endif
    <tr><td>ডেলিভারি চার্জ</td><td class="right">৳{{ number_format($order->delivery_charge, 2) }}</td></tr>
    <tr class="grand"><td>মোট</td><td class="right">৳{{ number_format($order->total, 2) }}</td></tr>
</table>

<p style="margin-top: 24px; color: #8A7560;">পেমেন্ট পদ্ধতি: {{ $order->payment_method }} · পেমেন্ট স্ট্যাটাস: {{ $order->payment_status }}</p>
</body>
</html>
