<?php

namespace App\Services;

use InvalidArgumentException;

class SeatGeneratorService
{
    /**
     * Get valid seat configuration based on aircraft type.
     *
     * @param string $aircraftType
     * @return array
     */
    public function getSeatConfig(string $aircraftType): array
    {
        $normalized = strtolower(trim($aircraftType));

        if ($normalized === 'atr') {
            return [
                'rows' => 18,
                'seats' => ['A', 'C', 'D', 'F']
            ];
        } elseif ($normalized === 'airbus 320' || $normalized === 'boeing 737 max') {
            return [
                'rows' => 32,
                'seats' => ['A', 'B', 'C', 'D', 'E', 'F']
            ];
        }

        throw new InvalidArgumentException("Unknown aircraft type: {$aircraftType}");
    }

    /**
     * Generate unique random seats.
     *
     * @param string $aircraftType
     * @param int $count
     * @return array
     */
    public function generateSeats(string $aircraftType, int $count = 3): array
    {
        $config = $this->getSeatConfig($aircraftType);
        $allSeats = [];

        for ($row = 1; $row <= $config['rows']; $row++) {
            foreach ($config['seats'] as $seatChar) {
                $allSeats[] = $row . $seatChar;
            }
        }

        if (count($allSeats) < $count) {
            throw new InvalidArgumentException("Not enough seats available on this aircraft.");
        }

        // Shuffle and slice to select random seats
        shuffle($allSeats);
        $selectedSeats = array_slice($allSeats, 0, $count);

        // Sort the seats for user-friendly presentation (e.g. 1A, 3C, 14F)
        usort($selectedSeats, function ($a, $b) {
            $rowA = (int)filter_var($a, FILTER_SANITIZE_NUMBER_INT);
            $rowB = (int)filter_var($b, FILTER_SANITIZE_NUMBER_INT);

            if ($rowA === $rowB) {
                return substr($a, -1) <=> substr($b, -1);
            }

            return $rowA <=> $rowB;
        });

        return $selectedSeats;
    }
}
