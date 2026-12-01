<?php

namespace App\Finance;

use Illuminate\Database\Eloquent\Model;
use Spatie\Activitylog\LogOptions;
use Spatie\Activitylog\Traits\LogsActivity;

class Entry extends Model
{
    use LogsActivity;

    public function getActivitylogOptions(): LogOptions
    {
        return LogOptions::defaults()->useLogName('finance')
            ->logOnly(['type', 'date', 'description', 'amount_cents'])->logOnlyDirty()->dontSubmitEmptyLogs();
    }

    protected $table = 'finance_entries';

    protected $fillable = ['type', 'date', 'description', 'amount_cents'];
}
