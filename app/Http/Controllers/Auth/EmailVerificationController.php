<?php

namespace App\Http\Controllers\Auth;

use App\Http\Controllers\Controller;
use App\Models\EmailVerification;
use App\Notifications\SendEmailVerificationCode;
use Illuminate\Http\Request;

class EmailVerificationController extends Controller
{
    public function notice()
    {
        return redirect()->route('verification');
    }

    public function verify(Request $request)
    {
        $request->validate([
            'code' => ['required', 'digits:6'],
        ]);

        $user = $request->user();
        $record = EmailVerification::where('user_id', $user->id)->first();

        if (!$record || $record->code !== $request->input('code')) {
            return back()->withErrors(['code' => 'Invalid verification code.']);
        }

        if ($record->expires_at->isPast()) {
            return back()->withErrors(['code' => 'Verification code expired.']);
        }

        $record->update(['verified_at' => now()]);
        $user->forceFill(['email_verified_at' => now()])->save();

        return redirect('/');
    }

    public function resend(Request $request)
    {
        $user = $request->user();
        $code = str_pad((string) random_int(0, 999999), 6, '0', STR_PAD_LEFT);

        EmailVerification::updateOrCreate(
            ['user_id' => $user->id],
            ['code' => $code, 'expires_at' => now()->addMinutes(10), 'verified_at' => null]
        );

        $user->notify(new SendEmailVerificationCode($code));

        return back()->with('status', 'Verification code resent.');
    }
}
