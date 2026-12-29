"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  CheckCircle2,
  MessageCircle,
  RotateCcw,
  ShoppingBag,
  SlidersHorizontal,
  Sparkles,
  Scale,
} from "lucide-react";
import type { RecommendedSwing, SwingAnswers } from "@/services/swing-recommendation.service";

interface OptionItem {
  id: string;
  value: string;
  label: string;
  description?: string | null;
}

export interface QuestionItem {
  id: string;
  key: string;
  title: string;
  subtitle?: string | null;
  type: "SINGLE_SELECT" | "MULTI_SELECT" | "BUDGET" | "DIMENSIONS" | "TEXT";
  isRequired: boolean;
  sortOrder: number;
  conditionJson?: { dependsOnKey?: string; values?: string[]; notValues?: string[] } | null;
  options: OptionItem[];
}

interface SwingFinderWizardProps {
  isEnabled: boolean;
  questions: QuestionItem[];
}

export function SwingFinderWizard({ isEnabled, questions }: SwingFinderWizardProps) {
  const [sessionToken] = useState(() =>
    typeof crypto !== "undefined" && crypto.randomUUID
      ? crypto.randomUUID()
      : `sf-${Date.now()}`
  );
  const [answers, setAnswers] = useState<SwingAnswers>({ priorities: [] });
  const [stepIdx, setStepIdx] = useState(0);
  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState<{
    recommendations: RecommendedSwing[];
    restrictingReasons: string[];
    canRelaxBudget?: boolean;
    canRelaxStyle?: boolean;
    showMatchPercentage: boolean;
    showExplanation: boolean;
  } | null>(null);
  const [compareIds, setCompareIds] = useState<string[]>([]);
  const [addingId, setAddingId] = useState<string | null>(null);
  const [addedId, setAddedId] = useState<string | null>(null);

  // Track OPENED once
  useEffect(() => {
    if (!isEnabled) return;
    fetch("/api/swing-finder/events", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ sessionToken, eventType: "OPENED" }),
    }).catch(() => {});
  }, [isEnabled, sessionToken]);

  const visibleQuestions = useMemo(() => {
    return questions.filter((q) => {
      const cond = q.conditionJson;
      if (!cond || !cond.dependsOnKey) return true;
      const depVal = answers[cond.dependsOnKey as keyof SwingAnswers];
      if (Array.isArray(cond.values) && cond.values.length > 0) {
        return typeof depVal === "string" && cond.values.includes(depVal);
      }
      if (Array.isArray(cond.notValues) && cond.notValues.length > 0) {
        return typeof depVal === "string" && !cond.notValues.includes(depVal);
      }
      return true;
    });
  }, [questions, answers]);

  const currentQuestion = visibleQuestions[stepIdx];
  const progressPct =
    visibleQuestions.length > 0
      ? Math.round(((stepIdx + 1) / visibleQuestions.length) * 100)
      : 100;

  async function fetchRecommendations(nextAnswers: SwingAnswers) {
    setLoading(true);
    try {
      const res = await fetch("/api/swing-finder", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ sessionToken, answers: nextAnswers }),
      });
      const data = await res.json();
      setResults({
        recommendations: data.recommendations ?? [],
        restrictingReasons: data.restrictingReasons ?? [],
        canRelaxBudget: data.canRelaxBudget,
        canRelaxStyle: data.canRelaxStyle,
        showMatchPercentage: data.showMatchPercentage ?? true,
        showExplanation: data.showExplanation ?? true,
      });
    } finally {
      setLoading(false);
    }
  }

  function handleSelectSingle(key: string, value: string) {
    if (stepIdx === 0) {
      fetch("/api/swing-finder/events", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ sessionToken, eventType: "STARTED" }),
      }).catch(() => {});
    }
    const next = { ...answers, [key]: value };
    setAnswers(next);
  }

  function handleToggleMulti(value: string) {
    const prev = answers.priorities ?? [];
    const next = prev.includes(value)
      ? prev.filter((v) => v !== value)
      : [...prev, value];
    setAnswers({ ...answers, priorities: next });
  }

  function canProceed(): boolean {
    if (!currentQuestion) return true;
    if (!currentQuestion.isRequired) return true;
    const val = answers[currentQuestion.key as keyof SwingAnswers];
    if (currentQuestion.type === "MULTI_SELECT") {
      return Array.isArray(val) && val.length > 0;
    }
    return typeof val === "string" && val.length > 0;
  }

  async function handleNext() {
    if (stepIdx < visibleQuestions.length - 1) {
      setStepIdx((i) => i + 1);
    } else {
      await fetchRecommendations(answers);
    }
  }

  function handleBack() {
    if (results) {
      setResults(null);
      return;
    }
    if (stepIdx > 0) setStepIdx((i) => i - 1);
  }

  function handleRestart() {
    setAnswers({ priorities: [] });
    setStepIdx(0);
    setResults(null);
    setCompareIds([]);
  }

  async function handleAddToCart(productId: string) {
    setAddingId(productId);
    try {
      const res = await fetch("/api/cart", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ productId, quantity: 1 }),
      });
      if (res.ok) {
        setAddedId(productId);
        setTimeout(() => setAddedId(null), 2000);
        fetch("/api/swing-finder/events", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ sessionToken, eventType: "ADD_TO_CART", productId }),
        }).catch(() => {});
      }
    } finally {
      setAddingId(null);
    }
  }

  function trackClick(productId: string) {
    fetch("/api/swing-finder/events", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ sessionToken, eventType: "PRODUCT_CLICK", productId }),
    }).catch(() => {});
  }

  function toggleCompare(productId: string) {
    setCompareIds((prev) => {
      if (prev.includes(productId)) return prev.filter((id) => id !== productId);
      if (prev.length >= 3) return [...prev.slice(1), productId];
      return [...prev, productId];
    });
  }

  if (!isEnabled) {
    return (
      <div className="max-w-xl mx-auto bg-white rounded-2xl border border-cane-100 p-8 text-center space-y-4">
        <h2 className="font-playfair text-2xl font-bold text-forest-800">
          Swing Finder is temporarily unavailable
        </h2>
        <p className="text-sm text-cane-600">
          Browse our full collection of handcrafted cane swings directly.
        </p>
        <Link
          href="/products?category=swings"
          className="inline-block bg-forest-700 text-white px-6 py-3 rounded-xl font-semibold text-sm"
        >
          View All Swings
        </Link>
      </div>
    );
  }

  // ── RESULTS VIEW ──
  if (results) {
    const comparedProducts = results.recommendations.filter((r) =>
      compareIds.includes(r.id)
    );

    return (
      <div className="space-y-8">
        {/* Heading */}
        <div className="text-center max-w-2xl mx-auto space-y-2">
          <div className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-[#EFE3D3] text-forest-800 text-xs font-semibold">
            <Sparkles size={13} className="text-[#B88753]" />
            Personalized Recommendations
          </div>
          <h1 className="font-playfair text-3xl sm:text-4xl font-bold text-forest-800">
            Your Perfect Swing Awaits.
          </h1>
          <p className="text-sm sm:text-base text-cane-600">
            Based on your preferences, here are the swings we recommend.
          </p>
        </div>

        {/* Preference Summary Bar */}
        <div className="bg-white rounded-2xl border border-cane-100 p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-xs">
          <div className="flex flex-wrap gap-2 text-xs">
            {answers.location && (
              <span className="px-3 py-1 rounded-full bg-ivory-100 text-cane-800 font-medium">
                Placement: {answers.location.replaceAll("_", " ")}
              </span>
            )}
            {answers.swingType && (
              <span className="px-3 py-1 rounded-full bg-ivory-100 text-cane-800 font-medium">
                Type: {answers.swingType.replaceAll("_", " ")}
              </span>
            )}
            {answers.budget && (
              <span className="px-3 py-1 rounded-full bg-ivory-100 text-cane-800 font-medium">
                Budget: {answers.budget === "ANY" ? "Any Budget" : `₹${answers.budget}`}
              </span>
            )}
            {answers.weightCapacity && answers.weightCapacity !== "NOT_SURE" && (
              <span className="px-3 py-1 rounded-full bg-ivory-100 text-cane-800 font-medium">
                Weight: {answers.weightCapacity.replaceAll("_", " ")} kg
              </span>
            )}
          </div>
          <div className="flex items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={handleBack}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-cane-200 bg-white hover:bg-ivory-100 text-xs font-semibold text-forest-800 cursor-pointer"
            >
              <SlidersHorizontal size={13} />
              Modify Preferences
            </button>
            <button
              type="button"
              onClick={handleRestart}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-cane-200 bg-white hover:bg-ivory-100 text-xs font-semibold text-cane-700 cursor-pointer"
            >
              <RotateCcw size={13} />
              Restart
            </button>
          </div>
        </div>

        {/* No Match Handling */}
        {results.recommendations.length === 0 ? (
          <div className="max-w-2xl mx-auto bg-white rounded-2xl border border-cane-100 p-8 text-center space-y-5 shadow-sm">
            <h2 className="font-playfair text-2xl font-bold text-forest-800">
              No Exact Match Found
            </h2>
            <p className="text-sm text-cane-600">
              None of our currently active swings matched every constraint you selected:
            </p>
            <ul className="text-left text-sm text-cane-700 bg-[#FAF6F0] rounded-xl p-4 space-y-1.5 border border-cane-100">
              {results.restrictingReasons.map((reason, idx) => (
                <li key={idx}>• {reason}</li>
              ))}
            </ul>

            <div className="flex flex-wrap gap-3 justify-center pt-2">
              {results.canRelaxBudget && (
                <button
                  type="button"
                  onClick={() => fetchRecommendations({ ...answers, allowRelaxBudget: true })}
                  className="px-5 py-2.5 rounded-xl bg-forest-700 hover:bg-forest-800 text-white text-sm font-semibold cursor-pointer"
                >
                  Show Nearby Budget Alternatives
                </button>
              )}
              {results.canRelaxStyle && (
                <button
                  type="button"
                  onClick={() => fetchRecommendations({ ...answers, allowRelaxStyle: true })}
                  className="px-5 py-2.5 rounded-xl bg-[#B88753] hover:bg-[#9A6E3E] text-white text-sm font-semibold cursor-pointer"
                >
                  Show Other Styles
                </button>
              )}
              <a
                href={`https://wa.me/919751141124?text=${encodeURIComponent(
                  `Hi! I used the Swing Finder (Location: ${answers.location || "Any"}, Budget: ${answers.budget || "Any"}, Weight: ${answers.weightCapacity || "Not sure"}). Please suggest a custom swing.`
                )}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl border-2 border-green-500 text-green-700 hover:bg-green-50 text-sm font-semibold"
              >
                <MessageCircle size={16} />
                Ask on WhatsApp
              </a>
              <button
                type="button"
                onClick={handleRestart}
                className="px-5 py-2.5 rounded-xl border border-cane-200 text-cane-800 text-sm font-semibold hover:bg-ivory-100 cursor-pointer"
              >
                Restart Questionnaire
              </button>
            </div>
          </div>
        ) : (
          <>
            {/* Recommendation Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {results.recommendations.map((item) => {
                const isComparing = compareIds.includes(item.id);
                return (
                  <div
                    key={item.id}
                    className={`bg-white rounded-2xl border-2 overflow-hidden shadow-sm flex flex-col ${
                      item.isBestMatch ? "border-[#B88753]" : "border-cane-100"
                    }`}
                  >
                    <div className="grid grid-cols-1 sm:grid-cols-12">
                      {/* Image */}
                      <Link
                        href={`/products/${item.slug}`}
                        onClick={() => trackClick(item.id)}
                        className="sm:col-span-5 relative aspect-square bg-[#F6F0E6] flex items-center justify-center p-3"
                      >
                        {item.imageUrl ? (
                          <img
                            src={item.imageUrl}
                            alt={item.name}
                            className="w-full h-full object-contain"
                          />
                        ) : (
                          <span className="text-sm text-cane-400">No Image</span>
                        )}
                        <div className="absolute top-3 left-3 flex flex-col gap-1.5">
                          {item.isBestMatch && (
                            <span className="bg-[#203B29] text-white text-[0.7rem] font-semibold px-2.5 py-0.5 rounded-full">
                              Best Match
                            </span>
                          )}
                          {results.showMatchPercentage && (
                            <span className="bg-[#EFE3D3] text-[#203B29] text-[0.7rem] font-bold px-2.5 py-0.5 rounded-full">
                              {item.matchScore}% Match
                            </span>
                          )}
                        </div>
                      </Link>

                      {/* Info */}
                      <div className="sm:col-span-7 p-5 flex flex-col justify-between space-y-3">
                        <div>
                          <Link
                            href={`/products/${item.slug}`}
                            onClick={() => trackClick(item.id)}
                            className="font-playfair text-lg font-bold text-forest-800 hover:text-[#B88753] transition-colors"
                          >
                            {item.name}
                          </Link>

                          <div className="mt-1.5 flex items-baseline gap-2">
                            <span className="text-xl font-bold text-forest-700">
                              ₹{item.currentPrice.toLocaleString("en-IN")}
                            </span>
                            {item.discountPct > 0 && (
                              <>
                                <span className="text-sm text-cane-400 line-through">
                                  ₹{item.originalPrice.toLocaleString("en-IN")}
                                </span>
                                <span className="text-xs font-semibold text-red-600">
                                  -{item.discountPct}%
                                </span>
                              </>
                            )}
                          </div>

                          {results.showExplanation && (
                            <p className="mt-2.5 text-xs text-forest-800 bg-[#FAF6F0] border border-[#E5D9C9] rounded-lg p-2.5 leading-relaxed">
                              {item.explanation}
                            </p>
                          )}

                          <dl className="mt-3 grid grid-cols-2 gap-x-3 gap-y-1.5 text-xs">
                            <div>
                              <dt className="text-cane-500">Stand Type</dt>
                              <dd className="font-medium text-cane-900">{item.standType}</dd>
                            </div>
                            <div>
                              <dt className="text-cane-500">Seating</dt>
                              <dd className="font-medium text-cane-900">
                                {item.seats ? `${item.seats} Person` : "Standard"}
                              </dd>
                            </div>
                            <div>
                              <dt className="text-cane-500">Verified Capacity</dt>
                              <dd className="font-medium text-cane-900">
                                {item.maxWeightKg ? `Up to ${item.maxWeightKg} kg` : "Ask on WhatsApp"}
                              </dd>
                            </div>
                            <div>
                              <dt className="text-cane-500">Availability</dt>
                              <dd className="font-medium text-green-700">
                                {item.inStock ? "In Stock" : "Out of Stock"}
                              </dd>
                            </div>
                            {item.dimensionsText && (
                              <div className="col-span-2">
                                <dt className="text-cane-500">Dimensions</dt>
                                <dd className="font-medium text-cane-900">{item.dimensionsText}</dd>
                              </div>
                            )}
                          </dl>
                        </div>

                        <div className="pt-2 flex flex-wrap gap-2">
                          <button
                            type="button"
                            disabled={!item.inStock || addingId === item.id}
                            onClick={() => handleAddToCart(item.id)}
                            className="flex-1 inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-lg bg-forest-700 hover:bg-forest-800 text-white text-xs font-semibold cursor-pointer disabled:opacity-50"
                          >
                            <ShoppingBag size={14} />
                            {addedId === item.id
                              ? "Added!"
                              : addingId === item.id
                                ? "Adding..."
                                : "Add to Cart"}
                          </button>

                          <Link
                            href={`/products/${item.slug}`}
                            onClick={() => trackClick(item.id)}
                            className="px-3.5 py-2 rounded-lg border border-cane-200 hover:bg-ivory-100 text-xs font-semibold text-cane-800"
                          >
                            Details
                          </Link>

                          <button
                            type="button"
                            onClick={() => toggleCompare(item.id)}
                            className={`inline-flex items-center gap-1 px-3 py-2 rounded-lg border text-xs font-semibold cursor-pointer ${
                              isComparing
                                ? "bg-[#EFE3D3] border-[#B88753] text-forest-800"
                                : "border-cane-200 text-cane-700 hover:bg-ivory-100"
                            }`}
                          >
                            <Scale size={13} />
                            {isComparing ? "Comparing" : "Compare"}
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Product Comparison Table (up to 3) */}
            {comparedProducts.length >= 2 && (
              <div className="bg-white rounded-2xl border border-cane-100 p-6 shadow-xs overflow-x-auto">
                <div className="flex items-center justify-between mb-4">
                  <h2 className="font-playfair text-xl font-bold text-forest-800">
                    Side-by-Side Comparison ({comparedProducts.length})
                  </h2>
                  <button
                    type="button"
                    onClick={() => setCompareIds([])}
                    className="text-xs text-cane-500 hover:text-forest-800 underline cursor-pointer"
                  >
                    Clear comparison
                  </button>
                </div>
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-cane-100 text-left">
                      <th className="py-2 pr-4 text-xs uppercase text-cane-500">Attribute</th>
                      {comparedProducts.map((p) => (
                        <th key={p.id} className="py-2 px-3 font-playfair text-forest-800">
                          {p.name}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-cane-100 text-xs sm:text-sm">
                    <tr>
                      <td className="py-2.5 pr-4 font-medium text-cane-600">Price</td>
                      {comparedProducts.map((p) => (
                        <td key={p.id} className="py-2.5 px-3 font-bold text-forest-700">
                          ₹{p.currentPrice.toLocaleString("en-IN")}
                        </td>
                      ))}
                    </tr>
                    <tr>
                      <td className="py-2.5 pr-4 font-medium text-cane-600">Seating Capacity</td>
                      {comparedProducts.map((p) => (
                        <td key={p.id} className="py-2.5 px-3">{p.seats ? `${p.seats} Person` : "—"}</td>
                      ))}
                    </tr>
                    <tr>
                      <td className="py-2.5 pr-4 font-medium text-cane-600">Weight Capacity</td>
                      {comparedProducts.map((p) => (
                        <td key={p.id} className="py-2.5 px-3">
                          {p.maxWeightKg ? `${p.maxWeightKg} kg (Verified)` : "Unverified"}
                        </td>
                      ))}
                    </tr>
                    <tr>
                      <td className="py-2.5 pr-4 font-medium text-cane-600">Dimensions</td>
                      {comparedProducts.map((p) => (
                        <td key={p.id} className="py-2.5 px-3">{p.dimensionsText || "—"}</td>
                      ))}
                    </tr>
                    <tr>
                      <td className="py-2.5 pr-4 font-medium text-cane-600">Stand Type</td>
                      {comparedProducts.map((p) => (
                        <td key={p.id} className="py-2.5 px-3">{p.standType}</td>
                      ))}
                    </tr>
                    <tr>
                      <td className="py-2.5 pr-4 font-medium text-cane-600">Material</td>
                      {comparedProducts.map((p) => (
                        <td key={p.id} className="py-2.5 px-3">{p.material}</td>
                      ))}
                    </tr>
                    <tr>
                      <td className="py-2.5 pr-4 font-medium text-cane-600">Installation</td>
                      {comparedProducts.map((p) => (
                        <td key={p.id} className="py-2.5 px-3">{p.installationText}</td>
                      ))}
                    </tr>
                    <tr>
                      <td className="py-2.5 pr-4 font-medium text-cane-600">Availability</td>
                      {comparedProducts.map((p) => (
                        <td key={p.id} className="py-2.5 px-3">
                          {p.inStock ? "In Stock" : "Out of Stock"}
                        </td>
                      ))}
                    </tr>
                  </tbody>
                </table>
              </div>
            )}

            {/* Bottom WhatsApp Assistance */}
            <div className="bg-[#EFECE3] border border-[#E0D9CA] rounded-2xl p-6 flex flex-col sm:flex-row items-center justify-between gap-4">
              <div>
                <h3 className="font-playfair text-lg font-bold text-forest-800">
                  Not quite what you&apos;re looking for?
                </h3>
                <p className="text-xs sm:text-sm text-cane-600">
                  Modify your preferences or chat with our artisans on WhatsApp for custom sizing.
                </p>
              </div>
              <div className="flex flex-wrap gap-2.5">
                <button
                  type="button"
                  onClick={handleBack}
                  className="px-4 py-2.5 rounded-xl border border-cane-300 bg-white text-xs font-semibold text-forest-800 cursor-pointer"
                >
                  Modify Preferences
                </button>
                <a
                  href="https://wa.me/919751141124?text=Hi!%20I%20need%20help%20choosing%20a%20cane%20swing."
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-green-600 hover:bg-green-700 text-white text-xs font-semibold"
                >
                  <MessageCircle size={15} />
                  WhatsApp Assistance
                </a>
              </div>
            </div>
          </>
        )}
      </div>
    );
  }

  // ── WIZARD STEP VIEW ──
  if (!currentQuestion) return null;

  const currentValue = answers[currentQuestion.key as keyof SwingAnswers];

  return (
    <div className="max-w-3xl mx-auto">
      {/* Progress */}
      <div className="mb-6">
        <div className="flex items-center justify-between text-xs font-medium text-cane-600 mb-2">
          <span>
            Step {stepIdx + 1} of {visibleQuestions.length}
          </span>
          <span>{progressPct}% complete</span>
        </div>
        <div className="h-2 w-full rounded-full bg-[#EFE3D3] overflow-hidden">
          <div
            className="h-full bg-[#203B29] transition-all duration-300 rounded-full"
            style={{ width: `${progressPct}%` }}
          />
        </div>
      </div>

      {/* Question Card */}
      <div className="bg-white rounded-2xl border border-[#E5D9C9] p-6 sm:p-8 shadow-sm space-y-6">
        <div>
          <h2 className="font-playfair text-2xl sm:text-3xl font-bold text-[#203B29]">
            {currentQuestion.title}
          </h2>
          {currentQuestion.subtitle && (
            <p className="text-sm text-[#77736B] mt-1.5">{currentQuestion.subtitle}</p>
          )}
        </div>

        {/* Single Select / Budget */}
        {(currentQuestion.type === "SINGLE_SELECT" ||
          currentQuestion.type === "BUDGET" ||
          currentQuestion.type === "DIMENSIONS") && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {currentQuestion.options.map((opt) => {
              const selected = currentValue === opt.value;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => handleSelectSingle(currentQuestion.key, opt.value)}
                  className={`text-left p-4 rounded-xl border-2 transition-all cursor-pointer flex items-start justify-between gap-3 ${
                    selected
                      ? "border-[#203B29] bg-[#FAF6F0]"
                      : "border-[#EFE3D3] hover:border-[#D9B78D] bg-white"
                  }`}
                >
                  <div>
                    <div className="font-semibold text-sm text-[#203B29]">
                      {opt.label}
                    </div>
                    {opt.description && (
                      <div className="text-xs text-[#77736B] mt-0.5">
                        {opt.description}
                      </div>
                    )}
                  </div>
                  {selected && (
                    <CheckCircle2 size={18} className="text-[#203B29] shrink-0 mt-0.5" />
                  )}
                </button>
              );
            })}
          </div>
        )}

        {/* Optional Dimensions Inputs */}
        {currentQuestion.type === "DIMENSIONS" && (
          <div className="pt-2 border-t border-[#EFE3D3]">
            <p className="text-xs font-semibold text-[#5E4022] mb-2.5">
              Optional Exact Available Space (in cm)
            </p>
            <div className="grid grid-cols-3 gap-3">
              <div>
                <label className="block text-[0.7rem] text-[#77736B] mb-1">Width (cm)</label>
                <input
                  type="number"
                  min={0}
                  value={answers.widthCm ?? ""}
                  onChange={(e) =>
                    setAnswers({
                      ...answers,
                      widthCm: e.target.value ? Number(e.target.value) : undefined,
                    })
                  }
                  placeholder="e.g. 120"
                  className="w-full border border-[#E5D9C9] rounded-lg px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-[0.7rem] text-[#77736B] mb-1">Depth (cm)</label>
                <input
                  type="number"
                  min={0}
                  value={answers.depthCm ?? ""}
                  onChange={(e) =>
                    setAnswers({
                      ...answers,
                      depthCm: e.target.value ? Number(e.target.value) : undefined,
                    })
                  }
                  placeholder="e.g. 100"
                  className="w-full border border-[#E5D9C9] rounded-lg px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-[0.7rem] text-[#77736B] mb-1">Height (cm)</label>
                <input
                  type="number"
                  min={0}
                  value={answers.heightCm ?? ""}
                  onChange={(e) =>
                    setAnswers({
                      ...answers,
                      heightCm: e.target.value ? Number(e.target.value) : undefined,
                    })
                  }
                  placeholder="e.g. 200"
                  className="w-full border border-[#E5D9C9] rounded-lg px-3 py-2 text-sm"
                />
              </div>
            </div>
          </div>
        )}

        {/* Multi-Select */}
        {currentQuestion.type === "MULTI_SELECT" && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {currentQuestion.options.map((opt) => {
              const selected = (answers.priorities ?? []).includes(opt.value);
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => handleToggleMulti(opt.value)}
                  className={`text-left p-3.5 rounded-xl border-2 transition-all cursor-pointer flex items-center justify-between gap-3 ${
                    selected
                      ? "border-[#203B29] bg-[#FAF6F0]"
                      : "border-[#EFE3D3] hover:border-[#D9B78D] bg-white"
                  }`}
                >
                  <span className="text-sm font-medium text-[#203B29]">{opt.label}</span>
                  <span
                    className={`w-5 h-5 rounded flex items-center justify-center border ${
                      selected
                        ? "bg-[#203B29] border-[#203B29] text-white"
                        : "border-[#D9B78D]"
                    }`}
                  >
                    {selected && <Check size={13} />}
                  </span>
                </button>
              );
            })}
          </div>
        )}

        {/* Free Text */}
        {currentQuestion.type === "TEXT" && (
          <textarea
            rows={4}
            value={answers.notes ?? ""}
            onChange={(e) => setAnswers({ ...answers, notes: e.target.value })}
            placeholder="e.g. I need a swing for my balcony, preferably with comfortable cushions..."
            className="w-full border border-[#E5D9C9] rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-[#203B29]"
          />
        )}

        {/* Navigation Buttons */}
        <div className="pt-4 border-t border-[#EFE3D3] flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={handleBack}
            disabled={stepIdx === 0}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl border border-[#E5D9C9] text-sm font-medium text-[#203B29] hover:bg-[#FAF6F0] disabled:opacity-40 cursor-pointer"
          >
            <ArrowLeft size={15} />
            Back
          </button>

          <div className="flex items-center gap-2.5">
            {!currentQuestion.isRequired && (
              <button
                type="button"
                onClick={handleNext}
                disabled={loading}
                className="px-4 py-2.5 rounded-xl text-sm font-medium text-[#77736B] hover:text-[#203B29] cursor-pointer"
              >
                Skip
              </button>
            )}
            <button
              type="button"
              onClick={handleNext}
              disabled={!canProceed() || loading}
              className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-[#203B29] hover:bg-[#172C1E] text-white text-sm font-semibold transition-colors disabled:opacity-50 cursor-pointer"
            >
              {loading
                ? "Finding Swings..."
                : stepIdx === visibleQuestions.length - 1
                  ? "Find My Perfect Swing"
                  : "Continue"}
              <ArrowRight size={15} />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
