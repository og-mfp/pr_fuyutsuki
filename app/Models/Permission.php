<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;
use Illuminate\Support\Facades\Config;

class Permission extends Model
{
    protected $fillable = ['name', 'slug', 'description'];

    /** @return list<string> */
    public static function catalogSlugs(): array
    {
        $slugs = [];
        foreach (Config::array('permissions') as $entries) {
            if (! is_array($entries)) {
                continue;
            }
            foreach ($entries as $slug) {
                if (is_string($slug)) {
                    $slugs[] = $slug;
                }
            }
        }

        return $slugs;
    }

    /** @return BelongsToMany<Group, $this> */
    public function groups(): BelongsToMany
    {
        return $this->belongsToMany(Group::class);
    }
}
