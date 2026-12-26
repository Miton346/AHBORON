<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\HomepageSection;
use App\Services\StorefrontCache;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class HomepageController extends Controller
{
    public function __construct()
    {
        $this->middleware('permission:website.view')->only('index');
        $this->middleware('permission:website.manage')->except('index');
    }

    public function index(): Response
    {
        return Inertia::render('Admin/Homepage/Index', [
            'sections' => HomepageSection::orderBy('sort_order')->get(['id', 'key', 'title_en', 'title_bn', 'sort_order', 'is_visible']),
        ]);
    }

    /** Saves visibility, titles, and order in one request. Keys are fixed; only layout changes. */
    public function update(Request $request): RedirectResponse
    {
        $data = $request->validate([
            'sections' => ['required', 'array', 'min:1', 'max:20'],
            'sections.*.id' => ['required', 'integer', 'exists:homepage_sections,id'],
            'sections.*.title_bn' => ['nullable', 'string', 'max:150'],
            'sections.*.is_visible' => ['required', 'boolean'],
            'sections.*.sort_order' => ['required', 'integer', 'min:1', 'max:999'],
        ]);

        foreach ($data['sections'] as $row) {
            HomepageSection::whereKey($row['id'])->update([
                'title_bn' => $row['title_bn'] ?? null,
                'is_visible' => $row['is_visible'],
                'sort_order' => $row['sort_order'],
            ]);
        }

        StorefrontCache::flush();

        return back()->with('success', 'হোমপেজের লেআউট সংরক্ষণ হয়েছে।');
    }
}
