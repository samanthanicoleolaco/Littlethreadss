<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\User;
use Illuminate\Http\Request;

class UserController extends Controller
{
    public function index()
    {
        // Return only customers, latest first
        $customers = User::where('role', 'customer')
            ->latest()
            ->paginate(20);

        return response()->json($customers);
    }
}
