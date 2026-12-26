<?php

namespace App\Http\Controllers\Frontend;

use App\Http\Controllers\Controller;
use App\Models\Product;
use App\Models\Wishlist;
use Illuminate\Http\Request;
use Illuminate\Http\RedirectResponse;

class WishlistController extends Controller
{
    /** Adds the product to the signed-in customer's wishlist, or removes it if already there. */
    public function toggle(Request $request, Product $product): RedirectResponse
    {
        $existing = Wishlist::where('user_id', $request->user()->id)->where('product_id', $product->id)->first();

        if ($existing) {
            $existing->delete();

            return back()->with('success', 'উইশলিস্ট থেকে সরানো হয়েছে।');
        }

        Wishlist::create(['user_id' => $request->user()->id, 'product_id' => $product->id]);

        return back()->with('success', 'উইশলিস্টে যোগ হয়েছে।');
    }
}
