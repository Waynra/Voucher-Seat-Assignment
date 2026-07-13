<?php

namespace App\Http\Requests;

use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;

class GenerateVoucherRequest extends FormRequest
{
    /**
     * Determine if the user is authorized to make this request.
     */
    public function authorize(): bool
    {
        return true;
    }

    /**
     * Get the validation rules that apply to the request.
     *
     * @return array<string, \Illuminate\Contracts\Validation\ValidationRule|array<mixed>|string>
     */
    public function rules(): array
    {
        return [
            'name'         => ['required', 'string'],
            'id'           => ['required', 'string'],
            'flightNumber' => ['required', 'string'],
            'date'         => ['required', 'date_format:Y-m-d'],
            'aircraft'     => ['required', 'string', 'in:ATR,Airbus 320,Boeing 737 Max'],
        ];
    }

    /**
     * Get the custom error messages for validation rules.
     *
     * @return array<string, string>
     */
    public function messages(): array
    {
        return [
            'name.required'         => 'Crew name is required.',
            'id.required'           => 'Crew ID is required.',
            'flightNumber.required' => 'Flight number is required.',
            'date.required'         => 'Flight date is required.',
            'date.date_format'      => 'Flight date must be in YYYY-MM-DD format.',
            'aircraft.required'     => 'Aircraft type is required.',
            'aircraft.in'           => 'Selected aircraft type is invalid. Choose ATR, Airbus 320, or Boeing 737 Max.',
        ];
    }
}
