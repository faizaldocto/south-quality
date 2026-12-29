"use client";

import { useState } from "react";
import { ArrowDown, ArrowUp, Plus, Trash2 } from "lucide-react";

interface OptionRow {
  id: string;
  value: string;
  label: string;
  isActive: boolean;
  sortOrder: number;
}

interface QuestionRow {
  id: string;
  key: string;
  title: string;
  subtitle: string | null;
  type: string;
  isRequired: boolean;
  isActive: boolean;
  sortOrder: number;
  options: OptionRow[];
}

export function SwingQuestionnaireManager({
  initialQuestions,
}: {
  initialQuestions: QuestionRow[];
}) {
  const [questions, setQuestions] = useState(initialQuestions);
  const [newTitle, setNewTitle] = useState("");
  const [newType, setNewType] = useState("SINGLE_SELECT");
  const [newOptionText, setNewOptionText] = useState<Record<string, string>>({});

  async function addQuestion(e: React.FormEvent) {
    e.preventDefault();
    if (!newTitle.trim()) return;
    const res = await fetch("/api/admin/swing-finder/questions", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ title: newTitle, type: newType }),
    });
    if (res.ok) {
      const data = await res.json();
      setQuestions((prev) => [...prev, data.question]);
      setNewTitle("");
    }
  }

  async function updateQuestion(id: string, patch: Partial<QuestionRow>) {
    setQuestions((prev) => prev.map((q) => (q.id === id ? { ...q, ...patch } : q)));
    await fetch("/api/admin/swing-finder/questions", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, ...patch }),
    });
  }

  async function deleteQuestion(id: string) {
    if (!window.confirm("Delete this question?")) return;
    setQuestions((prev) => prev.filter((q) => q.id !== id));
    await fetch(`/api/admin/swing-finder/questions?id=${encodeURIComponent(id)}`, {
      method: "DELETE",
    });
  }

  async function moveQuestion(idx: number, dir: -1 | 1) {
    const targetIdx = idx + dir;
    if (targetIdx < 0 || targetIdx >= questions.length) return;
    const copy = [...questions];
    const [moved] = copy.splice(idx, 1);
    copy.splice(targetIdx, 0, moved);
    const reordered = copy.map((q, i) => ({ ...q, sortOrder: i + 1 }));
    setQuestions(reordered);

    await Promise.all([
      fetch("/api/admin/swing-finder/questions", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: reordered[idx].id, sortOrder: reordered[idx].sortOrder }),
      }),
      fetch("/api/admin/swing-finder/questions", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: reordered[targetIdx].id,
          sortOrder: reordered[targetIdx].sortOrder,
        }),
      }),
    ]);
  }

  async function toggleOption(questionId: string, optionId: string, isActive: boolean) {
    setQuestions((prev) =>
      prev.map((q) =>
        q.id === questionId
          ? {
              ...q,
              options: q.options.map((o) =>
                o.id === optionId ? { ...o, isActive } : o
              ),
            }
          : q
      )
    );
    await fetch("/api/admin/swing-finder/questions", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ target: "option", optionId, isActive }),
    });
  }

  async function addOption(questionId: string) {
    const label = (newOptionText[questionId] || "").trim();
    if (!label) return;
    const res = await fetch("/api/admin/swing-finder/questions", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ target: "addOption", questionId, label }),
    });
    if (res.ok) {
      const data = await res.json();
      setQuestions((prev) =>
        prev.map((q) =>
          q.id === questionId ? { ...q, options: [...q.options, data.option] } : q
        )
      );
      setNewOptionText((prev) => ({ ...prev, [questionId]: "" }));
    }
  }

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold text-[#203B29]">
          Smart Recommendations — Questionnaire
        </h1>
        <p className="text-sm text-[#77736B] mt-1">
          Add, reorder, enable/disable questions and options for the &ldquo;Find Your Perfect Swing&rdquo; wizard.
        </p>
      </div>

      {/* Add Question */}
      <form
        onSubmit={addQuestion}
        className="bg-white rounded-xl border border-[#E5D9C9] p-5 flex flex-col sm:flex-row gap-3 items-stretch sm:items-end"
      >
        <div className="flex-1">
          <label className="block text-xs font-medium text-[#5B564E] mb-1">
            New Question Title
          </label>
          <input
            type="text"
            value={newTitle}
            onChange={(e) => setNewTitle(e.target.value)}
            placeholder="e.g. Do you prefer a cushioned seat?"
            className="w-full border border-[#E5D9C9] rounded-lg px-3.5 py-2 text-sm"
          />
        </div>
        <div>
          <label className="block text-xs font-medium text-[#5B564E] mb-1">Type</label>
          <select
            value={newType}
            onChange={(e) => setNewType(e.target.value)}
            className="border border-[#E5D9C9] rounded-lg px-3 py-2 text-sm"
          >
            <option value="SINGLE_SELECT">Single Select</option>
            <option value="MULTI_SELECT">Multi Select</option>
            <option value="TEXT">Free Text</option>
          </select>
        </div>
        <button
          type="submit"
          className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-lg bg-[#203B29] hover:bg-[#172C1E] text-white text-sm font-medium cursor-pointer"
        >
          <Plus size={15} /> Add Question
        </button>
      </form>

      {/* Questions List */}
      <div className="space-y-4">
        {questions.map((q, idx) => (
          <div
            key={q.id}
            className="bg-white rounded-xl border border-[#E5D9C9] p-5 space-y-3 shadow-xs"
          >
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <span className="text-xs font-mono px-2 py-0.5 rounded bg-[#EFE3D3] text-[#203B29] font-semibold">
                  #{idx + 1} · {q.key}
                </span>
                <span className="text-xs px-2 py-0.5 rounded bg-ivory-100 text-[#5B564E]">
                  {q.type}
                </span>
              </div>

              <div className="flex items-center gap-3 text-xs">
                <label className="inline-flex items-center gap-1.5 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={q.isRequired}
                    onChange={(e) => updateQuestion(q.id, { isRequired: e.target.checked })}
                    className="accent-[#203B29]"
                  />
                  Required
                </label>
                <label className="inline-flex items-center gap-1.5 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={q.isActive}
                    onChange={(e) => updateQuestion(q.id, { isActive: e.target.checked })}
                    className="accent-[#203B29]"
                  />
                  Active
                </label>
                <button
                  type="button"
                  onClick={() => moveQuestion(idx, -1)}
                  disabled={idx === 0}
                  className="p-1 rounded border border-[#E5D9C9] disabled:opacity-40 cursor-pointer"
                  aria-label="Move up"
                >
                  <ArrowUp size={13} />
                </button>
                <button
                  type="button"
                  onClick={() => moveQuestion(idx, 1)}
                  disabled={idx === questions.length - 1}
                  className="p-1 rounded border border-[#E5D9C9] disabled:opacity-40 cursor-pointer"
                  aria-label="Move down"
                >
                  <ArrowDown size={13} />
                </button>
                <button
                  type="button"
                  onClick={() => deleteQuestion(q.id)}
                  className="p-1 text-red-600 hover:text-red-800 cursor-pointer"
                  aria-label="Delete question"
                >
                  <Trash2 size={14} />
                </button>
              </div>
            </div>

            <input
              type="text"
              value={q.title}
              onChange={(e) =>
                setQuestions((prev) =>
                  prev.map((x) => (x.id === q.id ? { ...x, title: e.target.value } : x))
                )
              }
              onBlur={(e) => updateQuestion(q.id, { title: e.target.value })}
              className="w-full font-display text-lg font-semibold text-[#203B29] border border-transparent hover:border-[#E5D9C9] focus:border-[#203B29] rounded px-2 py-1 focus:outline-none"
            />

            {q.type !== "BUDGET" && q.type !== "TEXT" && (
              <div className="pt-2 border-t border-[#EFE3D3] space-y-2">
                <div className="flex flex-wrap gap-2">
                  {q.options.map((opt) => (
                    <label
                      key={opt.id}
                      className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full border text-xs cursor-pointer ${
                        opt.isActive
                          ? "bg-[#FAF6F0] border-[#D9B78D] text-[#203B29]"
                          : "bg-gray-100 border-gray-200 text-gray-400 line-through"
                      }`}
                    >
                      <input
                        type="checkbox"
                        checked={opt.isActive}
                        onChange={(e) => toggleOption(q.id, opt.id, e.target.checked)}
                        className="accent-[#203B29]"
                      />
                      {opt.label}
                    </label>
                  ))}
                </div>
                <div className="flex gap-2 max-w-sm pt-1">
                  <input
                    type="text"
                    value={newOptionText[q.id] || ""}
                    onChange={(e) =>
                      setNewOptionText((prev) => ({ ...prev, [q.id]: e.target.value }))
                    }
                    placeholder="Add option label..."
                    className="flex-1 border border-[#E5D9C9] rounded-lg px-2.5 py-1 text-xs"
                  />
                  <button
                    type="button"
                    onClick={() => addOption(q.id)}
                    className="px-3 py-1 rounded-lg bg-[#EFE3D3] hover:bg-[#E5D3BC] text-xs font-semibold text-[#203B29] cursor-pointer"
                  >
                    + Option
                  </button>
                </div>
              </div>
            )}

            {q.type === "BUDGET" && (
              <p className="text-xs text-[#77736B]">
                Budget options are dynamically generated from active swing prices in the catalog.
              </p>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
