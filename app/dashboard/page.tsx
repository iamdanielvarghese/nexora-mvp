"use client";

import { useState, useMemo } from 'react';

import { ApplianceToggle } from '@/components/ApplianceToggle';
import { ChatInterface } from '@/components/ChatInterface';
import { RecommendationCard } from '@/components/RecommendationCard';
import { SavingsChart } from '@/components/SavingsChart';
import {
  estimateAcAnnualKWh,
  estimateFanAnnualKWh,
  annualToDailySeries,
  annualToMonthlySeries,
  monthlyRupeesFromMonthlyKwh,
  KSEB_RATE_NUMERIC,
} from '@/lib/energyEstimates';
import {
  getTopRecommendationsFromCatalog,
  type RecommendedProduct,
} from '@/lib/productRecommendations';
import type { Appliance } from '@/types';

type DashboardTab = 'chat' | 'graphs' | 'recommendations';

/** AC audit fields from chat JSON (see lib/prompt.ts AC_SYSTEM_PROMPT). */
interface AcAuditInput {
  uses_ac_during_kseb_peak_6_10: boolean;
  capacity_ton: number;
  current_star_rating: number | string;
  ac_type: 'window' | 'split';
  usage_hours_per_day: number;
}

interface FanAuditInput {
  usage_hours_per_day: number;
  current_star_rating: number | string | 'unknown';
  fan_type: string;
}

interface AuditResult {
  appliance: 'ac' | 'fan';
  input: AcAuditInput | FanAuditInput;
  recommendations: {
    model: string;
    savings_rupees: number;
    savings_kwh: number;
    payback_months: number;
    amazon_link: string | null;
    flipkart_link: string | null;
  }[];
  notes: string;
}

