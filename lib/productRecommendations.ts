import { KSEB_RATE_NUMERIC, estimateAcAnnualKWh, estimateFanAnnualKWh } from '@/lib/energyEstimates';

type AcType = 'window' | 'split';

interface AcAuditInput {
  uses_ac_during_kseb_peak_6_10: boolean;
  capacity_ton: number;
  current_star_rating: number | string;
  ac_type: AcType;
  usage_hours_per_day: number;
}

interface FanAuditInput {
  usage_hours_per_day: number;
  current_star_rating: number | string | 'unknown';
  fan_type: string;
}

interface AcCatalogItem {
  appliance: 'ac';
  model: string;
  starRating: 3 | 4 | 5;
  capacityTon: number;
  acType: AcType;
  priceInr: number;
  amazonLink: string | null;
  flipkartLink: string | null;
}

interface FanCatalogItem {
  appliance: 'fan';
  model: string;
  starRating: 3 | 4 | 5;
  fanType: 'ceiling';
  priceInr: number;
  amazonLink: string | null;
  flipkartLink: string | null;
}

export interface RecommendedProduct {
  model: string;
  starRating: 3 | 4 | 5;
  priceInr: number;
  savingsKwhYear: number;
  savingsRupeesYear: number;
  paybackMonths: number;
  amazonLink: string | null;
  flipkartLink: string | null;
}

const AC_CATALOG: AcCatalogItem[] = [
  {
    appliance: 'ac',
    model: 'Daikin 1.5T 5 Star Inverter Split',
    starRating: 5,
    capacityTon: 1.5,
    acType: 'split',
    priceInr: 42990,
    amazonLink:
      'https://www.amazon.in/Daikin-Inverter-Copper-Apataito-ATKM50UV16VA/dp/B0GCKCSDKM',
    flipkartLink:
      'https://www.flipkart.com/daikin-1-5-ton-5-star-split-inverter-ac-pm-2-5-filter-white/p/itm84f4a6e1680e9',
  },
  {
    appliance: 'ac',
    model: 'LG 1.5T 5 Star Dual Inverter Split',
    starRating: 5,
    capacityTon: 1.5,
    acType: 'split',
    priceInr: 44990,
    amazonLink:
      'https://www.amazon.in/LG-Convertible-Anti-Virus-Protection-TS-Q19PWZE/dp/B0CQHSCWMN',
    flipkartLink:
      'https://www.flipkart.com/lg-1-5-ton-5-star-split-ai-dual-inverter-ac-white/p/itm37bc6923044dd',
  },
  {
    appliance: 'ac',
    model: 'Blue Star 1.2T 3 Star Inverter Split',
    starRating: 3,
    capacityTon: 1.2,
    acType: 'split',
    priceInr: 36990,
    amazonLink:
      'https://www.amazon.in/Blue-Star-Convertible-Stabalizer-IA315YNU/dp/B0BN6WFT1K',
    flipkartLink: null,
  },
  {
    appliance: 'ac',
    model: 'Voltas 1.5T 3 Star Window AC',
    starRating: 3,
    capacityTon: 1.5,
    acType: 'window',
    priceInr: 32990,
    amazonLink:
      'https://www.amazon.in/Voltas-Vectra-ambient-Cooling-Condenser/dp/B0D6ZGXHW4',
    flipkartLink:
      'https://www.flipkart.com/voltas-1-5-ton-3-star-window-ac-white/p/itmf2427vdybsu7n',
  },
];

const FAN_CATALOG: FanCatalogItem[] = [
  {
    appliance: 'fan',
    model: 'Atomberg Renesa 5 Star BLDC Ceiling Fan',
    starRating: 5,
    fanType: 'ceiling',
    priceInr: 3299,
    amazonLink: 'https://www.amazon.in/atomberg-Renesa-Delivery-Indicators-Warranty/dp/B084KCJD4G',
    flipkartLink:
      'https://www.flipkart.com/atomberg-renesa-ceiling-fan-5-star-1200-mm-3-blade/p/itmb887b1fc0a61c',
  },
  {
    appliance: 'fan',
    model: 'Crompton Energion HS 5 Star BLDC',
    starRating: 5,
    fanType: 'ceiling',
    priceInr: 3099,
    amazonLink:
      'https://www.amazon.in/Crompton-Energion-1200mm-Efficient-Ceiling/dp/B09SPRC8TF',
    flipkartLink:
      'https://www.flipkart.com/crompton-energion-hs-1200-mm-bldc-motor-3-blade-ceiling-fan/p/itm0265f56ac00f6',
  },
  {
    appliance: 'fan',
    model: 'Havells Efficiencia Neo 5 Star',
    starRating: 5,
    fanType: 'ceiling',
    priceInr: 2899,
    amazonLink: 'https://www.amazon.in/Havells-1400mm-Efficiencia-Ceiling-Brown/dp/B09Q12LH75',
    flipkartLink:
      'https://www.flipkart.com/havells-efficiencia-neo-48-brown-5-star-26-watts-1200-mm-remote-mm-3-blade-ceiling-fan/p/itme089043caa254',
  },
];

