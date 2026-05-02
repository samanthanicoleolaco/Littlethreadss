<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;

class EnsureProfileComplete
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

        if (!$user || !$user->name || !$user->phone || !$user->address) {
            if ($request->expectsJson()) {
                return response()->json(['message' => 'Profile is incomplete.'], 403);
            }

            return redirect()->route('home')->with('status', 'Complete your profile before checkout.');
        }

        return $next($request);
    }
}
