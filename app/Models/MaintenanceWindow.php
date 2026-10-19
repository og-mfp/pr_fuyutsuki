<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Support\Carbon;

/** @property Carbon $scheduled_start_at @property Carbon $scheduled_end_at @property Carbon|null $started_at @property Carbon|null $ended_at */
#[Fillable(['title', 'type', 'reason', 'public_message', 'scheduled_start_at', 'scheduled_end_at', 'status', 'created_by', 'started_by', 'completed_by', 'deployment_ref', 'operator_notes', 'published', 'started_at', 'ended_at'])]
class MaintenanceWindow extends Model
{
    protected function casts(): array
    {
        return ['scheduled_start_at' => 'immutable_datetime', 'scheduled_end_at' => 'immutable_datetime', 'started_at' => 'immutable_datetime', 'ended_at' => 'immutable_datetime', 'published' => 'boolean'];
    }

    public function creator(): BelongsTo
    {
        return $this->belongsTo(User::class, 'created_by');
    }

    public function starter(): BelongsTo
    {
        return $this->belongsTo(User::class, 'started_by');
    }

    public function completer(): BelongsTo
    {
        return $this->belongsTo(User::class, 'completed_by');
    }
}
