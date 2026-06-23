import { useEffect, useMemo, useState, useCallback, useRef } from "react";
import {
  Edit3,
  ImagePlus,
  Link2,
  PackagePlus,
  Plus,
  Save,
  Search,
  SlidersHorizontal,
  Star,
  Trash2,
  UploadCloud,
  Tag,
  X,
  ChevronDown,
  Eye,
  Filter,
} from "lucide-react";

import EmptyState from "../components/ui/EmptyState";
import PageHeader from "../components/ui/PageHeader";
import StatusBadge from "../components/ui/StatusBadge";

import useAsyncAction from "../hooks/useAsyncActions";
import useProductsAdmin from "../hooks/useProductsAdmin";

import { formatMoney } from "../utils/format";
import { getTitle, normalizeProduct } from "../utils/normalize";

// ─── Brand tokens ─────────────────────────────────────────────────────────────
const NAVY = "#0D1B3E";
const BLUE = "#015DF0";
const YELLOW = "#FEEE00";

// ─── Constants ────────────────────────────────────────────────────────────────
const emptySpec = { group: "General", name: "", value: "" };
const emptyVariant = {
  sku: "",
  version: "",
  colorName: "",
  colorHex: "",
  storage: "",
  ram: "",
  price: "",
  oldPrice: "",
  stock: "",
};
const defaultForm = {
  title: "",
  slug: "",
  description: "",
  price: "",
  oldPrice: "",
  stock: "",
  category: "",
  subCategory: "",
  brand: "",
  imageUrls: "",
  imageFiles: [],
  status: "active",
  featured: false,
  bestSeller: false,
  recommended: false,
  specifications: [],
  variants: [],
};

const specTemplates = {
  charger: [
    { group: "Charging", name: "Output", value: "" },
    { group: "Charging", name: "Port", value: "" },
    { group: "Charging", name: "Fast Charging", value: "" },
    { group: "Compatibility", name: "Devices", value: "" },
  ],
  cable: [
    { group: "Cable", name: "Length", value: "" },
    { group: "Connector", name: "Type", value: "" },
    { group: "Material", name: "Build", value: "" },
    { group: "Charging", name: "Fast Charging", value: "" },
  ],
  powerBank: [
    { group: "Battery", name: "Capacity", value: "" },
    { group: "Charging", name: "Input", value: "" },
    { group: "Charging", name: "Output", value: "" },
    { group: "Feature", name: "Fast Charging", value: "" },
  ],
  case: [
    { group: "Compatibility", name: "Model", value: "" },
    { group: "Material", name: "Body", value: "" },
    { group: "Protection", name: "Drop Protection", value: "" },
    { group: "Feature", name: "MagSafe", value: "" },
  ],
  protector: [
    { group: "Material", name: "Glass", value: "" },
    { group: "Protection", name: "Hardness", value: "" },
    { group: "Feature", name: "Coating", value: "" },
    { group: "Pack", name: "Quantity", value: "" },
  ],
  audio: [
    { group: "Audio", name: "Noise Cancellation", value: "" },
    { group: "Battery", name: "Battery Life", value: "" },
    { group: "Connectivity", name: "Bluetooth", value: "" },
    { group: "Feature", name: "Water Resistance", value: "" },
  ],
  laptop: [
    { group: "Performance", name: "Processor", value: "" },
    { group: "Memory", name: "RAM", value: "" },
    { group: "Storage", name: "SSD", value: "" },
    { group: "Display", name: "Screen Size", value: "" },
    { group: "Graphics", name: "GPU", value: "" },
    { group: "Battery", name: "Battery Life", value: "" },
  ],
  phone: [
    { group: "Performance", name: "Processor", value: "" },
    { group: "Memory", name: "RAM", value: "" },
    { group: "Storage", name: "Storage", value: "" },
    { group: "Display", name: "Screen Size", value: "" },
    { group: "Camera", name: "Main Camera", value: "" },
    { group: "Battery", name: "Battery", value: "" },
    { group: "Network", name: "Version", value: "" },
  ],
  generic: [
    { group: "General", name: "Material", value: "" },
    { group: "General", name: "Compatibility", value: "" },
    { group: "General", name: "Warranty", value: "" },
  ],
};

// ─── Helpers ──────────────────────────────────────────────────────────────────
const toSlug = (v) =>
  String(v || "")
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
const getRefId = (v) => {
  if (!v) return "";
  if (typeof v === "string") return v.trim();
  if (v._id) return String(v._id);
  if (v.id) return String(v.id);
  if (v.$oid) return String(v.$oid);
  return "";
};
const imageListFromText = (v) =>
  String(v || "")
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);
const includesAny = (v, words) => {
  const t = String(v || "").toLowerCase();
  return words.some((w) => t.includes(w));
};
const getProductKind = (cat = "", sub = "", title = "") => {
  const t = `${cat} ${sub} ${title}`.toLowerCase();
  if (includesAny(t, ["charger", "adapter", "adaptor"])) return "charger";
  if (includesAny(t, ["cable", "lightning", "usb-c to"])) return "cable";
  if (includesAny(t, ["power bank", "powerbank", "battery pack"]))
    return "powerBank";
  if (includesAny(t, ["case", "cover", "armor", "rugged"])) return "case";
  if (includesAny(t, ["screen protector", "tempered", "glass protector"]))
    return "protector";
  if (includesAny(t, ["earbuds", "headphones", "buds", "audio", "speaker"]))
    return "audio";
  if (includesAny(t, ["laptop", "macbook", "notebook"])) return "laptop";
  if (
    includesAny(t, ["mobile", "mobiles", "phone", "iphone", "smartphone"]) &&
    !includesAny(t, ["case", "cover", "charger", "cable", "protector"])
  )
    return "phone";
  return "generic";
};
const normalizeSpecs = (specs) =>
  specs
    .map((s) => ({
      group: s.group?.trim() || "General",
      name: s.name?.trim() || "",
      value: s.value?.trim() || "",
    }))
    .filter((s) => s.name && s.value);
const normalizeVariants = (variants, showMem) =>
  variants
    .map((v) => ({
      sku: v.sku?.trim().toUpperCase() || "",
      version: v.version?.trim() || "",
      color: { name: v.colorName?.trim() || "", hex: v.colorHex?.trim() || "" },
      storage: showMem ? v.storage?.trim() || "" : "",
      ram: showMem ? v.ram?.trim() || "" : "",
      price: Number(v.price || 0),
      oldPrice: Number(v.oldPrice || 0),
      stock: Number(v.stock || 0),
      isActive: true,
    }))
    .filter((v) => v.sku && v.price >= 0);
const validateForm = (form) => {
  const e = {};
  if (!form.title.trim()) e.title = "Title is required";
  if (!form.slug.trim()) e.slug = "Slug is required";
  if (!form.category) e.category = "Category is required";
  if (!form.brand) e.brand = "Brand is required";
  if (form.price !== "" && isNaN(Number(form.price)))
    e.price = "Must be a number";
  return e;
};

// ─── Shared input style ───────────────────────────────────────────────────────
const inputCls =
  "h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm font-medium text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/10 disabled:bg-slate-50 disabled:text-slate-400";

// ─── Field wrapper ─────────────────────────────────────────────────────────────
function Field({ label, children, error }) {
  return (
    <div className="min-w-0">
      {label && (
        <label className="mb-1 block text-[11px] font-semibold uppercase tracking-widest text-slate-400">
          {label}
        </label>
      )}
      {children}
      {error && <p className="mt-1 text-xs text-red-500">{error}</p>}
    </div>
  );
}

// ─── Color swatch ──────────────────────────────────────────────────────────────
function ColorSwatch({ hex }) {
  return /^#([0-9A-Fa-f]{3}|[0-9A-Fa-f]{6})$/.test(hex) ? (
    <span
      className="inline-block h-3.5 w-3.5 shrink-0 rounded-full border border-black/10"
      style={{ backgroundColor: hex }}
    />
  ) : null;
}

