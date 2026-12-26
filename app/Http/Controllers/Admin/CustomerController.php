<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Order;
use App\Models\User;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class CustomerController extends Controller
{
    public function __construct()
    {
        $this->middleware('permission:customers.view')->only(['index', 'show']);
        $this->middleware('permission:customers.manage')->only('update');
    }

    public function index(Request $request): Response
    {
        $query = User::where('account_type', 'customer')
            ->withCount('orders')
            ->withSum(['orders as total_spent' => fn ($q) => $q->whereNotIn('status', ['cancelled', 'returned'])], 'total')
            ->latest();

        if ($q = trim($request->string('q')->toString())) {
            $query->where(fn ($w) => $w->where('name', 'like', "%{$q}%")
                ->orWhere('mobile', 'like', "%{$q}%")->orWhere('email', 'like', "%{$q}%"));
        }

        return Inertia::render('Admin/Customers/Index', [
            'customers' => $query->paginate(20)->withQueryString()->through(fn (User $u) => [
                'id' => $u->id,
                'name' => $u->name,
                'mobile' => $u->mobile,
                'email' => $u->email,
                'status' => $u->status,
                'orders_count' => $u->orders_count,
                'total_spent' => (float) $u->total_spent,
                'joined' => $u->created_at->format('d M Y'),
            ]),
            'filters' => $request->only('q'),
        ]);
    }

    public function show(User $user): Response
    {
        abort_unless($user->account_type === 'customer', 404);

        $orders = Order::where('user_id', $user->id)->latest()->get();

        return Inertia::render('Admin/Customers/Show', [
            'customer' => [
                'id' => $user->id,
                'name' => $user->name,
                'mobile' => $user->mobile,
                'email' => $user->email,
                'status' => $user->status,
                'admin_notes' => $user->admin_notes,
                'joined' => $user->created_at->format('d M Y'),
                'total_spent' => (float) $orders->whereNotIn('status', ['cancelled', 'returned'])->sum('total'),
            ],
            'orders' => $orders->map(fn (Order $o) => [
                'id' => $o->id,
                'order_number' => $o->order_number,
                'total' => (float) $o->total,
                'status' => $o->status,
                'payment_status' => $o->payment_status,
                'created_at' => $o->created_at->format('d M Y'),
            ])->values(),
        ]);
    }

    public function update(Request $request, User $user): RedirectResponse
    {
        abort_unless($user->account_type === 'customer', 404);

        $data = $request->validate([
            'status' => ['required', 'in:active,suspended'],
            'admin_notes' => ['nullable', 'string', 'max:2000'],
        ]);
        $user->update($data);

        return back()->with('success', 'গ্রাহকের তথ্য আপডেট হয়েছে।');
    }
}
