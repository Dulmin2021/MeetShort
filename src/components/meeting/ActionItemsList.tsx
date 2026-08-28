"use client";

import { useState } from "react";
import { useLanguage } from "@/components/providers/LanguageContext";
import { ActionItem } from "@/lib/db/schema";
import {
  CheckSquare,
  Square,
  User,
  Calendar,
  Plus,
  Trash2,
  Edit2,
  Check,
} from "lucide-react";

interface ActionItemsListProps {
  actionItems: ActionItem[];
  onChange: (updatedItems: ActionItem[]) => void;
  isReadOnly?: boolean;
}

export function ActionItemsList({
  actionItems,
  onChange,
  isReadOnly = false,
}: ActionItemsListProps) {
  const { t } = useLanguage();
  const [items, setItems] = useState<ActionItem[]>(actionItems);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [newTask, setNewTask] = useState("");
  const [newOwner, setNewOwner] = useState("");
  const [newDueDate, setNewDueDate] = useState("");
  const [isAdding, setIsAdding] = useState(false);

  const toggleItem = (id: string) => {
    if (isReadOnly) return;
    const updated = items.map((item) =>
      item.id === id ? { ...item, completed: !item.completed } : item
    );
    setItems(updated);
    onChange(updated);
  };

  const deleteItem = (id: string) => {
    if (isReadOnly) return;
    const updated = items.filter((item) => item.id !== id);
    setItems(updated);
    onChange(updated);
  };

  const handleAddItem = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTask.trim()) return;

    const newItem: ActionItem = {
      id: `act_${Date.now()}`,
      task: newTask.trim(),
      owner: newOwner.trim() || undefined,
      dueDate: newDueDate.trim() || undefined,
      completed: false,
    };

    const updated = [...items, newItem];
    setItems(updated);
    onChange(updated);

    setNewTask("");
    setNewOwner("");
    setNewDueDate("");
    setIsAdding(false);
  };

  return (
    <div className="space-y-3">
      {items.length === 0 ? (
        <p className="text-xs text-on-surface-variant italic py-2">
          {t("ක්‍රියාකාරී පියවර හමු නොවීය.", "No action items identified.")}
        </p>
      ) : (
        items.map((item) => (
          <div
            key={item.id}
            className={`group flex items-start justify-between gap-3 p-3 rounded-xl border transition-all ${
              item.completed
                ? "bg-surface-container-low/50 border-outline-variant/40 opacity-75"
                : "bg-surface-container-lowest border-outline-variant/80 hover:border-primary/50 shadow-sm"
            }`}
          >
            <div className="flex items-start gap-3 flex-1 min-w-0">
              <button
                type="button"
                onClick={() => toggleItem(item.id)}
                disabled={isReadOnly}
                className="mt-0.5 text-primary hover:text-primary-container flex-shrink-0 transition-transform active:scale-90"
              >
                {item.completed ? (
                  <CheckSquare className="w-5 h-5 fill-primary/10 text-primary" />
                ) : (
                  <Square className="w-5 h-5 text-outline hover:text-primary" />
                )}
              </button>

              <div className="flex-1 min-w-0">
                <p
                  className={`text-sm text-on-surface leading-relaxed ${
                    item.completed ? "line-through text-on-surface-variant" : "font-medium"
                  }`}
                >
                  {item.task}
                </p>

                {/* Owner & Due Date Badges */}
                <div className="flex flex-wrap items-center gap-2 mt-2">
                  {item.owner && (
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold bg-secondary-container text-on-secondary-container">
                      <User className="w-3 h-3 opacity-70" />
                      <span>{item.owner}</span>
                    </span>
                  )}

                  {item.dueDate && (
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-medium bg-surface-container text-on-surface-variant font-mono">
                      <Calendar className="w-3 h-3 opacity-70" />
                      <span>{item.dueDate}</span>
                    </span>
                  )}
                </div>
              </div>
            </div>

            {!isReadOnly && (
              <div className="opacity-0 group-hover:opacity-100 transition-opacity flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => deleteItem(item.id)}
                  title={t("මකන්න", "Delete")}
                  className="p-1 text-on-surface-variant hover:text-error hover:bg-error-container/40 rounded transition-colors"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            )}
          </div>
        ))
      )}

      {/* Add Action Item Inline Form */}
      {!isReadOnly && (
        <>
          {!isAdding ? (
            <button
              type="button"
              onClick={() => setIsAdding(true)}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-primary hover:text-primary-container px-2 py-1.5 rounded-lg hover:bg-surface-container transition-colors"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>{t("+ නව ක්‍රියාකාරී පියවරක් එක් කරන්න", "+ Add Action Item")}</span>
            </button>
          ) : (
            <form
              onSubmit={handleAddItem}
              className="p-3 bg-surface-container-low rounded-xl border border-outline-variant space-y-2.5"
            >
              <input
                type="text"
                value={newTask}
                onChange={(e) => setNewTask(e.target.value)}
                placeholder={t("ක්‍රියාකාරී කාර්යය ඇතුළත් කරන්න...", "Action item description...")}
                required
                className="w-full h-8 px-2.5 rounded bg-surface-bright border border-outline-variant focus:border-primary focus:ring-1 focus:ring-primary text-xs text-on-surface outline-none"
              />
              <div className="flex flex-col sm:flex-row gap-2">
                <input
                  type="text"
                  value={newOwner}
                  onChange={(e) => setNewOwner(e.target.value)}
                  placeholder={t("භාරකරු (Owner)", "Assignee / Owner")}
                  className="flex-1 h-8 px-2.5 rounded bg-surface-bright border border-outline-variant text-xs text-on-surface outline-none"
                />
                <input
                  type="text"
                  value={newDueDate}
                  onChange={(e) => setNewDueDate(e.target.value)}
                  placeholder={t("දිනය / වේලාව (Due Date)", "Due Date")}
                  className="flex-1 h-8 px-2.5 rounded bg-surface-bright border border-outline-variant text-xs text-on-surface outline-none"
                />
              </div>
              <div className="flex items-center justify-end gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => setIsAdding(false)}
                  className="px-3 py-1 text-xs text-on-surface-variant hover:bg-surface-container rounded"
                >
                  {t("අවලංගු කරන්න", "Cancel")}
                </button>
                <button
                  type="submit"
                  className="px-3 py-1 bg-primary text-on-primary font-semibold text-xs rounded hover:bg-primary-container shadow-sm"
                >
                  {t("එක් කරන්න", "Save")}
                </button>
              </div>
            </form>
          )}
        </>
      )}
    </div>
  );
}
