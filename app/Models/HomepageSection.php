<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class HomepageSection extends Model
{
    protected $fillable = ['key', 'title_en', 'title_bn', 'config', 'sort_order', 'is_visible'];

    protected function casts(): array
    {
        return ['config' => 'array', 'is_visible' => 'boolean'];
    }
}
