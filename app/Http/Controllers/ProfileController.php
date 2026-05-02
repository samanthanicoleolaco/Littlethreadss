<?php

namespace App\Http\Controllers;

use App\Models\PhoneOtp;
use App\Notifications\SendPhoneOtp;
use Illuminate\Http\Request;

class ProfileController extends Controller
{
    public function edit(Request $request)
    {
        return view('profile.edit', ['user' => $request->user()]);
    }

    public function update(Request $request)
    {
        $user = $request->user();

        $data = $request->validate([
            'name' => ['required', 'string', 'max:255'],
            'phone' => ['required', 'string', 'max:20', 'unique:users,phone,'.$user->id],
            'address' => ['required', 'string', 'max:500'],
        ]);

        $phoneChanged = $data['phone'] !== $user->phone;

        $user->update($data);

        if ($phoneChanged) {
            $user->forceFill(['phone_verified_at' => null])->save();
            $code = str_pad((string) random_int(0, 999999), 6, '0', STR_PAD_LEFT);

            PhoneOtp::updateOrCreate(
                ['user_id' => $user->id],
                ['code' => $code, 'expires_at' => now()->addMinutes(10), 'verified_at' => null]
            );

            $user->notify(new SendPhoneOtp($code));

            return redirect()->route('verification');
        }

        return back()->with('status', 'Profile updated.');
    }
}
