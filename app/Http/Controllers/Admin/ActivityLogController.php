<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\ActivityLog;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class ActivityLogController extends Controller
{
    public function __construct()
    {
        $this->middleware('permission:activity.view');
    }

    public function index(Request $request): Response
    {
        $query = ActivityLog::with('user:id,name')->latest();

        if ($action = trim($request->string('action')->toString())) {
            $query->where('action', 'like', "%{$action}%");
        }

        return Inertia::render('Admin/Activity/Index', [
            'logs' => $query->paginate(50)->withQueryString()->through(fn (ActivityLog $l) => [
                'id' => $l->id,
                'user' => $l->user?->name ?? 'সিস্টেম',
                'action' => $l->action,
                'subject' => $l->subject_type ? "{$l->subject_type} #{$l->subject_id}" : null,
                'properties' => $l->properties,
                'ip' => $l->ip_address,
                'at' => $l->created_at->format('d M Y, h:i:s A'),
            ]),
            'filters' => $request->only('action'),
        ]);
    }
}
