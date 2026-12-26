<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class ContactMessage extends Model
{
    protected $fillable = ['name', 'mobile', 'email', 'type', 'order_id', 'body', 'status'];
}
