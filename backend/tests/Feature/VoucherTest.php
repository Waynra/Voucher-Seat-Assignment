<?php

namespace Tests\Feature;

use App\Models\Voucher;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class VoucherTest extends TestCase
{
    use RefreshDatabase;

    /**
     * Test POST /api/check endpoint returns existence state correctly.
     */
    public function test_check_endpoint_returns_existence_correctly(): void
    {
        // 1. Initially check should return exists => false
        $response = $this->postJson('/api/check', [
            'flightNumber' => 'GA102',
            'date' => '2025-07-12'
        ]);

        $response->assertStatus(200)
            ->assertJson(['exists' => false]);

        // 2. Insert a voucher manually
        Voucher::create([
            'crew_name' => 'Sarah',
            'crew_id' => '98123',
            'flight_number' => 'GA102',
            'flight_date' => '2025-07-12',
            'aircraft_type' => 'Airbus 320',
            'seat1' => '3A',
            'seat2' => '4B',
            'seat3' => '5C'
        ]);

        // 3. Check again, should return exists => true
        $response = $this->postJson('/api/check', [
            'flightNumber' => 'GA102',
            'date' => '2025-07-12'
        ]);

        $response->assertStatus(200)
            ->assertJson(['exists' => true]);
    }

    /**
     * Test POST /api/generate allocates 3 unique seats and persists assignment.
     */
    public function test_generate_endpoint_creates_voucher_and_allocates_valid_seats(): void
    {
        $response = $this->postJson('/api/generate', [
            'name' => 'Sarah',
            'id' => '98123',
            'flightNumber' => 'ID102',
            'date' => '2025-07-12',
            'aircraft' => 'Airbus 320'
        ]);

        // Verify response structure
        $response->assertStatus(200)
            ->assertJsonStructure([
                'success',
                'seats'
            ])
            ->assertJson(['success' => true]);

        $seats = $response->json('seats');
        $this->assertCount(3, $seats);
        $this->assertCount(3, array_unique($seats)); // Seats are unique

        // Verify database persistence
        $this->assertDatabaseHas('vouchers', [
            'crew_name' => 'Sarah',
            'crew_id' => '98123',
            'flight_number' => 'ID102',
            'flight_date' => '2025-07-12',
            'aircraft_type' => 'Airbus 320',
            'seat1' => $seats[0],
            'seat2' => $seats[1],
            'seat3' => $seats[2]
        ]);

        // Verify seats fit Airbus 320 rules (Rows 1-32, Seats A-F)
        foreach ($seats as $seat) {
            $this->assertMatchesRegularExpression('/^([1-9]|[1-2][0-9]|3[0-2])[A-F]$/', $seat);
        }
    }

    /**
     * Test POST /api/generate enforces ATR seat map limits.
     */
    public function test_generate_endpoint_enforces_atr_layout_rules(): void
    {
        $response = $this->postJson('/api/generate', [
            'name' => 'John',
            'id' => '11223',
            'flightNumber' => 'GA402',
            'date' => '2025-08-20',
            'aircraft' => 'ATR'
        ]);

        $response->assertStatus(200);
        $seats = $response->json('seats');

        // Verify seats fit ATR rules (Rows 1-18, Seats A, C, D, F)
        foreach ($seats as $seat) {
            // Row number must be 1 to 18
            $this->assertMatchesRegularExpression('/^([1-9]|1[0-8])[ACDF]$/', $seat);
            // Must NOT contain B or E
            $this->assertNotContains(substr($seat, -1), ['B', 'E']);
        }
    }

    /**
     * Test POST /api/generate prevents duplicate allocations.
     */
    public function test_prevent_duplicate_voucher_generation_for_same_flight_and_date(): void
    {
        // 1. First generation succeeds
        $response1 = $this->postJson('/api/generate', [
            'name' => 'Sarah',
            'id' => '98123',
            'flightNumber' => 'GA102',
            'date' => '2025-07-12',
            'aircraft' => 'Airbus 320'
        ]);
        $response1->assertStatus(200);

        // 2. Second generation with same flight number and date fails
        $response2 = $this->postJson('/api/generate', [
            'name' => 'Dave',
            'id' => '54321',
            'flightNumber' => 'GA102', // Same
            'date' => '2025-07-12',       // Same
            'aircraft' => 'Boeing 737 Max'
        ]);

        $response2->assertStatus(422)
            ->assertJson([
                'message' => 'Vouchers have already been generated for that flight and date.'
            ]);
    }

    /**
     * Test custom validation rules and messages.
     */
    public function test_validation_errors_for_missing_fields_and_invalid_date(): void
    {
        $response = $this->postJson('/api/generate', [
            'name' => '',
            'id' => '',
            'flightNumber' => '',
            'date' => '12-07-2025', // wrong format (should be Y-m-d)
            'aircraft' => 'Invalid Heli'
        ]);

        $response->assertStatus(422)
            ->assertJsonValidationErrors([
                'name',
                'id',
                'flightNumber',
                'date',
                'aircraft'
            ]);

        $errors = $response->json('errors');
        $this->assertEquals('Crew name is required.', $errors['name'][0]);
        $this->assertEquals('Crew ID is required.', $errors['id'][0]);
        $this->assertEquals('Flight date must be in YYYY-MM-DD format.', $errors['date'][0]);
        $this->assertEquals('Selected aircraft type is invalid. Choose ATR, Airbus 320, or Boeing 737 Max.', $errors['aircraft'][0]);
    }
}
