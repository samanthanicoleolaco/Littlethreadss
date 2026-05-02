<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;

class EnsurePhoneIsVerified
{
    /**
     * Handle an incoming request.
     *
     * @param  \Illuminate\Http\Request  $request
     * @param  \Closure  $next
     * @return mixed
     */
    public function handle(Request $request, Closure $next)
    {
        $user = $request->user();

        if (!$user || !$user->phone_verified_at) {
            if ($request->expectsJson()) {
                return response()->json(['message' => 'Phone number not verified.'], 403);
            }

            return redirect()->route('verification');
        }

        return $next($request);
    }
}
