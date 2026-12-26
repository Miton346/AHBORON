<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\User;
use App\Services\ActivityLogger;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Validation\Rules\Password;
use Inertia\Inertia;
use Inertia\Response;
use Spatie\Permission\Models\Role;

class StaffController extends Controller
{
    public function __construct()
    {
        $this->middleware('permission:staff.view')->only('index');
        $this->middleware('permission:staff.manage')->except('index');
    }

    public function index(): Response
    {
        return Inertia::render('Admin/Staff/Index', [
            'staff' => User::where('account_type', 'staff')->with('roles:id,name')->orderBy('name')->get()->map(fn (User $u) => [
                'id' => $u->id,
                'name' => $u->name,
                'email' => $u->email,
                'status' => $u->status,
                'role' => $u->getRoleNames()->first(),
                'is_self' => $u->id === auth()->id(),
            ]),
            'roles' => $this->assignableRoles(),
            'role_descriptions' => [
                'super-admin' => 'সব কিছুর উপর পূর্ণ নিয়ন্ত্রণ। শুধু সুপার অ্যাডমিন অন্য সুপার অ্যাডমিন তৈরি করতে পারেন।',
                'admin' => 'সব মডিউল পরিচালনা; স্টাফ ব্যবস্থাপনা ছাড়া।',
                'manager' => 'সব ব্যবসায়িক মডিউল; স্টাফ ও ব্যাকআপ ছাড়া।',
                'order-manager' => 'অর্ডার, পেমেন্ট, গ্রাহক ও সাপোর্ট।',
                'product-manager' => 'পণ্য, ক্যাটাগরি, ব্র্যান্ড, ব্যানার ও ওয়েবসাইট।',
                'inventory-manager' => 'ইনভেন্টরি, সরবরাহকারী ও ক্রয়।',
                'staff' => 'অর্ডার ও পণ্য শুধু দেখতে পারেন।',
            ],
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        $data = $request->validate([
            'name' => ['required', 'string', 'max:120'],
            'email' => ['required', 'email', 'max:150', 'unique:users,email'],
            'password' => ['required', Password::min(12)->letters()->numbers()],
            'role' => ['required', 'in:' . implode(',', $this->assignableRoles())],
        ]);

        $user = User::create([
            'name' => $data['name'],
            'email' => $data['email'],
            'password' => Hash::make($data['password']),
            'account_type' => 'staff',
            'status' => 'active',
        ]);
        $user->syncRoles([$data['role']]);

        ActivityLogger::log('staff.created', $user, ['role' => $data['role']]);

        return back()->with('success', 'স্টাফ অ্যাকাউন্ট তৈরি হয়েছে।');
    }

    public function update(Request $request, User $user): RedirectResponse
    {
        abort_unless($user->account_type === 'staff', 404);

        if ($user->id === $request->user()->id) {
            return back()->with('error', 'নিজের রোল বা স্ট্যাটাস নিজে পরিবর্তন করা যাবে না।');
        }
        if ($user->hasRole('super-admin') && ! $request->user()->hasRole('super-admin')) {
            return back()->with('error', 'সুপার অ্যাডমিনের অ্যাকাউন্ট শুধু সুপার অ্যাডমিন পরিবর্তন করতে পারেন।');
        }

        $data = $request->validate([
            'role' => ['required', 'in:' . implode(',', $this->assignableRoles())],
            'status' => ['required', 'in:active,suspended'],
        ]);

        if ($data['role'] === 'super-admin' && ! $request->user()->hasRole('super-admin')) {
            return back()->with('error', 'সুপার অ্যাডমিন রোল শুধু সুপার অ্যাডমিন দিতে পারেন।');
        }

        $user->update(['status' => $data['status']]);
        $user->syncRoles([$data['role']]);

        ActivityLogger::log('staff.updated', $user, ['role' => $data['role'], 'status' => $data['status']]);

        return back()->with('success', 'স্টাফের তথ্য আপডেট হয়েছে।');
    }

    private function assignableRoles(): array
    {
        $roles = config('shop.roles');
        if (! auth()->user()?->hasRole('super-admin')) {
            $roles = array_values(array_diff($roles, ['super-admin']));
        }

        return $roles;
    }
}
