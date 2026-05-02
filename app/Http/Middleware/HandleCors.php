<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;

class HandleCors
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
        $response = $next($request);
        $config = config('cors');

        $response->headers->set('Access-Control-Allow-Origin', $config['allowed_origins'][0] ?? '*');
        $response->headers->set('Access-Control-Allow-Methods', implode(', ', $config['allowed_methods'] ?? ['*']));
        $response->headers->set('Access-Control-Allow-Headers', implode(', ', $config['allowed_headers'] ?? ['*']));

        if ($config['supports_credentials'] ?? false) {
            $response->headers->set('Access-Control-Allow-Credentials', 'true');
        }

        return $response;
    }
}