export default function DashboardPage() {
  const [currentAppliance, setCurrentAppliance] = useState<Appliance>('ac');
  const [activeTab, setActiveTab] = useState<DashboardTab>('chat');
  const [acAudit, setAcAudit] = useState<AuditResult | null>(null);
  const [fanAudit, setFanAudit] = useState<AuditResult | null>(null);

  const isCurrentChatComplete = useMemo(() => {
    return currentAppliance === 'ac' ? acAudit !== null : fanAudit !== null;
  }, [acAudit, fanAudit, currentAppliance]);

  const currentAudit = currentAppliance === 'ac' ? acAudit : fanAudit;

  const selectedRecommendations: RecommendedProduct[] = useMemo(() => {
    if (!currentAudit) return [];
    return getTopRecommendationsFromCatalog(currentAudit.appliance, currentAudit.input);
  }, [currentAudit]);

  const chartModel = useMemo(() => {
    if (!currentAudit || selectedRecommendations.length === 0) return null;
    const top = selectedRecommendations[0];
    const app = currentAudit.appliance;

    let currentAnnual: number;
    if (app === 'ac') {
      const i = currentAudit.input as AcAuditInput;
      currentAnnual = estimateAcAnnualKWh({
        capacity_ton: Number(i.capacity_ton) || 1.5,
        current_star_rating: i.current_star_rating,
        ac_type: i.ac_type === 'window' ? 'window' : 'split',
        usage_hours_per_day: Number(i.usage_hours_per_day) || 8,
      });
    } else {
      const i = currentAudit.input as FanAuditInput;
      currentAnnual = estimateFanAnnualKWh({
        usage_hours_per_day: Number(i.usage_hours_per_day) || 8,
        current_star_rating: i.current_star_rating,
      });
    }

    const recommendedAnnual = Math.max(0, currentAnnual - top.savingsKwhYear);
    const savingsKwhYear = Math.max(0, currentAnnual - recommendedAnnual);
    const savingsRupeesYear = Math.round(savingsKwhYear * KSEB_RATE_NUMERIC);

    return {
      currentAnnual,
      recommendedAnnual,
      savingsKwhYear,
      savingsRupeesYear,
      dailyCurrent: annualToDailySeries(currentAnnual),
      dailyRecommended: annualToDailySeries(recommendedAnnual),
      monthlyCurrentCost: monthlyRupeesFromMonthlyKwh(
        annualToMonthlySeries(currentAnnual, app),
      ),
      monthlyRecommendedCost: monthlyRupeesFromMonthlyKwh(
        annualToMonthlySeries(recommendedAnnual, app),
      ),
    };
  }, [currentAudit, selectedRecommendations]);

  return (
    <div className="min-h-screen bg-gradient-to-b from-emerald-50 via-white to-emerald-50">
      <div className="mx-auto flex min-h-screen w-full max-w-5xl flex-col gap-4 px-4 py-6 sm:px-6">
        <header className="flex flex-col gap-3">
          <div>
            <h1 className="text-2xl font-semibold tracking-tight text-gray-900">
              Dashboard
            </h1>
            <p className="mt-1 text-sm text-gray-600">
              Complete short chats to unlock graphs and recommendations.
            </p>
          </div>

          <ApplianceToggle
            currentAppliance={currentAppliance}
            onToggle={(next) => setCurrentAppliance(next)}
            acComplete={acAudit !== null}
            fanComplete={fanAudit !== null}
          />

          <div className="flex w-full flex-wrap gap-2 rounded-xl border bg-white p-2 shadow-sm">
            <button
              type="button"
              onClick={() => setActiveTab('chat')}
              className={`flex-1 rounded-lg px-4 py-2 text-sm font-semibold transition-colors ${
                activeTab === 'chat'
                  ? 'bg-blue-600 text-white'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              Chat
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('graphs')}
              className={`flex-1 rounded-lg px-4 py-2 text-sm font-semibold transition-colors ${
                activeTab === 'graphs'
                  ? 'bg-blue-600 text-white'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              Graphs
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('recommendations')}
              className={`flex-1 rounded-lg px-4 py-2 text-sm font-semibold transition-colors ${
                activeTab === 'recommendations'
                  ? 'bg-blue-600 text-white'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              Recommendations
            </button>
          </div>
        </header>

        <section className="flex-1">
          {activeTab === 'chat' && (
            <div className="h-[calc(100vh-220px)] min-h-[420px]">
              <ChatInterface
                appliance={currentAppliance}
                onAuditComplete={(_, result) => {
                  const parsed = result as unknown as AuditResult;
                  if (parsed.appliance === 'ac') {
                    setAcAudit(parsed);
                  } else if (parsed.appliance === 'fan') {
                    setFanAudit(parsed);
                  }
                }}
              />
              <div className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-xl border bg-white p-3 text-sm text-gray-700 shadow-sm">
                <div>
                  Status:{' '}
                  <span className="font-semibold">
                    {isCurrentChatComplete ? 'Complete' : 'In progress'}
                  </span>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'graphs' && (
            <div className="flex h-full min-h-[420px] items-center justify-center rounded-2xl border bg-white p-6 shadow-sm">
              {currentAudit && chartModel ? (
                <div className="flex w-full flex-col gap-4">
                  <div className="rounded-lg bg-emerald-50 p-4 text-left">
                    <h2 className="text-sm font-semibold text-emerald-800">
                      Estimated yearly savings (aligned with charts)
                    </h2>
                    <p className="mt-1 text-2xl font-bold text-emerald-900">
                      ₹{chartModel.savingsRupeesYear.toLocaleString('en-IN')}
                    </p>
                    <p className="mt-1 text-xs text-emerald-700">
                      ~{chartModel.savingsKwhYear} kWh saved per year vs your current setup using
                      your chat answers + the selected top catalog recommendation.
                    </p>
                    <p className="mt-2 text-xs text-emerald-600/90">
                      Current setup ~{chartModel.currentAnnual} kWh/yr → with top pick ~
                      {chartModel.recommendedAnnual} kWh/yr (reference ₹{KSEB_RATE_NUMERIC}/kWh).
                    </p>
                  </div>

                  <SavingsChart
                    title="Estimated daily kWh — current setup vs top recommendation"
                    currentData={chartModel.dailyCurrent}
                    recommendedData={chartModel.dailyRecommended}
                    chartType="daily-kwh"
                  />

                  <SavingsChart
                    title="Estimated monthly electricity cost (₹) — same comparison"
                    currentData={chartModel.monthlyCurrentCost}
                    recommendedData={chartModel.monthlyRecommendedCost}
                    chartType="monthly-cost"
                  />
                </div>
              ) : currentAudit && !chartModel ? (
                <div className="max-w-md text-center text-sm text-gray-600">
                  Could not match a better catalog appliance for this input yet.
                </div>
              ) : (
                <div className="max-w-md text-center">
                  <div className="text-lg font-semibold text-gray-900">
                    Complete the chat to unlock graphs
                  </div>
                  <p className="mt-2 text-sm text-gray-600">
                    We’ll visualize your estimated consumption and savings after
                    the {currentAppliance === 'ac' ? 'AC' : 'fan'} chat is done.
                  </p>
                </div>
              )}
            </div>
          )}

          {activeTab === 'recommendations' && (
            <div className="flex h-full min-h-[420px] items-start justify-center rounded-2xl border bg-white p-6 shadow-sm">
              {currentAudit ? (
                <div className="flex w-full flex-col gap-4">
                  <p className="text-sm text-gray-600 text-left">
                    {currentAudit.notes}
                  </p>
                  <p className="text-xs text-gray-500">
                    These are curated in-app recommendations picked from our appliance catalog
                    based on your usage input.
                  </p>
                  <div className="grid w-full gap-4 md:grid-cols-2">
                    {selectedRecommendations.length > 0 ? (
                      selectedRecommendations.map((rec, index) => (
                        <RecommendationCard
                          key={rec.model + index}
                          model={rec.model}
                          starRating={rec.starRating}
                          price={rec.priceInr}
                          savingsPerYear={rec.savingsRupeesYear}
                          kwhSaved={rec.savingsKwhYear}
                          amazonLink={rec.amazonLink}
                          flipkartLink={rec.flipkartLink}
                          isTopPick={index === 0}
                        />
                      ))
                    ) : (
                      <div className="text-sm text-gray-600">
                        No curated recommendation matched yet. Try refining AC type, tonnage, and
                        usage hours in chat.
                      </div>
                    )}
                  </div>
                </div>
              ) : (
                <div className="max-w-md text-center">
                  <div className="text-lg font-semibold text-gray-900">
                    Complete the chat to unlock recommendations
                  </div>
                  <p className="mt-2 text-sm text-gray-600">
                    Once the {currentAppliance === 'ac' ? 'AC' : 'fan'} chat is
                    complete, we’ll show top picks with payback estimates.
                  </p>
                </div>
              )}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}

