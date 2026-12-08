<?php

namespace App\Http\Controllers;

use App\Support\Activity;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;

class PaymentMethodController extends Controller
{
    // The store's non-cash methods
    public static function forStore(int $sid)
    {
        return DB::table('payment_methods')->where('store_id', $sid)->orderBy('payment_method_id')
            ->get(['payment_method_id as id', 'method_key as key', 'label', 'qr']);
    }

    private function owner(Request $r): int
    {
        abort_unless($r->user()->hasPerm('team'), 403, 'Only the store owner can change payment methods');
        abort_unless($r->user()->store_id, 403, 'This account is not part of a store');

        return $r->user()->store_id;
    }

    private function find(int $sid, $id)
    {
        $q = DB::table('payment_methods')->where('payment_method_id', $id)->where('store_id', $sid);
        abort_unless((clone $q)->exists(), 404, 'Payment method not found');

        return $q;
    }

    public function index(Request $r)
    {
        abort_unless($r->user()->store_id, 403, 'This account is not part of a store');

        return self::forStore($r->user()->store_id);
    }

    public function store(Request $r)
    {
        $sid = $this->owner($r);
        $label = trim($r->validate(['label' => 'required|string|max:20'])['label']);
        $key = Str::slug($label);
        abort_if($key === '' || $key === 'cash', 422, 'Enter a different name');
        $added = DB::table('payment_methods')->insertOrIgnore(['store_id' => $sid, 'method_key' => $key, 'label' => $label]);
        abort_unless($added, 422, 'That payment method already exists');
        Activity::log($sid, 'settings', "Added payment method $label");

        return self::forStore($sid);
    }

    public function update(Request $r, $id)
    {
        $sid = $this->owner($r);
        $v = $r->validate(['qr' => ['present', 'nullable', 'string', 'max:900000', 'starts_with:data:image/jpeg;base64,']]);
        $q = $this->find($sid, $id);
        $label = (clone $q)->value('label');
        $q->update(['qr' => $v['qr']]);
        Activity::log($sid, 'settings', ($v['qr'] ? 'Updated' : 'Removed')." the $label QR code");

        return self::forStore($sid);
    }

    public function destroy(Request $r, $id)
    {
        $sid = $this->owner($r);
        $q = $this->find($sid, $id);
        $label = (clone $q)->value('label');
        $q->delete();
        Activity::log($sid, 'settings', "Deleted payment method $label");

        return self::forStore($sid);
    }
}