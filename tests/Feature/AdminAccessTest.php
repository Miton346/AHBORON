<?php

namespace Tests\Feature;

use App\Models\User;
use Database\Seeders\RoleAndPermissionSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class AdminAccessTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        $this->seed(RoleAndPermissionSeeder::class);
    }

    public function test_guest_is_redirected_away_from_admin(): void
    {
        $this->get('/admin')->assertRedirect('/login');
    }

    public function test_customer_cannot_open_admin(): void
    {
        $customer = User::factory()->create(['account_type' => 'customer']);

        $this->actingAs($customer)->get('/admin')->assertForbidden();
    }

    public function test_staff_without_permission_cannot_manage_staff(): void
    {
        $staff = User::factory()->create(['account_type' => 'staff']);
        $staff->assignRole('staff');

        $this->actingAs($staff)->get('/admin/staff')->assertForbidden();
    }

    public function test_super_admin_can_open_reports(): void
    {
        $admin = User::factory()->create(['account_type' => 'staff']);
        $admin->assignRole('super-admin');

        $this->actingAs($admin)->get('/admin/reports')->assertOk();
    }
}
