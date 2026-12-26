<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Order;
use App\Models\Payment;
use App\Models\Refund;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;
use Inertia\Response;

class PaymentController extends Controller
{
    public function __construct()
    {
        $this->middleware('permission:payments.view')->only('index');
        $this->middleware('permission:payments.manage')->only('refund');
    }

    public function index(Request $request): Response
    {
        $query = Payment::with('order:id,order_number,customer_name,payment_status')->withSum('refunds', 'amount')->latest();

        if ($status = $request->string('status')->toString()) {
            $query->where('status', $status);
        }
        if ($method = $request->string('method')->toString()) {
            $query->where('method', $method);
        }
        if ($q = trim($request->string('q')->toString())) {
            $query->where(fn ($w) => $w->where('transaction_id', 'like', "%{$q}%")
                ->orWhere('sender_number', 'like', "%{$q}%")
                ->orWhereHas('order', fn ($o) => $o->where('order_number', 'like', "%{$q}%")));
        }

        $summary = DB::table('payments')->selectRaw(
            "COALESCE(SUM(CASE WHEN status = 'verified' THEN amount END), 0) AS verified,
             COALESCE(SUM(CASE WHEN status = 'pending' THEN amount END), 0) AS pending"
        )->first();

        return Inertia::render('Admin/Payments/Index', [
            'payments' => $query->paginate(25)->withQueryString()->through(fn (Payment $p) => [
                'id' => $p->id,
                'order_id' => $p->order_id,
                'order_number' => $p->order?->order_number,
                'customer' => $p->order?->customer_name,
                'method' => $p->method,
                'amount' => (float) $p->amount,
                'transaction_id' => $p->transaction_id,
                'sender_number' => $p->sender_number,
                'status' => $p->status,
                'refunded' => (float) ($p->refunds_sum_amount ?? 0),
                'verified_at' => $p->verified_at?->format('d M Y, h:i A'),
            ]),
            'summary' => [
                'verified_total' => (float) $summary->verified,
                'pending_total' => (float) $summary->pending,
                'refunded_total' => (float) Refund::sum('amount'),
            ],
            'filters' => $request->only(['status', 'method', 'q']),
        ]);
    }

    /** Records a refund. Only verified payments can be refunded, and never more than was paid. */
    public function refund(Request $request, Payment $payment): RedirectResponse
    {
        $data = $request->validate([
            'amount' => ['required', 'numeric', 'min:0.01'],
            'reference' => ['nullable', 'string', 'max:100'],
            'reason' => ['required', 'string', 'max:300'],
        ], ['reason.required' => 'ফেরতের কারণ লিখুন।']);

        return DB::transaction(function () use ($payment, $data, $request) {
            $payment = Payment::whereKey($payment->id)->lockForUpdate()->firstOrFail();

            if ($payment->status !== 'verified') {
                return back()->with('error', 'শুধু যাচাই করা পেমেন্ট ফেরত দেওয়া যাবে।');
            }

            $alreadyRefunded = (float) Refund::where('payment_id', $payment->id)->sum('amount');
            $remaining = round((float) $payment->amount - $alreadyRefunded, 2);
            $amount = round((float) $data['amount'], 2);

            if ($amount > $remaining) {
                return back()->with('error', "সর্বোচ্চ ফেরত ৳{$remaining} দেওয়া যাবে।");
            }

            Refund::create([
                'payment_id' => $payment->id,
                'amount' => $amount,
                'reference' => $data['reference'] ?? null,
                'reason' => $data['reason'],
                'created_by' => $request->user()->id,
            ]);

            if ($amount === $remaining) {
                $payment->update(['status' => 'refunded']);
                Order::whereKey($payment->order_id)->update(['payment_status' => 'refunded']);
            }

            \App\Services\ActivityLogger::log('refund.recorded', $payment, ['amount' => $amount]);

            return back()->with('success', 'ফেরত রেকর্ড হয়েছে।');
        });
    }
}
