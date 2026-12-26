<?php

namespace App\Console\Commands;

use Illuminate\Console\Command;
use Symfony\Component\Process\Process;

/**
 * Dumps the MySQL database to storage/app/backups as a gzipped file.
 * Requires the mysqldump binary on the server. Keep the backup folder outside the public web root.
 * Password is passed through an environment variable, never on the command line.
 */
class BackupDatabase extends Command
{
    protected $signature = 'backup:database {--keep=14 : Number of backups to keep}';

    protected $description = 'Create a compressed database backup and remove old ones';

    public function handle(): int
    {
        $conn = config('database.connections.mysql');
        $dir = storage_path('app/backups');
        if (! is_dir($dir)) {
            mkdir($dir, 0750, true);
        }

        $file = $dir . '/ahboron-' . now()->format('Ymd-His') . '.sql.gz';

        $process = Process::fromShellCommandline(
            'mysqldump --single-transaction --no-tablespaces -h "$DB_HOST" -P "$DB_PORT" -u "$DB_USER" "$DB_NAME" | gzip > ' . escapeshellarg($file),
            null,
            [
                'DB_HOST' => $conn['host'],
                'DB_PORT' => (string) $conn['port'],
                'DB_USER' => $conn['username'],
                'DB_NAME' => $conn['database'],
                'MYSQL_PWD' => (string) $conn['password'],
            ],
            null,
            600,
        );
        $process->run();

        if (! $process->isSuccessful() || ! file_exists($file) || filesize($file) < 100) {
            @unlink($file);
            $this->error('Backup failed: ' . trim($process->getErrorOutput()));

            return self::FAILURE;
        }

        $keep = (int) $this->option('keep');
        $backups = collect(glob($dir . '/ahboron-*.sql.gz'))->sortDesc()->values();
        $backups->slice($keep)->each(fn ($old) => @unlink($old));

        $this->info("Backup created: {$file}");

        return self::SUCCESS;
    }
}
