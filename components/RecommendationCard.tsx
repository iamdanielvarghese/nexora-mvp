'use client';

import { Star } from 'lucide-react';

interface RecommendationCardProps {
  model: string;
  starRating: 1 | 2 | 3 | 4 | 5;
  price: number; // INR
  savingsPerYear: number; // INR
  kwhSaved: number;
  amazonLink: string | null;
  flipkartLink: string | null;
  isTopPick: boolean;
  /** Marketplace search URL used instead of a direct product link. */
  amazonIsSearch?: boolean;
  flipkartIsSearch?: boolean;
}

function formatINR(value: number) {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(value);
}

export function RecommendationCard({
  model,
  starRating,
  price,
  savingsPerYear,
  kwhSaved,
  amazonLink,
  flipkartLink,
  isTopPick,
  amazonIsSearch = false,
  flipkartIsSearch = false,
}: RecommendationCardProps) {
  return (
    <div className="relative w-full rounded-2xl border bg-white p-5 shadow-sm transition-shadow duration-200 hover:shadow-md">
      {isTopPick && (
        <div className="absolute right-4 top-4 rounded-full bg-amber-100 px-3 py-1 text-xs font-semibold text-amber-900">
          Top Pick 🏆
        </div>
      )}

      <div className="mb-3 flex flex-wrap items-center gap-2">
        <div className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2.5 py-1 text-xs font-semibold text-amber-800">
          {Array.from({ length: 5 }).map((_, i) => (
            <Star
              key={i}
              className={`h-3.5 w-3.5 ${
                i < starRating ? 'fill-amber-400 text-amber-400' : 'text-amber-200'
              }`}
            />
          ))}
          <span className="ml-1">{starRating} Star</span>
        </div>
      </div>

      <h3 className="text-base font-semibold text-gray-900 sm:text-lg">
        {model}
      </h3>

      <div className="mt-2 grid grid-cols-1 gap-2 sm:grid-cols-2">
        <div className="rounded-xl bg-gray-50 p-3">
          <div className="text-xs text-gray-500">Price</div>
          <div className="text-sm font-semibold text-gray-900">
            {formatINR(price)}
          </div>
        </div>

        <div className="rounded-xl bg-emerald-50 p-3">
          <div className="text-xs text-emerald-700">Estimated savings / year</div>
          <div className="text-sm font-bold text-emerald-700">
            {formatINR(savingsPerYear)}
          </div>
        </div>
      </div>

      <div className="mt-3 flex flex-wrap items-center gap-2 text-sm text-gray-700">
        <span className="rounded-full bg-gray-100 px-2.5 py-1">
          <span className="font-semibold">{kwhSaved}</span> kWh saved / year
        </span>
      </div>

      {(amazonLink || flipkartLink) && (
        <div className="mt-4 flex flex-col gap-2 sm:flex-row">
          {amazonLink && (
            <a
              href={amazonLink}
              target="_blank"
              rel="noreferrer"
              className="inline-flex flex-1 items-center justify-center rounded-xl bg-gray-900 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-black"
            >
              {amazonIsSearch ? 'Search Amazon' : 'Buy on Amazon'}
            </a>
          )}
          {flipkartLink && (
            <a
              href={flipkartLink}
              target="_blank"
              rel="noreferrer"
              className="inline-flex flex-1 items-center justify-center rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-blue-700"
            >
              {flipkartIsSearch ? 'Search Flipkart' : 'Buy on Flipkart'}
            </a>
          )}
        </div>
      )}
    </div>
  );
}

