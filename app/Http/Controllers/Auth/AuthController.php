<?php

namespace App\Http\Controllers\Auth;

use App\Http\Controllers\Controller;
use App\Models\Cart;
use App\Models\EmailVerification;
use App\Models\PhoneOtp;
use App\Models\User;
use App\Notifications\SendEmailVerificationCode;
use App\Notifications\SendPhoneOtp;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Hash;

class AuthController extends Controller
{
    public function showRegister()
    {
        return view('welcome', ['view' => 'register']);
    }

    public function register(Request $request)
    {
        $data = $request->validate([
            'name' => ['required', 'string', 'max:255'],
            'email' => ['required', 'string', 'email', 'max:255', 'unique:users,email'],
            'password' => ['required', 'string', 'min:8', 'confirmed'],
            'address' => ['required', 'string', 'max:500'],
        ]);

        $user = User::create([
            'name' => $data['name'],
            'email' => $data['email'],
            'password' => Hash::make($data['password']),
            'address' => $data['address'],
            'role' => 'buyer',
        ]);

        Cart::create(['user_id' => $user->id]);

        $emailCode = str_pad((string) random_int(0, 999999), 6, '0', STR_PAD_LEFT);
        EmailVerification::updateOrCreate(
            ['user_id' => $user->id],
            ['code' => $emailCode, 'expires_at' => now()->addMinutes(10), 'verified_at' => null]
        );

        $user->notify(new SendEmailVerificationCode($emailCode));

        Auth::login($user);

        return redirect()->route('verification');
    }

    public function showLogin()
    {
        return view('welcome', ['view' => 'login']);
    }

    public function login(Request $request)
    {
        $credentials = $request->validate([
            'email' => ['required', 'email'],
            'password' => ['required'],
        ]);

        if (!Auth::attempt($credentials, $request->boolean('remember'))) {
            return back()->withErrors(['email' => 'Invalid credentials.']);
        }

        $request->session()->regenerate();

        return redirect()->intended(route('home'));
    }

    public function logout(Request $request)
    {
        Auth::logout();
        $request->session()->invalidate();
        $request->session()->regenerateToken();

        return redirect()->route('home');
    }
}
