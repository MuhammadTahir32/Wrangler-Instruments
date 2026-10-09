/**
 * Logistics Zones & Shipping Matrix Settings Panel
 * Wrangler Surgical Instruments · P6-09
 * Strict TypeScript: Zero `any` policy
 */

import React, { useState } from "react";
import { Truck, X, Check, MapPin } from "lucide-react";
import type { DeliveryZoneSetting } from "../admin-settings-store";

export interface DeliveryZonesSettingsPanelProps {
  zones: DeliveryZoneSetting[];
  onChange: (zones: DeliveryZoneSetting[]) => void;
}

export function DeliveryZonesSettingsPanel({
  zones,
  onChange,
}: DeliveryZonesSettingsPanelProps): React.JSX.Element {
  const [newCityInputs, setNewCityInputs] = useState<Record<string, string>>({});

  const handleUpdateZone = (
    code: string,
    updates: Partial<DeliveryZoneSetting>
  ) => {
    const updated = zones.map((z) => (z.code === code ? { ...z, ...updates } : z));
    onChange(updated);
  };

  const handleAddCity = (code: string) => {
    const cityName = (newCityInputs[code] || "").trim();
    if (!cityName) return;

    const target = zones.find((z) => z.code === code);
    if (!target || target.cities.includes(cityName)) return;

    handleUpdateZone(code, {
      cities: [...target.cities, cityName],
    });

    setNewCityInputs((prev) => ({ ...prev, [code]: "" }));
  };

  const handleRemoveCity = (code: string, cityToRemove: string) => {
    const target = zones.find((z) => z.code === code);
    if (!target) return;

    handleUpdateZone(code, {
      cities: target.cities.filter((c) => c !== cityToRemove),
    });
  };

  return (
    <div className="space-y-6">
      {/* Section Header */}
      <div className="flex items-start justify-between pb-4 border-b border-steel-200">
        <div>
          <h3 className="text-base font-bold text-ink-950 font-serif flex items-center gap-2">
            <Truck className="w-5 h-5 text-petrol-700" />
            Domestic Delivery Zones & Courier Matrix
          </h3>
          <p className="text-xs text-steel-600 mt-1">
            Configure courier fees, free shipping qualifying thresholds, transit durations, and city coverage.
          </p>
        </div>
      </div>

      {/* Zone Cards */}
      <div className="space-y-4">
        {zones.map((zone) => (
          <div
            key={zone.code}
            className="bg-white border border-steel-200 rounded-lg p-5 space-y-4 shadow-sm"
          >
            {/* Zone Header */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-steel-100">
              <div>
                <div className="flex items-center gap-2">
                  <span className="font-mono text-xs font-bold px-2 py-0.5 bg-steel-100 text-petrol-800 rounded">
                    {zone.code}
                  </span>
                  <h4 className="text-sm font-bold text-ink-950">
                    {zone.name}
                  </h4>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <label className="flex items-center gap-2 text-xs font-medium text-steel-700 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={zone.isCodEnabled}
                    onChange={(e) =>
                      handleUpdateZone(zone.code, {
                        isCodEnabled: e.target.checked,
                      })
                    }
                    className="rounded border-steel-300 text-petrol-700 focus:ring-petrol-700"
                  />
                  <span>COD Available</span>
                </label>
              </div>
            </div>

            {/* Zone Fee Matrix */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
              <div>
                <label
                  htmlFor={`fee-${zone.code}`}
                  className="block text-[11px] font-bold uppercase text-steel-700 mb-1"
                >
                  Base Courier Fee (PKR) *
                </label>
                <div className="relative">
                  <span className="absolute left-2.5 top-2 font-mono font-bold text-steel-400">
                    Rs.
                  </span>
                  <input
                    id={`fee-${zone.code}`}
                    type="number"
                    value={zone.baseShippingFeePkr}
                    onChange={(e) =>
                      handleUpdateZone(zone.code, {
                        baseShippingFeePkr: Number(e.target.value) || 0,
                      })
                    }
                    className="w-full pl-9 pr-2.5 py-1.5 font-mono font-bold bg-white border border-steel-300 rounded text-ink-950 focus:ring-2 focus:ring-petrol-700 focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor={`threshold-${zone.code}`}
                  className="block text-[11px] font-bold uppercase text-steel-700 mb-1"
                >
                  Free Shipping Over (PKR) *
                </label>
                <div className="relative">
                  <span className="absolute left-2.5 top-2 font-mono font-bold text-steel-400">
                    Rs.
                  </span>
                  <input
                    id={`threshold-${zone.code}`}
                    type="number"
                    value={zone.freeShippingThresholdPkr}
                    onChange={(e) =>
                      handleUpdateZone(zone.code, {
                        freeShippingThresholdPkr:
                          Number(e.target.value) || 0,
                      })
                    }
                    className="w-full pl-9 pr-2.5 py-1.5 font-mono font-bold bg-white border border-steel-300 rounded text-ink-950 focus:ring-2 focus:ring-petrol-700 focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor={`lead-${zone.code}`}
                  className="block text-[11px] font-bold uppercase text-steel-700 mb-1"
                >
                  Estimated Transit Time *
                </label>
                <input
                  id={`lead-${zone.code}`}
                  type="text"
                  value={zone.estimatedDelivery}
                  onChange={(e) =>
                    handleUpdateZone(zone.code, {
                      estimatedDelivery: e.target.value,
                    })
                  }
                  placeholder="e.g. 2–3 Business Days"
                  className="w-full p-1.5 bg-white border border-steel-300 rounded text-ink-950 focus:ring-2 focus:ring-petrol-700 focus:outline-none"
                />
              </div>
            </div>

            {/* Covered Cities Chips */}
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <span className="text-[11px] font-bold uppercase text-steel-700 flex items-center gap-1.5">
                  <MapPin className="w-3.5 h-3.5 text-petrol-700" />
                  Covered Cities & Regions ({zone.cities.length})
                </span>
              </div>

              <div className="flex flex-wrap items-center gap-1.5 min-h-[38px] p-2 bg-steel-50 border border-steel-200 rounded">
                {zone.cities.map((city) => (
                  <span
                    key={city}
                    className="inline-flex items-center gap-1 px-2 py-0.5 bg-white border border-steel-300 rounded text-[11px] font-medium text-ink-950 shadow-2xs"
                  >
                    <span>{city}</span>
                    <button
                      type="button"
                      onClick={() => handleRemoveCity(zone.code, city)}
                      className="text-steel-400 hover:text-rose-600"
                      title={`Remove ${city}`}
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </span>
                ))}

                {/* Add City Input */}
                <div className="inline-flex items-center gap-1 ml-1">
                  <input
                    type="text"
                    value={newCityInputs[zone.code] || ""}
                    onChange={(e) =>
                      setNewCityInputs((prev) => ({
                        ...prev,
                        [zone.code]: e.target.value,
                      }))
                    }
                    onKeyDown={(e) => {
                      if (e.key === "Enter") {
                        e.preventDefault();
                        handleAddCity(zone.code);
                      }
                    }}
                    placeholder="+ Add city..."
                    className="text-[11px] px-2 py-0.5 bg-white border border-dashed border-steel-300 rounded w-28 focus:w-36 transition-all text-ink-950 focus:outline-none focus:border-petrol-700"
                  />
                  {(newCityInputs[zone.code] || "").trim() && (
                    <button
                      type="button"
                      onClick={() => handleAddCity(zone.code)}
                      className="p-1 bg-petrol-700 hover:bg-petrol-600 text-white rounded text-xs"
                      title="Add city"
                    >
                      <Check className="w-3 h-3" />
                    </button>
                  )}
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
