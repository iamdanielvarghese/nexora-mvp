'use client';

import { Check } from 'lucide-react';
import type { Appliance } from '@/types';

interface ApplianceToggleProps {
  currentAppliance: Appliance;
  onToggle: (appliance: Appliance) => void;
  acComplete: boolean;
  fanComplete: boolean;
}

export function ApplianceToggle({
  currentAppliance,
  onToggle,
  acComplete,
  fanComplete,
}: ApplianceToggleProps) {
  return (
    <div className="flex w-full flex-col gap-2 rounded-xl border bg-white p-2 shadow-sm sm:flex-row sm:gap-3">
      <button
        type="button"
        onClick={() => onToggle('ac')}
        className={`flex flex-1 items-center justify-center gap-2 rounded-lg px-4 py-3 text-sm font-medium transition-colors duration-200 ${
          currentAppliance === 'ac'
            ? 'bg-blue-600 text-white shadow-sm'
            : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
        }`}
      >
        <span className="truncate">Air Conditioner</span>
        {acComplete && (
          <Check
            className={`h-4 w-4 ${
              currentAppliance === 'ac' ? 'text-green-200' : 'text-green-500'
            }`}
          />
        )}
      </button>

      <button
        type="button"
        onClick={() => onToggle('fan')}
        className={`flex flex-1 items-center justify-center gap-2 rounded-lg px-4 py-3 text-sm font-medium transition-colors duration-200 ${
          currentAppliance === 'fan'
            ? 'bg-blue-600 text-white shadow-sm'
            : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
        }`}
      >
        <span className="truncate">Ceiling Fan</span>
        {fanComplete && (
          <Check
            className={`h-4 w-4 ${
              currentAppliance === 'fan' ? 'text-green-200' : 'text-green-500'
            }`}
          />
        )}
      </button>
    </div>
  );
}