<?php

use Illuminate\Foundation\Inspiring;
use Illuminate\Support\Facades\Artisan;
use Illuminate\Support\Facades\Schedule;

Artisan::command('inspire', function () {
    $this->comment(Inspiring::quote());
})->purpose('Display an inspiring quote');

// Daily database backup at 02:00 Dhaka time. Requires the cron entry in deploy/cron.txt.
Schedule::command('backup:database')->dailyAt('02:00')->withoutOverlapping()->onOneServer();

// Clear expired sessions and cache locks once a day.
Schedule::command('session:gc')->daily();
