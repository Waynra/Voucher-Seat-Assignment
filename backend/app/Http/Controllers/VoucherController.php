<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;

use App\Http\Requests\CheckVoucherRequest;
use App\Http\Requests\GenerateVoucherRequest;
use App\Http\Resources\VoucherResource;
use App\Models\Voucher;
use App\Services\SeatGeneratorService;
use Illuminate\Database\QueryException;
use Illuminate\Http\JsonResponse;

class VoucherController extends Controller
{
    /**
     * Check if a voucher already exists for a flight number and date.
     *
     * @param CheckVoucherRequest $request
     * @return JsonResponse
     */
    public function check(CheckVoucherRequest $request): JsonResponse
    {
        $exists = Voucher::where('flight_number', $request->flightNumber)
            ->where('flight_date', $request->date)
            ->exists();

        return response()->json(['exists' => $exists]);
    }

    /**
     * Generate 3 random unique seats and store voucher assignment.
     *
     * @param GenerateVoucherRequest $request
     * @param SeatGeneratorService $seatGenerator
     * @return VoucherResource|JsonResponse
     */
    public function generate(
        GenerateVoucherRequest $request,
        SeatGeneratorService $seatGenerator
    ): VoucherResource|JsonResponse {
        // Prevent generation if already exists (check step duplicate safeguard)
        $exists = Voucher::where('flight_number', $request->flightNumber)
            ->where('flight_date', $request->date)
            ->exists();

        if ($exists) {
            return response()->json([
                'message' => 'Vouchers have already been generated for that flight and date.'
            ], 422);
        }

        try {
            // Generate seats based on aircraft type rules
            $seats = $seatGenerator->generateSeats($request->aircraft);

            // Persist the assignment records to database
            $voucher = Voucher::create([
                'crew_name'     => $request->name,
                'crew_id'       => $request->id,
                'flight_number' => $request->flightNumber,
                'flight_date'   => $request->date,
                'aircraft_type' => $request->aircraft,
                'seat1'         => $seats[0],
                'seat2'         => $seats[1],
                'seat3'         => $seats[2],
            ]);

            return (new VoucherResource($voucher))->response()->setStatusCode(200);

        } catch (QueryException $e) {
            // Catch concurrent unique index violation at the database level
            if ($e->getCode() == '23000' || str_contains($e->getMessage(), 'UNIQUE constraint failed')) {
                return response()->json([
                    'message' => 'Vouchers have already been generated for that flight and date.'
                ], 422);
            }
            throw $e;
        }
    }
}
