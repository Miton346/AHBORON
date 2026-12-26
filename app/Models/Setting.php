<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Facades\Cache;

class Setting extends Model
{
    protected $fillable = ['group', 'key', 'value'];

    protected function casts(): array
    {
        return ['value' => 'array'];
    }

    /** Reads a setting from cache, falling back to the default when it is missing. */
    public static function getValue(string $key, mixed $default = null): mixed
    {
        return Cache::remember("setting.{$key}", 3600, function () use ($key, $default) {
            $row = static::where('key', $key)->first();

            return $row ? ($row->value['v'] ?? $default) : $default;
        });
    }

    public static function putValue(string $key, mixed $value, string $group = 'general'): void
    {
        static::updateOrCreate(['key' => $key], ['group' => $group, 'value' => ['v' => $value]]);
        Cache::forget("setting.{$key}");
    }
}