function toNum(v: number | string | 'unknown', fallback: number): number {
  if (v === 'unknown') return fallback;
  const n = Number(v);
  return Number.isFinite(n) ? n : fallback;
}

function clampPositive(n: number, fallback: number): number {
  if (!Number.isFinite(n) || n <= 0) return fallback;
  return n;
}

function computePaybackMonths(price: number, annualSavingsInr: number): number {
  if (annualSavingsInr <= 0) return 999;
  return Math.max(1, Math.round((price / annualSavingsInr) * 12));
}

export function getTopRecommendationsFromCatalog(
  appliance: 'ac' | 'fan',
  input: AcAuditInput | FanAuditInput,
): RecommendedProduct[] {
  if (appliance === 'ac') {
    const acInput = input as AcAuditInput;
    const currentAnnual = estimateAcAnnualKWh({
      capacity_ton: clampPositive(toNum(acInput.capacity_ton, 1.5), 1.5),
      current_star_rating: acInput.current_star_rating,
      ac_type: acInput.ac_type === 'window' ? 'window' : 'split',
      usage_hours_per_day: clampPositive(toNum(acInput.usage_hours_per_day, 8), 8),
    });

    const scored = AC_CATALOG.map((item) => {
      const recAnnual = estimateAcAnnualKWh({
        capacity_ton: item.capacityTon,
        current_star_rating: item.starRating,
        ac_type: item.acType,
        usage_hours_per_day: clampPositive(toNum(acInput.usage_hours_per_day, 8), 8),
      });
      const savingsKwh = Math.max(0, currentAnnual - recAnnual);
      const savingsInr = Math.round(savingsKwh * KSEB_RATE_NUMERIC);
      const tonDiffPenalty = Math.abs(item.capacityTon - clampPositive(toNum(acInput.capacity_ton, 1.5), 1.5)) * 70;
      const typeBonus = item.acType === (acInput.ac_type === 'window' ? 'window' : 'split') ? 30 : 0;
      const peakBonus = acInput.uses_ac_during_kseb_peak_6_10 && item.starRating >= 5 ? 40 : 0;
      const score = savingsKwh - tonDiffPenalty + typeBonus + peakBonus;

      return {
        score,
        recommendation: {
          model: item.model,
          starRating: item.starRating,
          priceInr: item.priceInr,
          savingsKwhYear: savingsKwh,
          savingsRupeesYear: savingsInr,
          paybackMonths: computePaybackMonths(item.priceInr, savingsInr),
          amazonLink: item.amazonLink,
          flipkartLink: item.flipkartLink,
        } satisfies RecommendedProduct,
      };
    })
      .filter((x) => x.recommendation.savingsKwhYear > 0)
      .sort((a, b) => b.score - a.score);

    return scored.slice(0, 2).map((x) => x.recommendation);
  }

  const fanInput = input as FanAuditInput;
  const currentAnnual = estimateFanAnnualKWh({
    usage_hours_per_day: clampPositive(toNum(fanInput.usage_hours_per_day, 8), 8),
    current_star_rating: fanInput.current_star_rating,
  });

  const scored = FAN_CATALOG.map((item) => {
    const recAnnual = estimateFanAnnualKWh({
      usage_hours_per_day: clampPositive(toNum(fanInput.usage_hours_per_day, 8), 8),
      current_star_rating: item.starRating,
    });
    const savingsKwh = Math.max(0, currentAnnual - recAnnual);
    const savingsInr = Math.round(savingsKwh * KSEB_RATE_NUMERIC);
    const score = savingsKwh + (item.starRating >= 5 ? 25 : 0);
    return {
      score,
      recommendation: {
        model: item.model,
        starRating: item.starRating,
        priceInr: item.priceInr,
        savingsKwhYear: savingsKwh,
        savingsRupeesYear: savingsInr,
        paybackMonths: computePaybackMonths(item.priceInr, savingsInr),
        amazonLink: item.amazonLink,
        flipkartLink: item.flipkartLink,
      } satisfies RecommendedProduct,
    };
  })
    .filter((x) => x.recommendation.savingsKwhYear > 0)
    .sort((a, b) => b.score - a.score);

  return scored.slice(0, 2).map((x) => x.recommendation);
}