// ─── Spec Groups ───────────────────────────────────────────────────────────────
function SpecGroupSection({ specs, onUpdate, onRemove, onAdd }) {
  const groups = useMemo(() => {
    const map = {};
    specs.forEach((spec, index) => {
      const g = spec.group || "General";
      if (!map[g]) map[g] = [];
      map[g].push({ ...spec, _index: index });
    });
    return map;
  }, [specs]);
  const [collapsed, setCollapsed] = useState({});
  const toggle = (g) => setCollapsed((p) => ({ ...p, [g]: !p[g] }));

  return (
    <div className="space-y-2">
      {Object.entries(groups).map(([group, items]) => (
        <div
          key={group}
          className="overflow-hidden rounded-xl border border-slate-100"
        >
          <button
            type="button"
            onClick={() => toggle(group)}
            className="flex w-full items-center justify-between bg-slate-50 px-4 py-2.5"
          >
            <span className="text-[11px] font-semibold uppercase tracking-widest text-slate-500">
              {group}{" "}
              <span className="ml-1.5 rounded-full bg-slate-200 px-1.5 py-0.5 text-[10px] text-slate-600">
                {items.length}
              </span>
            </span>
            <ChevronDown
              size={13}
              className={`text-slate-400 transition-transform ${collapsed[group] ? "rotate-180" : ""}`}
            />
          </button>
          {!collapsed[group] && (
            <div className="space-y-2 p-3">
              {items.map((spec) => (
                <div
                  key={spec._index}
                  className="grid gap-2 lg:grid-cols-[1fr_1fr_auto]"
                >
                  <input
                    value={spec.name}
                    onChange={(e) =>
                      onUpdate(spec._index, "name", e.target.value)
                    }
                    placeholder="Name"
                    className={inputCls}
                  />
                  <input
                    value={spec.value}
                    onChange={(e) =>
                      onUpdate(spec._index, "value", e.target.value)
                    }
                    placeholder="Value"
                    className={inputCls}
                  />
                  <button
                    type="button"
                    onClick={() => onRemove(spec._index)}
                    className="grid h-10 place-items-center rounded-lg border border-red-100 text-red-400 hover:bg-red-50 lg:w-10"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      ))}
      <button
        type="button"
        onClick={onAdd}
        className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-dashed border-blue-200 px-3 text-sm font-medium text-blue-500 hover:bg-blue-50"
      >
        <Plus size={14} /> Add Detail
      </button>
    </div>
  );
}

// ─── Image Gallery ─────────────────────────────────────────────────────────────
function ImageGallery({
  fileUrls,
  urlImages,
  imageFiles,
  onRemoveFile,
  onRemoveUrl,
}) {
  return (
    <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
      {fileUrls.map((url, i) => (
        <div
          key={`f-${i}`}
          className="group relative overflow-hidden rounded-xl border border-slate-100"
        >
          <img
            src={url}
            alt={imageFiles[i]?.name}
            className="aspect-square w-full object-cover"
          />
          <button
            type="button"
            onClick={() => onRemoveFile(i)}
            className="absolute right-1.5 top-1.5 grid h-6 w-6 place-items-center rounded-full bg-white/90 text-red-500 shadow-sm opacity-0 transition group-hover:opacity-100"
          >
            <X size={11} />
          </button>
        </div>
      ))}
      {urlImages.map((url, i) => (
        <div
          key={`u-${i}`}
          className="group relative overflow-hidden rounded-xl border border-slate-100"
        >
          <img
            src={url}
            alt={`img-${i}`}
            className="aspect-square w-full object-cover"
            onError={(e) => {
              e.target.src = "/logo.png";
            }}
          />
          <button
            type="button"
            onClick={() => onRemoveUrl(i)}
            className="absolute right-1.5 top-1.5 grid h-6 w-6 place-items-center rounded-full bg-white/90 text-red-500 shadow-sm opacity-0 transition group-hover:opacity-100"
          >
            <X size={11} />
          </button>
        </div>
      ))}
    </div>
  );
}

// ─── Product Modal ─────────────────────────────────────────────────────────────
function ProductModal({
  open,
  onClose,
  form,
  setForm,
  editingId,
  categories,
  subCategories,
  brands,
  onSubmit,
  loading,
}) {
  const [previewUrls, setPreviewUrls] = useState([]);
  const [formErrors, setFormErrors] = useState({});
  const [activeTab, setActiveTab] = useState("basic");

  useEffect(() => {
    const urls = form.imageFiles.map((f) => URL.createObjectURL(f));
    setPreviewUrls(urls);
    return () => urls.forEach((u) => URL.revokeObjectURL(u));
  }, [form.imageFiles]);
  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);
  useEffect(() => {
    if (open) {
      setActiveTab("basic");
      setFormErrors({});
    }
  }, [open]);

  const selectedCategory = useMemo(
    () => categories.find((c) => getRefId(c) === form.category),
    [categories, form.category],
  );
  const filteredSubs = useMemo(
    () =>
      form.category
        ? subCategories.filter((s) => getRefId(s.category) === form.category)
        : [],
    [subCategories, form.category],
  );
  const selectedSub = useMemo(
    () => filteredSubs.find((s) => getRefId(s) === form.subCategory),
    [filteredSubs, form.subCategory],
  );
  const productKind = getProductKind(
    getTitle(selectedCategory),
    getTitle(selectedSub),
    form.title,
  );
  const showMemory = ["phone", "laptop"].includes(productKind);
  const urlImageList = useMemo(
    () => imageListFromText(form.imageUrls),
    [form.imageUrls],
  );

  const updateField = (key, value) => {
    setForm((p) => ({
      ...p,
      [key]: value,
      ...(key === "title" && !editingId ? { slug: toSlug(value) } : {}),
    }));
    if (formErrors[key])
      setFormErrors((p) => {
        const n = { ...p };
        delete n[key];
        return n;
      });
  };
  const handleCategoryChange = (value) => {
    const cat = categories.find((c) => getRefId(c) === value);
    const kind = getProductKind(getTitle(cat), "", form.title);
    setForm((p) => ({
      ...p,
      category: value,
      subCategory: "",
      specifications:
        p.specifications.length > 0
          ? p.specifications
          : specTemplates[kind] || specTemplates.generic,
    }));
    if (formErrors.category)
      setFormErrors((p) => {
        const n = { ...p };
        delete n.category;
        return n;
      });
  };
  const handleSubChange = (value) => {
    const sub = filteredSubs.find((s) => getRefId(s) === value);
    const kind = getProductKind(
      getTitle(selectedCategory),
      getTitle(sub),
      form.title,
    );
    setForm((p) => ({
      ...p,
      subCategory: value,
      specifications: specTemplates[kind] || specTemplates.generic,
    }));
  };
  const applyTemplate = () =>
    setForm((p) => ({
      ...p,
      specifications: specTemplates[productKind] || specTemplates.generic,
    }));
  const handleFiles = (e) => {
    const files = Array.from(e.target.files || []);
    setForm((p) => ({ ...p, imageFiles: [...p.imageFiles, ...files] }));
    e.target.value = "";
  };
  const removeFile = (i) =>
    setForm((p) => ({
      ...p,
      imageFiles: p.imageFiles.filter((_, j) => j !== i),
    }));
  const removeUrl = (i) => {
    const next = urlImageList.filter((_, j) => j !== i);
    setForm((p) => ({ ...p, imageUrls: next.join(", ") }));
  };
  const updateSpec = (i, k, v) =>
    setForm((p) => ({
      ...p,
      specifications: p.specifications.map((s, j) =>
        j === i ? { ...s, [k]: v } : s,
      ),
    }));
  const addSpec = () =>
    setForm((p) => ({
      ...p,
      specifications: [...p.specifications, { ...emptySpec }],
    }));
  const removeSpec = (i) =>
    setForm((p) => ({
      ...p,
      specifications:
        p.specifications.length === 1
          ? [{ ...emptySpec }]
          : p.specifications.filter((_, j) => j !== i),
    }));
  const updateVariant = (i, k, v) =>
    setForm((p) => ({
      ...p,
      variants: p.variants.map((vv, j) => (j === i ? { ...vv, [k]: v } : vv)),
    }));
  const addVariant = () =>
    setForm((p) => ({ ...p, variants: [...p.variants, { ...emptyVariant }] }));
  const removeVariant = (i) =>
    setForm((p) => ({ ...p, variants: p.variants.filter((_, j) => j !== i) }));
  const handleSubmitWithValidation = () => {
    const errors = validateForm(form);
    if (Object.keys(errors).length > 0) {
      setFormErrors(errors);
      setActiveTab("basic");
      return;
    }
    setFormErrors({});
    onSubmit();
  };

  const tabs = [
    {
      id: "basic",
      label: "Details",
      badge: Object.keys(formErrors).length || null,
      errored: true,
    },
    {
      id: "images",
      label: "Images",
      badge: previewUrls.length + urlImageList.length || null,
    },
    { id: "specs", label: "Specs", badge: form.specifications.length || null },
    { id: "variants", label: "Variants", badge: form.variants.length || null },
  ];

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-[9999] flex items-start justify-center overflow-y-auto bg-black/40 px-4 py-6 backdrop-blur-sm sm:py-10">
      <div className="w-full max-w-4xl overflow-hidden rounded-2xl bg-white shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between gap-4 border-b border-slate-100 px-6 py-4">
          <div className="flex items-center gap-3">
            <div
              className="grid h-9 w-9 shrink-0 place-items-center rounded-xl"
              style={{ backgroundColor: YELLOW }}
            >
              <PackagePlus size={17} color={NAVY} />
            </div>
            <div>
              <h2 className="text-base font-bold" style={{ color: NAVY }}>
                {editingId ? "Edit Product" : "New Product"}
              </h2>
              <p className="text-[11px] text-slate-400">
                Template: {productKind}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="grid h-8 w-8 place-items-center rounded-lg border border-slate-200 text-slate-400 hover:bg-slate-50"
          >
            <X size={15} />
          </button>
        </div>

        {/* Tabs */}
        <div className="flex border-b border-slate-100 bg-white px-6">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`relative flex items-center gap-1.5 border-b-2 px-3 py-3 text-xs font-semibold transition ${activeTab === tab.id ? "border-blue-500 text-blue-600" : "border-transparent text-slate-400 hover:text-slate-600"}`}
            >
              {tab.label}
              {tab.badge ? (
                <span
                  className={`rounded-full px-1.5 py-0.5 text-[10px] font-bold ${tab.errored && Object.keys(formErrors).length ? "bg-red-100 text-red-500" : "bg-slate-100 text-slate-500"}`}
                >
                  {tab.badge}
                </span>
              ) : null}
            </button>
          ))}
        </div>

        {/* Body */}
        <div className="max-h-[calc(100vh-200px)] overflow-y-auto p-6">
          {/* Basic */}
          {activeTab === "basic" && (
            <div className="grid gap-5 lg:grid-cols-2">
              <div className="space-y-4">
                <h3 className="text-[11px] font-semibold uppercase tracking-widest text-slate-400">
                  Core Info
                </h3>
                <Field label="Title" error={formErrors.title}>
                  <input
                    value={form.title}
                    onChange={(e) => updateField("title", e.target.value)}
                    placeholder="Product name"
                    className={`${inputCls} ${formErrors.title ? "border-red-300" : ""}`}
                  />
                </Field>
                <Field label="Slug" error={formErrors.slug}>
                  <input
                    value={form.slug}
                    onChange={(e) => updateField("slug", e.target.value)}
                    placeholder="product-slug"
                    className={`${inputCls} ${formErrors.slug ? "border-red-300" : ""}`}
                  />
                </Field>
                <Field label="Description">
                  <textarea
                    value={form.description}
                    onChange={(e) => updateField("description", e.target.value)}
                    placeholder="What makes this product great?"
                    className="min-h-[90px] w-full resize-none rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm font-medium text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/10"
                  />
                </Field>
                <div className="grid grid-cols-3 gap-3">
                  <Field label="Price" error={formErrors.price}>
                    <input
                      type="number"
                      value={form.price}
                      onChange={(e) => updateField("price", e.target.value)}
                      placeholder="0"
                      className={inputCls}
                    />
                  </Field>
                  <Field label="Old Price">
                    <input
                      type="number"
                      value={form.oldPrice}
                      onChange={(e) => updateField("oldPrice", e.target.value)}
                      placeholder="0"
                      className={inputCls}
                    />
                  </Field>
                  <Field label="Stock">
                    <input
                      type="number"
                      value={form.stock}
                      onChange={(e) => updateField("stock", e.target.value)}
                      placeholder="0"
                      className={inputCls}
                    />
                  </Field>
                </div>
              </div>

              <div className="space-y-4">
                <h3 className="text-[11px] font-semibold uppercase tracking-widest text-slate-400">
                  Categorisation
                </h3>
                <div className="grid grid-cols-2 gap-3">
                  <Field label="Category" error={formErrors.category}>
                    <select
                      value={form.category}
                      onChange={(e) => handleCategoryChange(e.target.value)}
                      className={`${inputCls} ${formErrors.category ? "border-red-300" : ""}`}
                    >
                      <option value="">Select…</option>
                      {categories.map((c) => (
                        <option key={getRefId(c)} value={getRefId(c)}>
                          {getTitle(c)}
                        </option>
                      ))}
                    </select>
                  </Field>
                  <Field label="Sub-category">
                    <select
                      value={form.subCategory}
                      onChange={(e) => handleSubChange(e.target.value)}
                      disabled={!form.category}
                      className={inputCls}
                    >
                      <option value="">
                        {form.category ? "Select…" : "Pick category first"}
                      </option>
                      {filteredSubs.map((s) => (
                        <option key={getRefId(s)} value={getRefId(s)}>
                          {getTitle(s)}
                        </option>
                      ))}
                    </select>
                  </Field>
                </div>
                <Field label="Brand" error={formErrors.brand}>
                  <select
                    value={form.brand}
                    onChange={(e) => updateField("brand", e.target.value)}
                    className={`${inputCls} ${formErrors.brand ? "border-red-300" : ""}`}
                  >
                    <option value="">Select…</option>
                    {brands.map((b) => (
                      <option key={getRefId(b)} value={getRefId(b)}>
                        {getTitle(b)}
                      </option>
                    ))}
                  </select>
                </Field>
                <Field label="Status">
                  <select
                    value={form.status}
                    onChange={(e) => updateField("status", e.target.value)}
                    className={inputCls}
                  >
                    <option value="active">Active</option>
                    <option value="inactive">Inactive</option>
                    <option value="draft">Draft</option>
                  </select>
                </Field>
                <div className="flex gap-4 rounded-xl bg-slate-50 px-4 py-3">
                  {["featured", "bestSeller", "recommended"].map((key) => (
                    <label
                      key={key}
                      className="flex cursor-pointer items-center gap-2 text-xs font-medium text-slate-600"
                    >
                      <input
                        type="checkbox"
                        checked={form[key]}
                        onChange={(e) => updateField(key, e.target.checked)}
                        className="h-3.5 w-3.5 accent-blue-500"
                      />
                      {key === "bestSeller"
                        ? "Best Seller"
                        : key.charAt(0).toUpperCase() + key.slice(1)}
                    </label>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* Images */}
          {activeTab === "images" && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-semibold text-slate-800">Product Images</p>
                  <p className="text-xs text-slate-400">
                    {previewUrls.length + urlImageList.length} image(s) — upload
                    files or paste URLs
                  </p>
                </div>
                <label className="relative inline-flex h-9 cursor-pointer items-center gap-2 rounded-lg bg-blue-500 px-4 text-sm font-semibold text-white hover:bg-blue-600">
                  <UploadCloud size={14} /> Upload
                  <input
                    type="file"
                    multiple
                    accept="image/*"
                    onChange={handleFiles}
                    className="absolute inset-0 cursor-pointer opacity-0"
                  />
                </label>
              </div>
              <div className="flex items-start gap-2.5 rounded-xl border border-slate-200 px-3 py-2.5">
                <Link2 size={15} className="mt-0.5 shrink-0 text-slate-300" />
                <textarea
                  value={form.imageUrls}
                  onChange={(e) => updateField("imageUrls", e.target.value)}
                  placeholder="Paste image URLs, comma-separated…"
                  className="min-h-[60px] flex-1 resize-none border-0 bg-transparent text-sm text-slate-700 outline-none placeholder:text-slate-400"
                />
              </div>
              {previewUrls.length > 0 || urlImageList.length > 0 ? (
                <ImageGallery
                  fileUrls={previewUrls}
                  urlImages={urlImageList}
                  imageFiles={form.imageFiles}
                  onRemoveFile={removeFile}
                  onRemoveUrl={removeUrl}
                />
              ) : (
                <div className="rounded-xl border-2 border-dashed border-slate-100 py-12 text-center text-sm text-slate-400">
                  No images yet
                </div>
              )}
            </div>
          )}

          {/* Specs */}
          {activeTab === "specs" && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-semibold text-slate-800">Specifications</p>
                  <p className="text-xs text-slate-400">
                    Template:{" "}
                    <span className="text-blue-500">{productKind}</span>
                  </p>
                </div>
                <button
                  type="button"
                  onClick={applyTemplate}
                  className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-slate-200 px-3 text-xs font-semibold text-slate-600 hover:bg-slate-50"
                >
                  <SlidersHorizontal size={13} /> Apply template
                </button>
              </div>
              {form.specifications.length === 0 ? (
                <div className="rounded-xl border-2 border-dashed border-slate-100 p-6 text-center text-sm text-slate-400">
                  Select a category or apply a template to get started.
                </div>
              ) : (
                <SpecGroupSection
                  specs={form.specifications}
                  onUpdate={updateSpec}
                  onRemove={removeSpec}
                  onAdd={addSpec}
                />
              )}
            </div>
          )}

          {/* Variants */}
          {activeTab === "variants" && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-semibold text-slate-800">Variants</p>
                  <p className="text-xs text-slate-400">
                    {showMemory
                      ? "RAM & storage fields enabled"
                      : "Accessory variant fields"}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={addVariant}
                  className="inline-flex h-9 items-center gap-1.5 rounded-lg px-3 text-sm font-semibold text-white"
                  style={{ backgroundColor: NAVY }}
                >
                  <Plus size={13} /> Add Variant
                </button>
              </div>
              {form.variants.length === 0 ? (
                <div className="rounded-xl border-2 border-dashed border-slate-100 p-6 text-center text-sm text-slate-400">
                  No variants — base price and stock will be used.
                </div>
              ) : (
                <div className="space-y-3">
                  {form.variants.map((v, i) => (
                    <div key={i} className="rounded-xl bg-slate-50 p-3">
                      <div className="mb-2.5 flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <span className="text-[11px] font-semibold uppercase tracking-widest text-slate-400">
                            Variant {i + 1}
                          </span>
                          {v.colorHex && <ColorSwatch hex={v.colorHex} />}
                          {v.colorName && (
                            <span className="text-xs text-slate-400">
                              {v.colorName}
                            </span>
                          )}
                          {v.sku && (
                            <span className="rounded bg-slate-200 px-1.5 py-0.5 text-[10px] font-semibold text-slate-600">
                              {v.sku.toUpperCase()}
                            </span>
                          )}
                        </div>
                        <button
                          type="button"
                          onClick={() => removeVariant(i)}
                          className="grid h-6 w-6 place-items-center rounded-md text-red-400 hover:bg-red-50"
                        >
                          <X size={12} />
                        </button>
                      </div>
                      <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
                        {[
                          { key: "sku", label: "SKU" },
                          { key: "version", label: "Version" },
                          { key: "colorName", label: "Color" },
                          { key: "colorHex", label: "Hex #" },
                          ...(showMemory
                            ? [
                                { key: "storage", label: "Storage" },
                                { key: "ram", label: "RAM" },
                              ]
                            : []),
                          { key: "price", label: "Price", type: "number" },
                          {
                            key: "oldPrice",
                            label: "Old Price",
                            type: "number",
                          },
                          { key: "stock", label: "Stock", type: "number" },
                        ].map(({ key, label, type = "text" }) => (
                          <div key={key} className="relative">
                            {key === "colorHex" && v.colorHex && (
                              <span
                                className="absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 rounded-full border border-black/10"
                                style={{
                                  backgroundColor:
                                    /^#([0-9A-Fa-f]{3}|[0-9A-Fa-f]{6})$/.test(
                                      v.colorHex,
                                    )
                                      ? v.colorHex
                                      : "transparent",
                                }}
                              />
                            )}
                            <input
                              type={type}
                              value={v[key]}
                              onChange={(e) =>
                                updateVariant(i, key, e.target.value)
                              }
                              placeholder={label}
                              className={`${inputCls} ${key === "colorHex" && v.colorHex ? "pl-9" : ""}`}
                            />
                          </div>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="border-t border-slate-100 bg-white px-6 py-4">
          {Object.keys(formErrors).length > 0 && (
            <div className="mb-3 rounded-lg border border-red-100 bg-red-50 px-4 py-2.5 text-sm text-red-600">
              Fix {Object.keys(formErrors).length} error(s) in Details before
              saving.
            </div>
          )}
          <div className="flex gap-3">
            <button
              type="button"
              onClick={onClose}
              className="h-10 rounded-lg border border-slate-200 px-5 text-sm font-semibold text-slate-600 hover:bg-slate-50"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handleSubmitWithValidation}
              disabled={loading}
              className="inline-flex h-10 flex-1 items-center justify-center gap-2 rounded-lg text-sm font-semibold text-white transition disabled:opacity-50"
              style={{ backgroundColor: BLUE }}
            >
              {loading ? (
                <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white" />
              ) : (
                <>
                  {editingId ? <Save size={14} /> : <Plus size={14} />}
                  {editingId ? "Update Product" : "Save Product"}
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

// ─── Inline Stock Editor ───────────────────────────────────────────────────────
function InlineStockEditor({ value, onSave }) {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(String(value));
  const ref = useRef(null);
  useEffect(() => {
    if (editing) ref.current?.focus();
  }, [editing]);
  const commit = () => {
    const n = Number(draft);
    if (!isNaN(n) && n !== value) onSave(n);
    setEditing(false);
  };
  const stock = Number(value || 0);
  const cls =
    stock <= 0
      ? "text-red-500 bg-red-50"
      : stock <= 10
        ? "text-amber-600 bg-amber-50"
        : "text-emerald-600 bg-emerald-50";

  if (editing)
    return (
      <div className="flex items-center gap-1">
        <input
          ref={ref}
          type="number"
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onBlur={commit}
          onKeyDown={(e) => {
            if (e.key === "Enter") commit();
            if (e.key === "Escape") setEditing(false);
          }}
          className="h-7 w-16 rounded-md border border-blue-400 px-2 text-xs font-semibold text-slate-800 outline-none focus:ring-2 focus:ring-blue-500/20"
        />
      </div>
    );
  return (
    <button
      type="button"
      onClick={() => {
        setDraft(String(value));
        setEditing(true);
      }}
      title="Click to edit"
      className={`rounded-full px-2.5 py-0.5 text-xs font-semibold transition hover:opacity-80 ${cls}`}
    >
      {stock <= 0 ? "Out of stock" : stock <= 10 ? `Low · ${stock}` : stock}
    </button>
  );
}

// ─── Stat Card ─────────────────────────────────────────────────────────────────
function StatCard({ label, value, hint, primary }) {
  return (
    <div
      className={`relative overflow-hidden rounded-xl bg-white px-5 py-4 ${primary ? "ring-1 ring-blue-100" : ""}`}
    >
      {primary && (
        <div
          className="absolute left-0 top-0 h-full w-0.5 rounded-l-xl"
          style={{ backgroundColor: BLUE }}
        />
      )}
      <p className="text-[10px] font-semibold uppercase tracking-widest text-slate-400">
        {label}
      </p>
      <p
        className="mt-1.5 text-2xl font-bold tracking-tight"
        style={{ color: NAVY }}
      >
        {value}
      </p>
      {hint && <p className="mt-0.5 text-xs text-slate-400">{hint}</p>}
    </div>
  );
}

// ─── Sortable Column Header ────────────────────────────────────────────────────
function SortableHeader({ label, sortKey, currentSort, onSort }) {
  const isActive =
    currentSort === sortKey ||
    currentSort === sortKey + "-low" ||
    currentSort === sortKey + "-high";
  const isDesc = currentSort === sortKey + "-high";
  return (
    <button
      type="button"
      onClick={() => {
        if (sortKey === "price") onSort(isDesc ? "price-low" : "price-high");
        else if (sortKey === "stock")
          onSort(isDesc ? "stock-low" : "stock-high");
        else onSort(sortKey);
      }}
      className={`flex items-center gap-1 text-[11px] font-semibold uppercase tracking-widest transition ${isActive ? "text-blue-500" : "text-slate-400 hover:text-slate-600"}`}
    >
      {label}
      {isActive && <span className="text-[9px]">{isDesc ? "▼" : "▲"}</span>}
    </button>
  );
}

// ─── Bulk Action Bar ───────────────────────────────────────────────────────────
function BulkBar({ count, onDelete, onClear }) {
  if (count === 0) return null;
  return (
    <div className="fixed bottom-6 left-1/2 z-50 -translate-x-1/2">
      <div
        className="flex items-center gap-3 rounded-2xl px-5 py-3 shadow-2xl"
        style={{ backgroundColor: NAVY }}
      >
        <span className="text-sm font-semibold text-white/80">
          {count} selected
        </span>
        <div className="h-4 w-px bg-white/20" />
        <button
          type="button"
          onClick={onDelete}
          className="flex items-center gap-1.5 rounded-lg bg-red-500/20 px-3 py-1.5 text-xs font-semibold text-red-300 hover:bg-red-500/30 transition"
        >
          <Trash2 size={12} /> Delete
        </button>
        <button
          type="button"
          onClick={onClear}
          className="flex items-center gap-1.5 rounded-lg bg-white/10 px-3 py-1.5 text-xs font-semibold text-white/60 hover:bg-white/15 transition"
        >
          <X size={12} /> Clear
        </button>
      </div>
    </div>
  );
}

// ─── Main Products Component ───────────────────────────────────────────────────
const getProductImages = (product) => {
  const raw = product?.raw || product || {};
  const images = [
    ...(Array.isArray(raw.images) ? raw.images : []),
    ...(Array.isArray(raw.imageUrls) ? raw.imageUrls : []),
    raw.image,
    product?.image,
  ].filter(Boolean);

  return [...new Set(images)];
};

const getProductSpecs = (product) => {
  const raw = product?.raw || product || {};
  const specs = raw.specifications || raw.specs || raw.details || [];
  return Array.isArray(specs) ? specs : [];
};

const getProductVariants = (product) => {
  const raw = product?.raw || product || {};
  return Array.isArray(raw.variants) ? raw.variants : [];
};

const formatDateTime = (value) => {
  if (!value) return "Not available";
  try {
    return new Date(value).toLocaleString();
  } catch {
    return "Not available";
  }
};

const displayValue = (value) => {
  if (value === true) return "Yes";
  if (value === false) return "No";
  if (value === 0) return "0";
  if (!value) return "Not available";
  if (typeof value === "object") return getTitle(value) || getRefId(value);
  return String(value);
};

function DetailRow({ label, value }) {
  return (
    <div className="rounded-xl bg-slate-50 px-3 py-2">
      <p className="text-[10px] font-semibold uppercase tracking-widest text-slate-400">
        {label}
      </p>
      <p className="mt-1 break-words text-sm font-semibold text-slate-700">
        {displayValue(value)}
      </p>
    </div>
  );
}

function DetailSection({ title, count, defaultOpen = false, children }) {
  const [open, setOpen] = useState(defaultOpen);

  return (
    <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
      <button
        type="button"
        onClick={() => setOpen((value) => !value)}
        className="flex w-full items-center justify-between gap-3 px-4 py-3 text-left"
      >
        <span className="text-sm font-black text-slate-900">{title}</span>
        <span className="flex items-center gap-2">
          {count !== undefined && (
            <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[11px] font-bold text-slate-500">
              {count}
            </span>
          )}
          <ChevronDown
            size={16}
            className={`text-slate-400 transition-transform ${open ? "rotate-180" : ""}`}
          />
        </span>
      </button>
      {open && <div className="border-t border-slate-100 p-4">{children}</div>}
    </section>
  );
}

function ProductDetailsModal({ product, open, onClose, onEdit }) {
  if (!open || !product) return null;

  const raw = product.raw || product;
  const images = getProductImages(product);
  const specs = getProductSpecs(product);
  const variants = getProductVariants(product);
  const stock = Number(product.stock ?? raw.stock ?? 0);
  const price = Number(product.price ?? raw.price ?? 0);
  const oldPrice = Number(product.oldPrice ?? raw.oldPrice ?? 0);
  const productValue = price * stock;

  return (
    <div className="fixed inset-0 z-[9999] flex items-start justify-center overflow-y-auto bg-[#0D1B3E]/60 px-3 py-5 backdrop-blur-sm sm:px-5 sm:py-8">
      <div className="w-full max-w-5xl overflow-hidden rounded-2xl bg-[#F7F9FC] shadow-2xl">
        <div className="flex items-center justify-between gap-4 bg-[#0D1B3E] px-5 py-4 text-white">
          <div className="flex min-w-0 items-center gap-3">
            <div className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-white/10">
              <Eye size={20} />
            </div>
            <div className="min-w-0">
              <h2 className="truncate text-lg font-black">
                {product.title || raw.title || "Product Details"}
              </h2>
              <p className="truncate text-xs font-semibold text-white/60">
                {product.slug || raw.slug || "No slug"}
              </p>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-2">
            <button
              type="button"
              onClick={() => onEdit(product)}
              className="hidden h-10 items-center gap-2 rounded-xl bg-white/10 px-4 text-sm font-black text-white transition hover:bg-white/15 sm:inline-flex"
            >
              <Edit3 size={15} />
              Edit
            </button>
            <button
              type="button"
              onClick={onClose}
              className="grid h-10 w-10 place-items-center rounded-xl border border-white/10 bg-white/10 text-white transition hover:bg-white/15"
            >
              <X size={18} />
            </button>
          </div>
        </div>

        <div className="max-h-[calc(100dvh-150px)] overflow-y-auto p-4 sm:p-5">
          <div className="grid gap-4 lg:grid-cols-[320px_minmax(0,1fr)]">
            <aside className="space-y-4">
              <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
                <img
                  src={images[0] || "/logo.png"}
                  alt={product.title || raw.title || "Product"}
                  className="aspect-square w-full bg-slate-100 object-cover"
                />
                {images.length > 1 && (
                  <div className="grid grid-cols-4 gap-2 p-3">
                    {images.slice(0, 8).map((image, index) => (
                      <img
                        key={`${image}-${index}`}
                        src={image}
                        alt=""
                        className="aspect-square rounded-lg bg-slate-100 object-cover"
                      />
                    ))}
                  </div>
                )}
              </div>

              <div className="grid grid-cols-2 gap-2">
                <DetailRow label="Price" value={formatMoney(price)} />
                <DetailRow
                  label="Old Price"
                  value={oldPrice ? formatMoney(oldPrice) : ""}
                />
                <DetailRow label="Stock" value={stock} />
                <DetailRow label="Value" value={formatMoney(productValue)} />
              </div>
            </aside>

            <div className="space-y-3">
              <DetailSection title="Overview" defaultOpen>
                <div className="grid gap-3 sm:grid-cols-2">
                  <DetailRow label="Title" value={product.title || raw.title} />
                  <DetailRow label="Slug" value={product.slug || raw.slug} />
                  <DetailRow
                    label="Category"
                    value={product.category || raw.category}
                  />
                  <DetailRow
                    label="Sub-Category"
                    value={
                      product.subCategory || raw.subCategory || raw.subcategory
                    }
                  />
                  <DetailRow label="Brand" value={product.brand || raw.brand} />
                  <DetailRow
                    label="Status"
                    value={product.status || raw.status || "active"}
                  />
                </div>
                <div className="mt-3 rounded-xl bg-slate-50 px-3 py-2">
                  <p className="text-[10px] font-semibold uppercase tracking-widest text-slate-400">
                    Description
                  </p>
                  <p className="mt-1 whitespace-pre-line text-sm leading-6 text-slate-700">
                    {raw.description || "No description available."}
                  </p>
                </div>
              </DetailSection>

              <DetailSection title="Flags">
                <div className="grid gap-3 sm:grid-cols-3">
                  <DetailRow label="Featured" value={Boolean(raw.featured)} />
                  <DetailRow
                    label="Best Seller"
                    value={Boolean(raw.bestSeller)}
                  />
                  <DetailRow
                    label="Recommended"
                    value={Boolean(product.recommended || raw.recommended)}
                  />
                </div>
              </DetailSection>

              <DetailSection title="Variants" count={variants.length}>
                {variants.length === 0 ? (
                  <p className="text-sm font-semibold text-slate-400">
                    No variants available.
                  </p>
                ) : (
                  <div className="grid gap-3">
                    {variants.map((variant, index) => (
                      <div
                        key={variant._id || variant.id || variant.sku || index}
                        className="rounded-xl border border-slate-100 bg-slate-50 p-3"
                      >
                        <div className="mb-2 flex flex-wrap items-center gap-2">
                          <span className="text-sm font-black text-slate-800">
                            {variant.sku || `Variant ${index + 1}`}
                          </span>
                          {variant.color?.hex && (
                            <ColorSwatch hex={variant.color.hex} />
                          )}
                          {variant.color?.name && (
                            <span className="text-xs font-bold text-slate-500">
                              {variant.color.name}
                            </span>
                          )}
                        </div>
                        <div className="grid gap-2 sm:grid-cols-3">
                          <DetailRow label="Version" value={variant.version} />
                          <DetailRow label="Storage" value={variant.storage} />
                          <DetailRow label="RAM" value={variant.ram} />
                          <DetailRow
                            label="Price"
                            value={formatMoney(variant.price || 0)}
                          />
                          <DetailRow
                            label="Old Price"
                            value={
                              variant.oldPrice
                                ? formatMoney(variant.oldPrice)
                                : ""
                            }
                          />
                          <DetailRow label="Stock" value={variant.stock} />
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </DetailSection>

              <DetailSection title="Specifications" count={specs.length}>
                {specs.length === 0 ? (
                  <p className="text-sm font-semibold text-slate-400">
                    No specifications available.
                  </p>
                ) : (
                  <div className="grid gap-2">
                    {specs.map((spec, index) => (
                      <div
                        key={`${spec.group}-${spec.name}-${index}`}
                        className="grid gap-2 rounded-xl bg-slate-50 px-3 py-2 sm:grid-cols-[140px_1fr_1.5fr]"
                      >
                        <span className="text-xs font-black uppercase tracking-wide text-slate-400">
                          {spec.group || "General"}
                        </span>
                        <span className="text-sm font-bold text-slate-700">
                          {spec.name || "Detail"}
                        </span>
                        <span className="text-sm text-slate-600">
                          {spec.value || "Not available"}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </DetailSection>

              <DetailSection title="Dates">
                <div className="grid gap-3 sm:grid-cols-2">
                  <DetailRow
                    label="Created At"
                    value={formatDateTime(raw.createdAt)}
                  />
                  <DetailRow
                    label="Updated At"
                    value={formatDateTime(raw.updatedAt)}
                  />
                </div>
              </DetailSection>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function Products({
  products = [],
  categories = [],
  subCategories = [],
  brands = [],
  refresh,
}) {
  const [form, setForm] = useState(defaultForm);
  const [editingId, setEditingId] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [detailProduct, setDetailProduct] = useState(null);
  const [selectedIds, setSelectedIds] = useState(new Set());
  const [showFilters, setShowFilters] = useState(false);

  const [filters, setFilters] = useState({
    query: "",
    category: "all",
    brand: "all",
    stock: "all",
    status: "all",
    recommended: "all",
    sort: "newest",
  });

  const action = useAsyncAction();
  const productsAdmin = useProductsAdmin({ refresh });
  const allProducts = useMemo(() => products.map(normalizeProduct), [products]);

  useEffect(() => {
    const handler = (e) => {
      if (
        e.key === "n" &&
        !modalOpen &&
        document.activeElement.tagName !== "INPUT" &&
        document.activeElement.tagName !== "TEXTAREA" &&
        document.activeElement.tagName !== "SELECT"
      )
        openModal();
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [modalOpen]);

  const categoryOptions = useMemo(
    () => categories.map((c) => ({ id: getRefId(c), name: getTitle(c) })),
    [categories],
  );
  const brandOptions = useMemo(
    () => brands.map((b) => ({ id: getRefId(b), name: getTitle(b) })),
    [brands],
  );

  const stats = useMemo(() => {
    const totalStockValue = allProducts.reduce(
      (t, p) => t + Number(p.price || 0) * Number(p.stock || 0),
      0,
    );
    const totalUnits = allProducts.reduce(
      (t, p) => t + Number(p.stock || 0),
      0,
    );
    const lowStock = allProducts.filter((p) => {
      const s = Number(p.stock || 0);
      return s > 0 && s <= 10;
    }).length;
    const outOfStock = allProducts.filter(
      (p) => Number(p.stock || 0) <= 0,
    ).length;
    return {
      totalStockValue,
      totalUnits,
      lowStock,
      outOfStock,
      totalProducts: allProducts.length,
    };
  }, [allProducts]);

  const filteredProducts = useMemo(() => {
    const q = filters.query.trim().toLowerCase();
    const filtered = allProducts.filter((p) => {
      const raw = p.raw || p;
      const text = [p.title, p.slug, p.category, p.brand, raw?.description]
        .join(" ")
        .toLowerCase();
      const catId = getRefId(raw?.category);
      const brandId = getRefId(raw?.brand);
      const stock = Number(p.stock || 0);
      const status = String(p.status || "active").toLowerCase();
      return (
        (!q || text.includes(q)) &&
        (filters.category === "all" ||
          catId === filters.category ||
          String(p.category || "").toLowerCase() ===
            filters.category.toLowerCase()) &&
        (filters.brand === "all" ||
          brandId === filters.brand ||
          String(p.brand || "").toLowerCase() ===
            filters.brand.toLowerCase()) &&
        (filters.stock === "all" ||
          (filters.stock === "in-stock" && stock > 10) ||
          (filters.stock === "low-stock" && stock > 0 && stock <= 10) ||
          (filters.stock === "out-of-stock" && stock <= 0)) &&
        (filters.status === "all" || status === filters.status) &&
        (filters.recommended === "all" ||
          (filters.recommended === "recommended" &&
            Boolean(p.recommended || raw?.recommended)) ||
          (filters.recommended === "not-recommended" &&
            !Boolean(p.recommended || raw?.recommended)))
      );
    });
    return [...filtered].sort((a, b) => {
      if (filters.sort === "price-low")
        return Number(a.price || 0) - Number(b.price || 0);
      if (filters.sort === "price-high")
        return Number(b.price || 0) - Number(a.price || 0);
      if (filters.sort === "stock-low")
        return Number(a.stock || 0) - Number(b.stock || 0);
      if (filters.sort === "stock-high")
        return Number(b.stock || 0) - Number(a.stock || 0);
      if (filters.sort === "name")
        return String(a.title || "").localeCompare(String(b.title || ""));
      return 0;
    });
  }, [allProducts, filters]);

  const updateFilter = (k, v) => setFilters((p) => ({ ...p, [k]: v }));
  const resetFilters = () =>
    setFilters({
      query: "",
      category: "all",
      brand: "all",
      stock: "all",
      status: "all",
      recommended: "all",
      sort: "newest",
    });
  const hasFilters =
    filters.query ||
    filters.category !== "all" ||
    filters.brand !== "all" ||
    filters.stock !== "all" ||
    filters.status !== "all" ||
    filters.recommended !== "all";

  const openModal = (product = null) => {
    setDetailProduct(null);
    if (product) {
      const raw = product.raw || product;
      setEditingId(getRefId(raw));
      setForm({
        title: raw.title || "",
        slug: raw.slug || "",
        description: raw.description || "",
        price: raw.price || "",
        oldPrice: raw.oldPrice || "",
        stock: raw.stock || "",
        category: getRefId(raw.category),
        subCategory: getRefId(raw.subCategory),
        brand: getRefId(raw.brand),
        imageUrls: Array.isArray(raw.images) ? raw.images.join(", ") : "",
        imageFiles: [],
        status: raw.status || "active",
        featured: Boolean(raw.featured),
        bestSeller: Boolean(raw.bestSeller),
        recommended: Boolean(raw.recommended),
        specifications:
          raw.specifications?.length > 0
            ? raw.specifications.map((s) => ({
                group: s.group || "General",
                name: s.name || "",
                value: s.value || "",
              }))
            : [{ ...emptySpec }],
        variants:
          raw.variants?.map((v) => ({
            sku: v.sku || "",
            version: v.version || "",
            colorName: v.color?.name || "",
            colorHex: v.color?.hex || "",
            storage: v.storage || "",
            ram: v.ram || "",
            price: v.price || "",
            oldPrice: v.oldPrice || "",
            stock: v.stock || "",
          })) || [],
      });
    } else {
      setEditingId("");
      setForm(defaultForm);
    }
    setModalOpen(true);
  };

  const openDetails = (product) => {
    setDetailProduct(product);
  };

  const closeDetails = () => {
    setDetailProduct(null);
  };

  const editFromDetails = (product) => {
    setDetailProduct(null);
    openModal(product);
  };

  const duplicateProduct = (product) => {
    const raw = product.raw || product;
    setEditingId("");
    setForm({
      title: `${raw.title || ""} (Copy)`,
      slug: toSlug(`${raw.title || ""} copy`),
      description: raw.description || "",
      price: raw.price || "",
      oldPrice: raw.oldPrice || "",
      stock: raw.stock || "",
      category: getRefId(raw.category),
      subCategory: getRefId(raw.subCategory),
      brand: getRefId(raw.brand),
      imageUrls: Array.isArray(raw.images) ? raw.images.join(", ") : "",
      imageFiles: [],
      status: "draft",
      featured: Boolean(raw.featured),
      bestSeller: Boolean(raw.bestSeller),
      recommended: false,
      specifications:
        raw.specifications?.length > 0
          ? raw.specifications.map((s) => ({
              group: s.group || "General",
              name: s.name || "",
              value: s.value || "",
            }))
          : [{ ...emptySpec }],
      variants:
        raw.variants?.map((v) => ({
          sku: v.sku || "",
          version: v.version || "",
          colorName: v.color?.name || "",
          colorHex: v.color?.hex || "",
          storage: v.storage || "",
          ram: v.ram || "",
          price: v.price || "",
          oldPrice: v.oldPrice || "",
          stock: v.stock || "",
        })) || [],
    });
    setModalOpen(true);
  };

  const closeModal = () => {
    setModalOpen(false);
    setEditingId("");
    setForm(defaultForm);
    action.reset?.();
  };

  const buildPayload = () => {
    const errors = validateForm(form);
    if (Object.keys(errors).length > 0)
      throw new Error(Object.values(errors)[0]);
    const selCat = categories.find((c) => getRefId(c) === form.category);
    const selSub = subCategories.find((s) => getRefId(s) === form.subCategory);
    const showMem = ["phone", "laptop"].includes(
      getProductKind(getTitle(selCat), getTitle(selSub), form.title),
    );
    const images = imageListFromText(form.imageUrls);
    const specifications = normalizeSpecs(form.specifications);
    const variants = normalizeVariants(form.variants, showMem);
    const payload = {
      title: form.title.trim(),
      slug: form.slug.trim(),
      description: form.description.trim(),
      price: Number(form.price || 0),
      stock: Number(form.stock || 0),
      category: form.category,
      brand: form.brand,
      status: form.status,
      featured: Boolean(form.featured),
      bestSeller: Boolean(form.bestSeller),
      recommended: Boolean(form.recommended),
      imageFiles: form.imageFiles,
    };
    if (form.subCategory) payload.subCategory = form.subCategory;
    if (Number(form.oldPrice || 0) > 0)
      payload.oldPrice = Number(form.oldPrice);
    if (images.length > 0) payload.images = images;
    if (specifications.length > 0) payload.specifications = specifications;
    if (variants.length > 0) payload.variants = variants;
    return payload;
  };

  const handleSubmit = async () => {
    await action.run(async () => {
      const p = buildPayload();
      if (editingId) {
        await productsAdmin.updateProduct(editingId, p);
      } else {
        await productsAdmin.createProduct(p);
      }
      closeModal();
    });
  };
  const handleDelete = async (product) => {
    if (!window.confirm(`Delete "${product.title}"?`)) return;
    await action.run(() => productsAdmin.deleteProduct(product.id));
  };
  const handleBulkDelete = async () => {
    if (!window.confirm(`Delete ${selectedIds.size} product(s)?`)) return;
    await action.run(async () => {
      for (const id of selectedIds) await productsAdmin.deleteProduct(id);
      setSelectedIds(new Set());
    });
  };
  const handleInlineStock = async (product, newStock) => {
    const raw = product.raw || product;
    await action.run(() =>
      productsAdmin.updateProduct(getRefId(raw), { stock: newStock }),
    );
  };
  const handleToggleRecommended = async (product) => {
    await action.run(() =>
      productsAdmin.toggleProductFlag(product.raw, "recommended"),
    );
  };
  const toggleSelectAll = () => {
    if (selectedIds.size === filteredProducts.length) {
      setSelectedIds(new Set());
    } else {
      setSelectedIds(new Set(filteredProducts.map((p) => p.id)));
    }
  };
  const toggleSelect = (id) => {
    setSelectedIds((p) => {
      const n = new Set(p);
      n.has(id) ? n.delete(id) : n.add(id);
      return n;
    });
  };

  const selectCls = `${inputCls} pr-8 appearance-none bg-[url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 24 24' fill='none' stroke='%2394a3b8' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpolyline points='6 9 12 15 18 9'/%3E%3C/svg%3E")] bg-[right_12px_center] bg-no-repeat`;

  return (
    <div className="space-y-4">
      {action.error && (
        <div className="rounded-xl border border-red-100 bg-red-50 px-4 py-3 text-sm text-red-600">
          {action.error}
        </div>
      )}

      {/* Stats */}
      <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
        <StatCard
          label="Stock Value"
          value={formatMoney(stats.totalStockValue)}
          hint="Price × units"
          primary
        />
        <StatCard
          label="Total Units"
          value={stats.totalUnits}
          hint={`${stats.totalProducts} products`}
        />
        <StatCard label="Low Stock" value={stats.lowStock} hint="≤ 10 units" />
        <StatCard
          label="Out of Stock"
          value={stats.outOfStock}
          hint="Needs restock"
        />
      </div>

      {/* Toolbar */}
      <div className="rounded-xl border border-slate-200 bg-white">
        <div className="flex items-center gap-3 px-4 py-3">
          {/* Search */}
          <label className="flex h-9 flex-1 items-center gap-2 rounded-lg border border-slate-200 bg-slate-50 px-3">
            <Search size={14} className="shrink-0 text-slate-400" />
            <input
              value={filters.query}
              onChange={(e) => updateFilter("query", e.target.value)}
              placeholder="Search products…"
              className="min-w-0 flex-1 bg-transparent text-sm text-slate-700 outline-none placeholder:text-slate-400"
            />
            {filters.query && (
              <button
                type="button"
                onClick={() => updateFilter("query", "")}
                className="text-slate-400 hover:text-slate-600"
              >
                <X size={12} />
              </button>
            )}
          </label>

          {/* Sort */}
          <div className="relative hidden sm:block">
            <select
              value={filters.sort}
              onChange={(e) => updateFilter("sort", e.target.value)}
              className="h-9 appearance-none rounded-lg border border-slate-200 bg-white pl-3 pr-7 text-xs font-medium text-slate-600 outline-none focus:border-blue-400"
            >
              <option value="newest">Newest</option>
              <option value="name">Name A–Z</option>
              <option value="price-low">Price ↑</option>
              <option value="price-high">Price ↓</option>
              <option value="stock-low">Stock ↑</option>
              <option value="stock-high">Stock ↓</option>
            </select>
            <ChevronDown
              size={11}
              className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400"
            />
          </div>

          {/* Filter toggle */}
          <button
            type="button"
            onClick={() => setShowFilters((p) => !p)}
            className={`inline-flex h-9 items-center gap-1.5 rounded-lg border px-3 text-xs font-medium transition ${showFilters || hasFilters ? "border-blue-200 bg-blue-50 text-blue-600" : "border-slate-200 text-slate-500 hover:bg-slate-50"}`}
          >
            <Filter size={13} /> Filters
            {hasFilters && (
              <span className="h-1.5 w-1.5 rounded-full bg-blue-500" />
            )}
          </button>

          {/* Add */}
          <button
            type="button"
            onClick={() => openModal()}
            className="inline-flex h-9 items-center gap-1.5 rounded-lg px-4 text-sm font-semibold text-white transition hover:opacity-90"
            style={{ backgroundColor: BLUE }}
          >
            <Plus size={14} /> Add Product
          </button>
        </div>

        {/* Expandable filters */}
        {showFilters && (
          <div className="border-t border-slate-100 px-4 py-3">
            <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-4 xl:grid-cols-6">
              {[
                {
                  key: "category",
                  label: "Category",
                  opts: [
                    { v: "all", l: "All Categories" },
                    ...categoryOptions.map((c) => ({ v: c.id, l: c.name })),
                  ],
                },
                {
                  key: "brand",
                  label: "Brand",
                  opts: [
                    { v: "all", l: "All Brands" },
                    ...brandOptions.map((b) => ({ v: b.id, l: b.name })),
                  ],
                },
                {
                  key: "stock",
                  label: "Stock",
                  opts: [
                    { v: "all", l: "All Stock" },
                    { v: "in-stock", l: "In Stock" },
                    { v: "low-stock", l: "Low Stock" },
                    { v: "out-of-stock", l: "Out of Stock" },
                  ],
                },
                {
                  key: "status",
                  label: "Status",
                  opts: [
                    { v: "all", l: "All Status" },
                    { v: "active", l: "Active" },
                    { v: "inactive", l: "Inactive" },
                    { v: "draft", l: "Draft" },
                  ],
                },
                {
                  key: "recommended",
                  label: "Rec.",
                  opts: [
                    { v: "all", l: "All" },
                    { v: "recommended", l: "Recommended" },
                    { v: "not-recommended", l: "Not Recommended" },
                  ],
                },
              ].map((f) => (
                <div key={f.key} className="relative">
                  <select
                    value={filters[f.key]}
                    onChange={(e) => updateFilter(f.key, e.target.value)}
                    className="h-9 w-full appearance-none rounded-lg border border-slate-200 bg-white pl-3 pr-7 text-xs font-medium text-slate-600 outline-none focus:border-blue-400"
                  >
                    {f.opts.map((o) => (
                      <option key={o.v} value={o.v}>
                        {o.l}
                      </option>
                    ))}
                  </select>
                  <ChevronDown
                    size={11}
                    className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400"
                  />
                </div>
              ))}
              {hasFilters && (
                <button
                  type="button"
                  onClick={resetFilters}
                  className="h-9 rounded-lg border border-slate-200 px-3 text-xs font-medium text-slate-500 hover:bg-slate-50"
                >
                  Clear all
                </button>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Table */}
      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
        <div className="flex items-center justify-between px-5 py-3.5">
          <p className="text-sm text-slate-500">
            <span className="font-semibold text-slate-800">
              {filteredProducts.length}
            </span>{" "}
            of {allProducts.length} products
            {hasFilters && (
              <span className="ml-2 rounded-full bg-blue-50 px-2 py-0.5 text-[11px] font-semibold text-blue-500">
                Filtered
              </span>
            )}
          </p>
        </div>

        {filteredProducts.length === 0 ? (
          <div className="border-t border-slate-100 p-8">
            <EmptyState
              title="No products found"
              subtitle="Try adjusting your filters or add a new product."
            />
          </div>
        ) : (
          <>
            {/* Desktop table */}
            <div className="hidden max-h-[calc(100dvh-340px)] overflow-auto md:block">
              <table className="w-full min-w-[840px] border-collapse">
                <thead className="sticky top-0 z-10 bg-slate-50">
                  <tr>
                    <th className="px-5 py-3">
                      <input
                        type="checkbox"
                        checked={
                          selectedIds.size === filteredProducts.length &&
                          filteredProducts.length > 0
                        }
                        onChange={toggleSelectAll}
                        className="h-3.5 w-3.5 accent-blue-500"
                      />
                    </th>
                    <th className="px-5 py-3 text-left text-[11px] font-semibold uppercase tracking-widest text-slate-400">
                      Product
                    </th>
                    <th className="px-5 py-3 text-left text-[11px] font-semibold uppercase tracking-widest text-slate-400">
                      Category · Brand
                    </th>
                    <th className="px-5 py-3 text-left">
                      <SortableHeader
                        label="Stock"
                        sortKey="stock"
                        currentSort={filters.sort}
                        onSort={(v) => updateFilter("sort", v)}
                      />
                    </th>
                    <th className="px-5 py-3 text-left">
                      <SortableHeader
                        label="Price"
                        sortKey="price"
                        currentSort={filters.sort}
                        onSort={(v) => updateFilter("sort", v)}
                      />
                    </th>
                    <th className="px-5 py-3 text-left text-[11px] font-semibold uppercase tracking-widest text-slate-400">
                      Status
                    </th>
                    <th className="px-5 py-3" />
                  </tr>
                </thead>
                <tbody>
                  {filteredProducts.map((product) => {
                    const stock = Number(product.stock || 0);
                    const isSelected = selectedIds.has(product.id);
                    return (
                      <tr
                        key={product.id}
                        className={`border-t border-slate-100 transition ${isSelected ? "bg-blue-50/50" : "hover:bg-slate-50/60"}`}
                      >
                        <td className="px-5 py-3.5">
                          <input
                            type="checkbox"
                            checked={isSelected}
                            onChange={() => toggleSelect(product.id)}
                            className="h-3.5 w-3.5 accent-blue-500"
                          />
                        </td>
                        <td className="px-5 py-3.5">
                          <button
                            type="button"
                            onClick={() => openDetails(product)}
                            className="flex min-w-0 items-center gap-3 text-left"
                            title="View product details"
                          >
                            <img
                              src={product.image || "/logo.png"}
                              alt={product.title}
                              className="h-11 w-11 rounded-xl bg-slate-100 object-cover"
                            />
                            <div className="min-w-0">
                              <p className="truncate text-sm font-semibold text-slate-800">
                                {product.title}
                              </p>
                              <p className="truncate text-xs text-slate-400">
                                {product.slug}
                              </p>
                            </div>
                          </button>
                        </td>
                        <td className="px-5 py-3.5">
                          <p className="text-sm font-medium text-slate-700">
                            {product.category || "—"}
                          </p>
                          <p className="text-xs text-slate-400">
                            {product.brand || ""}
                          </p>
                        </td>
                        <td className="px-5 py-3.5">
                          <InlineStockEditor
                            value={stock}
                            onSave={(n) => handleInlineStock(product, n)}
                          />
                        </td>
                        <td className="px-5 py-3.5">
                          <p className="text-sm font-semibold text-slate-800">
                            {formatMoney(product.price)}
                          </p>
                          {product.oldPrice > 0 && (
                            <p className="text-xs text-slate-400 line-through">
                              {formatMoney(product.oldPrice)}
                            </p>
                          )}
                        </td>
                        <td className="px-5 py-3.5">
                          <StatusBadge status={product.status} />
                        </td>
                        <td className="px-5 py-3.5">
                          <div className="flex items-center justify-end gap-1.5">
                            <button
                              type="button"
                              onClick={() => openDetails(product)}
                              title="View details"
                              className="grid h-8 w-8 place-items-center rounded-lg border border-slate-200 text-slate-400 hover:bg-slate-50"
                            >
                              <Eye size={13} />
                            </button>
                            <button
                              type="button"
                              onClick={() => handleToggleRecommended(product)}
                              title="Toggle recommended"
                              className={`grid h-8 w-8 place-items-center rounded-lg border transition ${product.recommended ? "border-amber-200 bg-amber-50 text-amber-500" : "border-slate-200 text-slate-400 hover:bg-slate-50"}`}
                            >
                              <Star
                                size={13}
                                fill={
                                  product.recommended ? "currentColor" : "none"
                                }
                              />
                            </button>
                            <button
                              type="button"
                              onClick={() => duplicateProduct(product)}
                              title="Duplicate"
                              className="grid h-8 w-8 place-items-center rounded-lg border border-slate-200 text-slate-400 hover:bg-slate-50"
                            >
                              <svg
                                width="13"
                                height="13"
                                viewBox="0 0 24 24"
                                fill="none"
                                stroke="currentColor"
                                strokeWidth="2.2"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                              >
                                <rect
                                  x="9"
                                  y="9"
                                  width="13"
                                  height="13"
                                  rx="2"
                                  ry="2"
                                />
                                <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
                              </svg>
                            </button>
                            <button
                              type="button"
                              onClick={() => openModal(product)}
                              title="Edit"
                              className="grid h-8 w-8 place-items-center rounded-lg border border-slate-200 text-blue-500 hover:bg-blue-50 hover:border-blue-200"
                            >
                              <Edit3 size={13} />
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDelete(product)}
                              title="Delete"
                              className="grid h-8 w-8 place-items-center rounded-lg border border-slate-200 text-red-400 hover:bg-red-50 hover:border-red-200"
                            >
                              <Trash2 size={13} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* Mobile cards */}
            <div className="grid max-h-[calc(100dvh-360px)] gap-2.5 overflow-y-auto p-3 md:hidden">
              {filteredProducts.map((product) => {
                const stock = Number(product.stock || 0);
                const isSelected = selectedIds.has(product.id);
                return (
                  <article
                    key={product.id}
                    className={`rounded-xl border p-3 transition ${isSelected ? "border-blue-200 bg-blue-50/40" : "border-slate-100 bg-white"}`}
                  >
                    <div className="flex gap-3">
                      <div className="relative shrink-0">
                        <img
                          src={product.image || "/logo.png"}
                          alt={product.title}
                          className="h-16 w-16 rounded-xl bg-slate-100 object-cover"
                        />
                        <input
                          type="checkbox"
                          checked={isSelected}
                          onChange={() => toggleSelect(product.id)}
                          className="absolute left-1 top-1 h-3.5 w-3.5 accent-blue-500"
                        />
                      </div>
                      <div className="min-w-0 flex-1">
                        <button
                          type="button"
                          onClick={() => openDetails(product)}
                          className="line-clamp-2 text-left text-sm font-semibold text-slate-800"
                        >
                          {product.title}
                        </button>
                        <p className="mt-0.5 text-xs text-slate-400">
                          {product.category} · {product.brand}
                        </p>
                        <div className="mt-1 flex items-baseline gap-2">
                          <span
                            className="text-sm font-bold"
                            style={{ color: BLUE }}
                          >
                            {formatMoney(product.price)}
                          </span>
                          {product.oldPrice > 0 && (
                            <span className="text-xs text-slate-400 line-through">
                              {formatMoney(product.oldPrice)}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>

                    <div className="mt-2.5 flex items-center gap-2">
                      <InlineStockEditor
                        value={stock}
                        onSave={(n) => handleInlineStock(product, n)}
                      />
                      <StatusBadge status={product.status} />
                      {product.recommended && (
                        <span className="rounded-full bg-amber-50 px-2 py-0.5 text-[10px] font-semibold text-amber-600">
                          ★ Rec.
                        </span>
                      )}
                    </div>

                    <div className="mt-2.5 grid grid-cols-5 gap-1.5">
                      <button
                        type="button"
                        onClick={() => openDetails(product)}
                        className="inline-flex h-9 items-center justify-center rounded-lg border border-slate-200 text-slate-400"
                        title="View details"
                      >
                        <Eye size={14} />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleToggleRecommended(product)}
                        className={`inline-flex h-9 items-center justify-center rounded-lg border ${product.recommended ? "border-amber-200 bg-amber-50 text-amber-500" : "border-slate-200 text-slate-400"}`}
                      >
                        <Star
                          size={14}
                          fill={product.recommended ? "currentColor" : "none"}
                        />
                      </button>
                      <button
                        type="button"
                        onClick={() => duplicateProduct(product)}
                        className="inline-flex h-9 items-center justify-center rounded-lg border border-slate-200 text-slate-400"
                      >
                        <svg
                          width="14"
                          height="14"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="2.2"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        >
                          <rect x="9" y="9" width="13" height="13" rx="2" />
                          <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
                        </svg>
                      </button>
                      <button
                        type="button"
                        onClick={() => openModal(product)}
                        className="inline-flex h-9 items-center justify-center rounded-lg border border-blue-100 text-blue-500"
                      >
                        <Edit3 size={14} />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDelete(product)}
                        className="inline-flex h-9 items-center justify-center rounded-lg border border-red-100 text-red-400"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>
          </>
        )}
      </div>

      {/* Floating bulk bar */}
      <BulkBar
        count={selectedIds.size}
        onDelete={handleBulkDelete}
        onClear={() => setSelectedIds(new Set())}
      />

      <ProductModal
        open={modalOpen}
        onClose={closeModal}
        form={form}
        setForm={setForm}
        editingId={editingId}
        categories={categories}
        subCategories={subCategories}
        brands={brands}
        onSubmit={handleSubmit}
        loading={action.loading}
      />

      <ProductDetailsModal
        open={Boolean(detailProduct)}
        product={detailProduct}
        onClose={closeDetails}
        onEdit={editFromDetails}
      />
    </div>
  );
}

export default Products;
