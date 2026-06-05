"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useState } from "react";
import type { PortfolioItem } from "@/types/item";
import { adminFieldOptions } from "@/lib/adminFieldOptions";
import { clearAdminApiKey, getAdminApiKey, setAdminApiKey } from "@/lib/adminAuth";
import { INSTITUTION_ICON_FILES } from "@/lib/institutionIcons";
import { fetchAppConfig, type AppConfig } from "@/lib/appConfig";
import {
  createItem as apiCreateItem,
  deleteItem as apiDeleteItem,
  fetchItems,
  reorderItems,
  updateItem as apiUpdateItem
} from "@/lib/itemsApi";

type AdminClientProps = {
  fallbackItems?: PortfolioItem[];
};

/** Stable React key — must not change when the user edits the card `id` field. */
type EditableItem = PortfolioItem & { rowKey: string };

function newRowKey(): string {
  return typeof crypto !== "undefined" && "randomUUID" in crypto
    ? `row-${crypto.randomUUID()}`
    : `row-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

function toEditable(item: PortfolioItem, rowKey?: string): EditableItem {
  const normalized = normalizeItem(item);
  return { ...normalized, rowKey: rowKey ?? normalized.id };
}

function stripEditable(item: EditableItem): PortfolioItem {
  const { rowKey: _rowKey, ...rest } = item;
  return normalizeItem(rest);
}

function newEmptyItem(): PortfolioItem {
  const id =
    typeof crypto !== "undefined" && "randomUUID" in crypto
      ? `item-${crypto.randomUUID()}`
      : `item-${Date.now()}`;
  return {
    id,
    title: "New resource",
    icon: "📌",
    description: "",
    shortDescription: "",
    image: "",
    institution: "",
    role: "",
    type: "",
    tags: [],
    learnMoreUrl: "https://",
    openUrl: "https://"
  };
}

function normalizeItem(raw: PortfolioItem): PortfolioItem {
  return {
    ...raw,
    institutionIcon: raw.institutionIcon?.trim() || undefined,
    tags: Array.isArray(raw.tags) ? raw.tags.map((t) => String(t).trim()).filter(Boolean) : []
  };
}

function parseTagsFromInput(value: string): string[] {
  return value
    .split(",")
    .map((t) => t.trim())
    .filter(Boolean);
}

function applyTagsDrafts(
  items: EditableItem[],
  drafts: Record<string, string>
): EditableItem[] {
  return items.map((item) => {
    const draft = drafts[item.rowKey];
    if (draft === undefined) {
      return item;
    }
    return toEditable(
      { ...stripEditable(item), tags: parseTagsFromInput(draft) },
      item.rowKey
    );
  });
}

function AdminSelect({
  value,
  options,
  onChange,
  placeholder,
  title
}: {
  value: string;
  options: readonly string[];
  onChange: (value: string) => void;
  placeholder: string;
  title?: string;
}) {
  const hasValue = Boolean(value);
  const valueInList = hasValue && (options as readonly string[]).includes(value);

  return (
    <select value={value} onChange={(e) => onChange(e.target.value)} title={title}>
      <option value="">{placeholder}</option>
      {options.map((opt) => (
        <option key={opt} value={opt}>
          {opt}
        </option>
      ))}
      {hasValue && !valueInList ? <option value={value}>{value}</option> : null}
    </select>
  );
}

function AdminFieldLabel({ label, tip }: { label: string; tip: string }) {
  return (
    <span className="admin-field-label">
      {label}
      <button type="button" className="admin-field-tip" aria-label={tip} data-tip={tip}>
        <span aria-hidden="true">?</span>
      </button>
    </span>
  );
}

export default function AdminClient({ fallbackItems = [] }: AdminClientProps) {
  const [items, setItems] = useState<EditableItem[]>([]);
  const [serverRowKeys, setServerRowKeys] = useState<Set<string>>(new Set());
  const [savedIdByRowKey, setSavedIdByRowKey] = useState<Map<string, string>>(new Map());
  const [newRowKeys, setNewRowKeys] = useState<Set<string>>(new Set());
  const [pendingDeletes, setPendingDeletes] = useState<string[]>([]);
  const [tagsDrafts, setTagsDrafts] = useState<Record<string, string>>({});
  const [status, setStatus] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [apiKeyInput, setApiKeyInput] = useState("");
  const [hasApiKey, setHasApiKey] = useState(false);
  const [appConfig, setAppConfig] = useState<AppConfig | null>(null);

  const isLocalMode = appConfig?.storage === "local";

  useEffect(() => {
    setHasApiKey(Boolean(getAdminApiKey()));
  }, []);

  useEffect(() => {
    fetchAppConfig()
      .then(setAppConfig)
      .catch(() => {
        setAppConfig({ storage: "local", adminKeyRequired: false, localFile: "data/local-items.json" });
      });
  }, []);

  const loadFromServer = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await fetchItems();
      const rows = data.map((item) => toEditable(item));
      setItems(rows);
      setServerRowKeys(new Set(rows.map((r) => r.rowKey)));
      setSavedIdByRowKey(new Map(rows.map((r) => [r.rowKey, r.id])));
      setNewRowKeys(new Set());
      setPendingDeletes([]);
      setTagsDrafts({});
    } catch (err) {
      const message = err instanceof Error ? err.message : "Failed to load cards";
      setError(message);
      if (fallbackItems.length > 0) {
        const rows = fallbackItems.map((item) => toEditable(item, newRowKey()));
        setItems(rows);
        setServerRowKeys(new Set());
        setSavedIdByRowKey(new Map());
        setNewRowKeys(new Set(rows.map((r) => r.rowKey)));
      }
    } finally {
      setLoading(false);
    }
  }, [fallbackItems]);

  useEffect(() => {
    void loadFromServer();
  }, [loadFromServer]);

  const { institutions, roles, types } = useMemo(
    () => adminFieldOptions(items.map(stripEditable)),
    [items]
  );

  const showStatus = useCallback((message: string) => {
    setStatus(message);
    window.setTimeout(() => setStatus(null), 4200);
  }, []);

  const patchItem = useCallback((index: number, patch: Partial<PortfolioItem>) => {
    setItems((current) =>
      current.map((row, i) =>
        i === index ? toEditable({ ...stripEditable(row), ...patch }, row.rowKey) : row
      )
    );
  }, []);

  const commitTagsDraft = useCallback(
    (rowKey: string, index: number, value: string) => {
      patchItem(index, { tags: parseTagsFromInput(value) });
      setTagsDrafts((drafts) => {
        if (!(rowKey in drafts)) {
          return drafts;
        }
        const { [rowKey]: _removed, ...rest } = drafts;
        return rest;
      });
    },
    [patchItem]
  );

  const handleSaveApiKey = () => {
    if (!apiKeyInput.trim()) {
      return;
    }
    setAdminApiKey(apiKeyInput);
    setHasApiKey(true);
    setApiKeyInput("");
    showStatus("Admin API key saved for this session.");
  };

  const addCard = () => {
    const rowKey = newRowKey();
    const row = toEditable(newEmptyItem(), rowKey);
    setNewRowKeys((current) => new Set(current).add(rowKey));
    setItems((current) => [row, ...current]);
  };

  const removeCard = (index: number) => {
    if (!window.confirm("Remove this card?")) {
      return;
    }
    const row = items[index];
    if (serverRowKeys.has(row.rowKey)) {
      const deleteId = savedIdByRowKey.get(row.rowKey) ?? row.id;
      setPendingDeletes((current) => [...current, deleteId]);
    }
    setNewRowKeys((current) => {
      const next = new Set(current);
      next.delete(row.rowKey);
      return next;
    });
    setItems((current) => current.filter((_, i) => i !== index));
  };

  const saveToServer = async () => {
    if (appConfig?.adminKeyRequired && !getAdminApiKey()) {
      window.alert("Enter your admin API key before saving.");
      return;
    }

    setSaving(true);
    setError(null);
    try {
      const rows = applyTagsDrafts(items, tagsDrafts);
      setTagsDrafts({});

      for (const id of pendingDeletes) {
        await apiDeleteItem(id);
      }

      for (let index = 0; index < rows.length; index += 1) {
        const row = rows[index];
        const item = stripEditable(row);
        if (newRowKeys.has(row.rowKey)) {
          await apiCreateItem(item, index);
        } else if (serverRowKeys.has(row.rowKey)) {
          const savedId = savedIdByRowKey.get(row.rowKey) ?? item.id;
          if (savedId !== item.id) {
            await apiDeleteItem(savedId);
            await apiCreateItem(item, index);
          } else {
            await apiUpdateItem(item.id, item, index);
          }
        }
      }

      const normalized = rows.map(stripEditable);
      await reorderItems(normalized.map((item, index) => ({ id: item.id, sortOrder: index })));

      showStatus(
        isLocalMode
          ? `Saved to ${appConfig?.localFile ?? "data/local-items.json"}. Refresh the dashboard to see changes.`
          : "Saved to database. Changes are live for all users."
      );
      await loadFromServer();
    } catch (err) {
      const message = err instanceof Error ? err.message : "Failed to save";
      setError(message);
      window.alert(message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="admin-page">
      <header className="admin-header">
        <div>
          <h1 className="admin-title">Manage cards</h1>
          <p className="admin-lead">
            {isLocalMode
              ? "Local dev mode: cards are saved to data/local-items.json on this machine. No Neon account required."
              : "Edits are stored in Neon Postgres. Use your admin API key to save changes. The dashboard loads cards from the API at runtime."}
          </p>
        </div>
        <Link href="/" className="btn btn-primary">
          Back to dashboard
        </Link>
      </header>

      {isLocalMode ? (
        <p className="admin-status admin-local-banner">
          Local storage active — run <code className="admin-code">npm run dev</code> and click{" "}
          <strong>Save changes</strong>. Data file:{" "}
          <code className="admin-code">{appConfig?.localFile ?? "data/local-items.json"}</code>
        </p>
      ) : null}

      {appConfig?.adminKeyRequired ? (
        <div className="admin-toolbar admin-api-key-bar">
          <label className="admin-field admin-field-wide">
            <span>Admin API key</span>
            <input
              type="password"
              value={apiKeyInput}
              onChange={(e) => setApiKeyInput(e.target.value)}
              placeholder={hasApiKey ? "Key saved — enter new key to replace" : "Paste ADMIN_API_KEY"}
              autoComplete="off"
            />
          </label>
          <button type="button" className="btn btn-secondary" onClick={handleSaveApiKey}>
            {hasApiKey ? "Update key" : "Save key"}
          </button>
          <button
            type="button"
            className="btn btn-secondary"
            onClick={() => {
              clearAdminApiKey();
              setHasApiKey(false);
              showStatus("Admin API key cleared.");
            }}
          >
            Clear key
          </button>
        </div>
      ) : null}

      {status ? <p className="admin-status">{status}</p> : null}
      {error ? (
        <p className="admin-status">
          {error}{" "}
          <button type="button" className="btn btn-secondary" onClick={() => void loadFromServer()}>
            Retry load
          </button>
        </p>
      ) : null}

      <div className="admin-toolbar">
        <button type="button" className="btn btn-primary" onClick={addCard} disabled={loading}>
          Add card
        </button>
        <button
          type="button"
          className="btn btn-secondary"
          onClick={() => void saveToServer()}
          disabled={loading || saving}
        >
          {saving ? "Saving…" : isLocalMode ? "Save changes" : "Save to database"}
        </button>
        <button
          type="button"
          className="btn btn-secondary"
          onClick={() => void loadFromServer()}
          disabled={loading || saving}
        >
          Reload from server
        </button>
      </div>

      {loading ? <p className="admin-lead">Loading cards…</p> : null}

      <ul className="admin-card-list">
        {items.map((item, index) => (
          <li key={item.rowKey} className="admin-card-panel">
            <div className="admin-card-panel-head">
              <h2 className="admin-card-heading">
                {item.title || item.id}
                {newRowKeys.has(item.rowKey) ? (
                  <span className="admin-badge-new"> (unsaved)</span>
                ) : null}
              </h2>
              <button type="button" className="btn btn-secondary" onClick={() => removeCard(index)}>
                Remove
              </button>
            </div>
            <div className="admin-fields">
              <label className="admin-field">
                <AdminFieldLabel
                  label="ID (slug)"
                  tip="Unique ID for this card (e.g. item-walden-ai). Used as the list key; use lowercase letters, numbers, and hyphens."
                />
                <input
                  value={item.id}
                  onChange={(e) => patchItem(index, { id: e.target.value })}
                  autoComplete="off"
                  title="Unique ID for this card (e.g. item-walden-ai). Used as the list key."
                />
              </label>
              <label className="admin-field">
                <AdminFieldLabel
                  label="Title"
                  tip="Main heading on the dashboard card, shown below the banner image."
                />
                <input
                  value={item.title}
                  onChange={(e) => patchItem(index, { title: e.target.value })}
                  title="Main heading on the dashboard card."
                />
              </label>
              <label className="admin-field">
                <AdminFieldLabel
                  label="Fallback icon"
                  tip="Emoji or short text shown in the corner badge only if the institution PNG fails to load. Usually an emoji like 📌 or 🧩."
                />
                <input
                  value={item.icon}
                  onChange={(e) => patchItem(index, { icon: e.target.value })}
                  title="Emoji or short text if the institution image fails to load."
                />
              </label>
              <label className="admin-field">
                <AdminFieldLabel
                  label="Institution icon"
                  tip="PNG mark on the card image (top-left badge). Auto picks a file from the institution name when set to Auto."
                />
                <select
                  value={item.institutionIcon ?? ""}
                  onChange={(e) =>
                    patchItem(index, { institutionIcon: e.target.value || undefined })
                  }
                  title="Institution PNG on the card; Auto uses the institution name mapping."
                >
                  <option value="">Auto (from institution name)</option>
                  {INSTITUTION_ICON_FILES.map((file) => (
                    <option key={file} value={file}>
                      {file}
                    </option>
                  ))}
                  {item.institutionIcon &&
                  !(INSTITUTION_ICON_FILES as readonly string[]).includes(item.institutionIcon) ? (
                    <option value={item.institutionIcon}>{item.institutionIcon}</option>
                  ) : null}
                </select>
              </label>
              <label className="admin-field admin-field-wide">
                <AdminFieldLabel
                  label="Short description"
                  tip="One-line summary under the title on the dashboard card."
                />
                <textarea
                  rows={2}
                  value={item.shortDescription}
                  onChange={(e) => patchItem(index, { shortDescription: e.target.value })}
                  title="One-line summary under the title on the card."
                />
              </label>
              <label className="admin-field admin-field-wide">
                <AdminFieldLabel
                  label="Description"
                  tip="Longer body text on the card. Keep it concise; very long text may wrap heavily on smaller screens."
                />
                <textarea
                  rows={3}
                  value={item.description}
                  onChange={(e) => patchItem(index, { description: e.target.value })}
                  title="Longer body text on the dashboard card."
                />
              </label>
              <label className="admin-field admin-field-wide">
                <AdminFieldLabel
                  label="Image URL"
                  tip="Banner image at the top of the card. Use a full https:// URL or a site path such as /assets/cardbanners/sample.png (file must live under public/)."
                />
                <input
                  value={item.image}
                  onChange={(e) => patchItem(index, { image: e.target.value })}
                  title="Banner image URL or path from site root, e.g. /assets/cardbanners/sample.png"
                />
              </label>
              <label className="admin-field">
                <AdminFieldLabel
                  label="Institution"
                  tip="School or organization name. Used for filters and to auto-select the institution icon when Icon is set to Auto."
                />
                <AdminSelect
                  value={item.institution}
                  options={institutions}
                  placeholder="Select institution"
                  onChange={(institution) => patchItem(index, { institution })}
                  title="School or org name; used for filters and icon auto-match."
                />
              </label>
              <label className="admin-field">
                <AdminFieldLabel
                  label="Role"
                  tip="Category tag on the card (e.g. Leadership, LXD). Also appears as a filter option on the dashboard."
                />
                <AdminSelect
                  value={item.role}
                  options={roles}
                  placeholder="Select role"
                  onChange={(role) => patchItem(index, { role })}
                  title="Category tag on the card and in filters."
                />
              </label>
              <label className="admin-field">
                <AdminFieldLabel
                  label="Type"
                  tip="Second category tag on the card (e.g. Agent, Prompt Template). Also used in dashboard filters."
                />
                <AdminSelect
                  value={item.type}
                  options={types}
                  placeholder="Select type"
                  onChange={(type) => patchItem(index, { type })}
                  title="Second category tag on the card and in filters."
                />
              </label>
              <label className="admin-field admin-field-wide">
                <AdminFieldLabel
                  label="Tags (comma-separated)"
                  tip="Extra filter labels, separated by commas (e.g. AI, Productivity). Shown as small tags on the card."
                />
                <input
                  value={tagsDrafts[item.rowKey] ?? item.tags.join(", ")}
                  onChange={(e) =>
                    setTagsDrafts((drafts) => ({ ...drafts, [item.rowKey]: e.target.value }))
                  }
                  onBlur={(e) => commitTagsDraft(item.rowKey, index, e.target.value)}
                  title="Comma-separated tags for filters and the card, e.g. AI, Productivity"
                />
              </label>
              <label className="admin-field admin-field-wide">
                <AdminFieldLabel
                  label="Learn more URL"
                  tip="Link for the secondary Learn more button on the card. Opens in a new tab."
                />
                <input
                  value={item.learnMoreUrl}
                  onChange={(e) => patchItem(index, { learnMoreUrl: e.target.value })}
                  title="URL for the Learn more button (opens in a new tab)."
                />
              </label>
              <label className="admin-field admin-field-wide">
                <AdminFieldLabel
                  label="Open URL"
                  tip="Link for the primary Open button on the card. Opens in a new tab."
                />
                <input
                  value={item.openUrl}
                  onChange={(e) => patchItem(index, { openUrl: e.target.value })}
                  title="URL for the Open button (opens in a new tab)."
                />
              </label>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
