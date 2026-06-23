import { useEffect, useMemo, useState } from "react";
import {
  Edit3,
  FolderTree,
  ImagePlus,
  Layers3,
  Plus,
  Save,
  Search,
  Trash2,
  X,
} from "lucide-react";

import EmptyState from "../components/ui/EmptyState";
import PageHeader from "../components/ui/PageHeader";

import useAsyncAction from "../hooks/useAsyncActions";
import useCollectionAdmin from "../hooks/useCollectionAdmin";

import api from "../services/api";
import { getId, getTitle } from "../utils/normalize";

const inputClass =
  "h-11 w-full rounded-xl border border-slate-200 bg-white px-4 text-sm font-bold text-[#0D1B3E] outline-none transition placeholder:text-slate-400 focus:border-[#015DF0] focus:ring-4 focus:ring-[#015DF0]/10 disabled:bg-slate-50 disabled:text-slate-400";

const defaultCategoryForm = {
  name: "",
  slug: "",
  image: "",
};

const defaultSubCategoryForm = {
  name: "",
  slug: "",
  category: "",
  image: "",
};

const toSlug = (value) =>
  String(value || "")
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

const getRefId = (value) => {
  if (!value) return "";
  if (typeof value === "string") return value.trim();
  if (value._id) return String(value._id);
  if (value.id) return String(value.id);
  if (value.$oid) return String(value.$oid);
  return "";
};

const getProductSubCategoryId = (product) =>
  getRefId(product?.subCategory) ||
  getRefId(product?.subcategory) ||
  getRefId(product?.subCategoryId) ||
  getRefId(product?.subcategoryId) ||
  getRefId(product?.sub_category);

const getListFromResponse = (payload) => {
  if (Array.isArray(payload)) return payload;

  const keys = ["products", "data", "docs", "items", "results", "product"];

  for (const key of keys) {
    const value = payload?.[key];
    if (Array.isArray(value)) return value;
    if (Array.isArray(value?.data)) return value.data;
    if (Array.isArray(value?.docs)) return value.docs;
    if (Array.isArray(value?.items)) return value.items;
    if (Array.isArray(value?.results)) return value.results;
  }

  return [];
};

const normalizeLookup = (value) =>
  String(value || "")
    .trim()
    .toLowerCase();

const getProductSubCategoryLookups = (product) =>
  [
    getProductSubCategoryId(product),
    product?.subCategory?.slug,
    product?.subcategory?.slug,
    product?.sub_category?.slug,
    product?.subCategory?.name,
    product?.subcategory?.name,
    product?.sub_category?.name,
    product?.subCategoryName,
    product?.subcategoryName,
    product?.sub_category_name,
    product?.subCategoryTitle,
    product?.subcategoryTitle,
  ]
    .map(normalizeLookup)
    .filter(Boolean);

const productBelongsToSubCategory = (product, subCategory) => {
  const targets = [
    getRefId(subCategory),
    subCategory?.slug,
    getTitle(subCategory),
    subCategory?.name,
  ]
    .map(normalizeLookup)
    .filter(Boolean);

  if (targets.length === 0) return false;

  const productLookups = getProductSubCategoryLookups(product);
  return productLookups.some((value) => targets.includes(value));
};

const getProductLabel = (product) =>
  getTitle(product) || product?.name || product?.slug || "Untitled product";

function Field({ label, children }) {
  return (
    <div className="min-w-0">
      {label && (
        <label className="mb-1.5 block text-[11px] font-black uppercase tracking-[0.16em] text-slate-500">
          {label}
        </label>
      )}
      {children}
    </div>
  );
}

function CategoryModal({
  open,
  mode,
  categoryForm,
  subForm,
  setCategoryForm,
  setSubForm,
  categories,
  editingItem,
  onClose,
  onSubmit,
  loading,
}) {
  if (!open) return null;

  const isCategory = mode === "category";
  const title = editingItem
    ? isCategory
      ? "Edit Category"
      : "Edit Sub-Category"
    : isCategory
      ? "Add Category"
      : "Add Sub-Category";

  const subtitle = isCategory
    ? "Create top-level storefront categories."
    : "Assign sub-categories to a parent category.";

  const updateCategoryForm = (key, value) => {
    setCategoryForm((prev) => ({
      ...prev,
      [key]: value,
      ...(key === "name" ? { slug: toSlug(value) } : {}),
    }));
  };

  const updateSubForm = (key, value) => {
    setSubForm((prev) => ({
      ...prev,
      [key]: value,
      ...(key === "name" ? { slug: toSlug(value) } : {}),
    }));
  };

  const activeImage = isCategory ? categoryForm.image : subForm.image;

  return (
    <div className="fixed inset-0 z-[9999] flex items-start justify-center overflow-y-auto bg-[#0D1B3E]/60 px-3 py-5 backdrop-blur-sm sm:px-5 sm:py-8">
      <div className="w-full max-w-2xl overflow-hidden rounded-2xl bg-[#F7F9FC] shadow-2xl">
        <div className="flex items-center justify-between gap-4 bg-[#0D1B3E] px-5 py-4 text-white">
          <div className="flex min-w-0 items-center gap-3">
            <div
              className={`grid h-11 w-11 shrink-0 place-items-center rounded-xl ${
                isCategory
                  ? "bg-[#FEEE00] text-[#0D1B3E]"
                  : "bg-[#015DF0] text-white"
              }`}
            >
              {isCategory ? <FolderTree size={20} /> : <Layers3 size={20} />}
            </div>

            <div className="min-w-0">
              <h2 className="truncate text-lg font-black">{title}</h2>
              <p className="text-xs font-semibold text-white/60">{subtitle}</p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="grid h-10 w-10 shrink-0 place-items-center rounded-xl border border-white/10 bg-white/10 text-white transition hover:bg-white/15"
          >
            <X size={18} />
          </button>
        </div>

        <form onSubmit={onSubmit}>
          <div className="space-y-4 p-4 sm:p-5">
            {isCategory ? (
              <>
                <Field label="Category Name">
                  <input
                    value={categoryForm.name}
                    onChange={(event) =>
                      updateCategoryForm("name", event.target.value)
                    }
                    placeholder="e.g. Mobiles"
                    required
                    className={inputClass}
                  />
                </Field>

                <Field label="Slug">
                  <input
                    value={categoryForm.slug}
                    onChange={(event) =>
                      updateCategoryForm("slug", event.target.value)
                    }
                    placeholder="mobiles"
                    required
                    className={inputClass}
                  />
                </Field>

                <Field label="Image URL">
                  <input
                    value={categoryForm.image}
                    onChange={(event) =>
                      updateCategoryForm("image", event.target.value)
                    }
                    placeholder="https://..."
                    className={inputClass}
                  />
                </Field>
              </>
            ) : (
              <>
                <Field label="Parent Category">
                  <select
                    value={subForm.category}
                    onChange={(event) =>
                      updateSubForm("category", event.target.value)
                    }
                    required
                    className={inputClass}
                  >
                    <option value="">Select parent category</option>
                    {categories.map((category) => (
                      <option
                        key={getRefId(category)}
                        value={getRefId(category)}
                      >
                        {getTitle(category)}
                      </option>
                    ))}
                  </select>
                </Field>

                <Field label="Sub-Category Name">
                  <input
                    value={subForm.name}
                    onChange={(event) =>
                      updateSubForm("name", event.target.value)
                    }
                    placeholder="e.g. iPhone 17 Series"
                    required
                    className={inputClass}
                  />
                </Field>

                <Field label="Slug">
                  <input
                    value={subForm.slug}
                    onChange={(event) =>
                      updateSubForm("slug", event.target.value)
                    }
                    placeholder="iphone-17-series"
                    required
                    className={inputClass}
                  />
                </Field>

                <Field label="Image URL">
                  <input
                    value={subForm.image}
                    onChange={(event) =>
                      updateSubForm("image", event.target.value)
                    }
                    placeholder="https://..."
                    className={inputClass}
                  />
                </Field>
              </>
            )}

            <div className="rounded-2xl border border-slate-200 bg-white p-4">
              <div className="mb-3 flex items-center gap-3">
                <div className="grid h-10 w-10 place-items-center rounded-xl bg-blue-50 text-[#015DF0]">
                  <ImagePlus size={18} />
                </div>
                <div>
                  <h3 className="font-black text-[#0D1B3E]">Image Preview</h3>
                  <p className="text-xs font-semibold text-slate-500">
                    Preview appears when image URL is valid.
                  </p>
                </div>
              </div>

              {activeImage ? (
                <div className="overflow-hidden rounded-xl border border-slate-200 bg-slate-50">
                  <img
                    src={activeImage}
                    alt="Preview"
                    className="h-48 w-full object-cover"
                    onError={(event) => {
                      event.currentTarget.style.display = "none";
                    }}
                  />
                </div>
              ) : (
                <div className="grid h-32 place-items-center rounded-xl border border-dashed border-slate-300 text-sm font-bold text-slate-400">
                  No image selected
                </div>
              )}
            </div>
          </div>

          <div className="border-t border-slate-200 bg-white px-4 py-4 sm:px-5">
            <div className="flex flex-col gap-3 sm:flex-row">
              <button
                type="button"
                onClick={onClose}
                className="h-11 rounded-xl border border-slate-200 bg-white px-6 text-sm font-black text-slate-600 transition hover:bg-slate-50"
              >
                Cancel
              </button>

              <button
                type="submit"
                disabled={loading}
                className="inline-flex h-11 flex-1 items-center justify-center gap-2 rounded-xl bg-[#015DF0] text-sm font-black text-white shadow-[0_10px_24px_rgba(1,93,240,0.25)] transition hover:bg-[#0A4CD6] disabled:opacity-60"
              >
                {loading ? (
                  <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white" />
                ) : (
                  <>
                    {editingItem ? <Save size={16} /> : <Plus size={16} />}
                    {editingItem ? "Update" : "Save"}
                  </>
                )}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}

function DeleteReassignModal({
  request,
  categories,
  subCategories,
  onClose,
  onConfirm,
  loading,
}) {
  const [moveMode, setMoveMode] = useState("existing");
  const [targetId, setTargetId] = useState("");
  const [newForm, setNewForm] = useState(defaultCategoryForm);

  const isCategory = request?.type === "category";
  const itemId = getRefId(request?.item);

  useEffect(() => {
    if (!request?.open) return;

    setMoveMode("existing");
    setTargetId("");
    setNewForm(
      request.type === "category"
        ? defaultCategoryForm
        : {
            ...defaultSubCategoryForm,
            category: getRefId(request.item?.category),
          },
    );
  }, [itemId, request?.open, request?.type]);

  if (!request?.open) return null;

  const itemTitle = getTitle(request.item);
  const dependencyLabel = isCategory ? "sub-categories" : "products";
  const dependencies = request.dependencies || [];

  const existingTargets = isCategory
    ? categories.filter(
        (category) => getRefId(category) !== getRefId(request.item),
      )
    : subCategories.filter(
        (subCategory) => getRefId(subCategory) !== getRefId(request.item),
      );

  const canDeleteDirectly = dependencies.length === 0;
  const createLabel = isCategory ? "New Category" : "New Sub-Category";
  const existingLabel = isCategory
    ? "Existing Category"
    : "Existing Sub-Category";

  const updateNewForm = (key, value) => {
    setNewForm((prev) => ({
      ...prev,
      [key]: value,
      ...(key === "name" ? { slug: toSlug(value) } : {}),
    }));
  };

  const handleSubmit = (event) => {
    event.preventDefault();

    if (!canDeleteDirectly && moveMode === "existing" && !targetId) return;
    if (!canDeleteDirectly && moveMode === "new" && !newForm.name.trim())
      return;

    onConfirm({
      moveMode: canDeleteDirectly ? "delete-only" : moveMode,
      targetId,
      newItem: newForm,
    });
  };

  return (
    <div className="fixed inset-0 z-[10000] flex items-start justify-center overflow-y-auto bg-[#0D1B3E]/60 px-3 py-5 backdrop-blur-sm sm:px-5 sm:py-8">
      <div className="w-full max-w-3xl overflow-hidden rounded-2xl bg-[#F7F9FC] shadow-2xl">
        <div className="flex items-center justify-between gap-4 bg-[#0D1B3E] px-5 py-4 text-white">
          <div className="min-w-0">
            <h2 className="truncate text-lg font-black">
              Delete {isCategory ? "Category" : "Sub-Category"}
            </h2>
            <p className="text-xs font-semibold text-white/60">
              Reassign linked data before deleting "{itemTitle}".
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="grid h-10 w-10 shrink-0 place-items-center rounded-xl border border-white/10 bg-white/10 text-white transition hover:bg-white/15"
          >
            <X size={18} />
          </button>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="space-y-4 p-4 sm:p-5">
            <div className="rounded-2xl border border-amber-100 bg-amber-50 p-4">
              <p className="text-sm font-black text-amber-900">
                {canDeleteDirectly
                  ? `No linked ${dependencyLabel} found. You can delete safely.`
                  : `${dependencies.length} linked ${dependencyLabel} found. Choose where they should move before deleting.`}
              </p>
            </div>

            {!canDeleteDirectly && (
              <>
                <div className="rounded-2xl border border-slate-200 bg-white p-4">
                  <h3 className="text-sm font-black text-[#0D1B3E]">
                    Linked {dependencyLabel}
                  </h3>
                  <div className="mt-3 max-h-44 space-y-2 overflow-y-auto pr-1">
                    {dependencies.map((dependency) => (
                      <div
                        key={
                          getRefId(dependency) || getProductLabel(dependency)
                        }
                        className="flex items-center justify-between gap-3 rounded-xl bg-slate-50 px-3 py-2"
                      >
                        <span className="min-w-0 truncate text-sm font-bold text-slate-700">
                          {isCategory
                            ? getTitle(dependency)
                            : getProductLabel(dependency)}
                        </span>
                        <span className="shrink-0 rounded-full bg-white px-2 py-1 text-[10px] font-black uppercase tracking-wide text-slate-400">
                          {isCategory ? "Sub" : "Product"}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="grid gap-3 sm:grid-cols-2">
                  <label
                    className={`rounded-2xl border p-4 transition ${
                      moveMode === "existing"
                        ? "border-[#015DF0] bg-blue-50"
                        : "border-slate-200 bg-white"
                    }`}
                  >
                    <div className="flex items-center gap-2">
                      <input
                        type="radio"
                        name="moveMode"
                        checked={moveMode === "existing"}
                        onChange={() => setMoveMode("existing")}
                        className="accent-[#015DF0]"
                      />
                      <span className="text-sm font-black text-[#0D1B3E]">
                        Move to {existingLabel}
                      </span>
                    </div>
                  </label>

                  <label
                    className={`rounded-2xl border p-4 transition ${
                      moveMode === "new"
                        ? "border-[#015DF0] bg-blue-50"
                        : "border-slate-200 bg-white"
                    }`}
                  >
                    <div className="flex items-center gap-2">
                      <input
                        type="radio"
                        name="moveMode"
                        checked={moveMode === "new"}
                        onChange={() => setMoveMode("new")}
                        className="accent-[#015DF0]"
                      />
                      <span className="text-sm font-black text-[#0D1B3E]">
                        Create {createLabel}
                      </span>
                    </div>
                  </label>
                </div>

                {moveMode === "existing" ? (
                  <Field label={`Select ${existingLabel}`}>
                    <select
                      value={targetId}
                      onChange={(event) => setTargetId(event.target.value)}
                      required
                      className={inputClass}
                    >
                      <option value="">Choose destination</option>
                      {existingTargets.map((target) => (
                        <option key={getRefId(target)} value={getRefId(target)}>
                          {getTitle(target)}
                        </option>
                      ))}
                    </select>
                  </Field>
                ) : (
                  <div className="grid gap-3 sm:grid-cols-2">
                    {!isCategory && (
                      <Field label="Parent Category">
                        <select
                          value={newForm.category}
                          onChange={(event) =>
                            updateNewForm("category", event.target.value)
                          }
                          required
                          className={inputClass}
                        >
                          <option value="">Select parent category</option>
                          {categories.map((category) => (
                            <option
                              key={getRefId(category)}
                              value={getRefId(category)}
                            >
                              {getTitle(category)}
                            </option>
                          ))}
                        </select>
                      </Field>
                    )}

                    <Field label={`${createLabel} Name`}>
                      <input
                        value={newForm.name}
                        onChange={(event) =>
                          updateNewForm("name", event.target.value)
                        }
                        placeholder={
                          isCategory ? "New category" : "New sub-category"
                        }
                        required
                        className={inputClass}
                      />
                    </Field>

                    <Field label="Slug">
                      <input
                        value={newForm.slug}
                        onChange={(event) =>
                          updateNewForm("slug", event.target.value)
                        }
                        placeholder="new-slug"
                        required
                        className={inputClass}
                      />
                    </Field>

                    <Field label="Image URL">
                      <input
                        value={newForm.image}
                        onChange={(event) =>
                          updateNewForm("image", event.target.value)
                        }
                        placeholder="https://..."
                        className={inputClass}
                      />
                    </Field>
                  </div>
                )}
              </>
            )}
          </div>

          <div className="border-t border-slate-200 bg-white px-4 py-4 sm:px-5">
            <div className="flex flex-col gap-3 sm:flex-row">
              <button
                type="button"
                onClick={onClose}
                className="h-11 rounded-xl border border-slate-200 bg-white px-6 text-sm font-black text-slate-600 transition hover:bg-slate-50"
              >
                Cancel
              </button>

              <button
                type="submit"
                disabled={loading}
                className="inline-flex h-11 flex-1 items-center justify-center gap-2 rounded-xl bg-red-600 text-sm font-black text-white shadow-[0_10px_24px_rgba(220,38,38,0.22)] transition hover:bg-red-700 disabled:opacity-60"
              >
                {loading ? (
                  <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white" />
                ) : (
                  <>
                    <Trash2 size={16} />
                    {canDeleteDirectly ? "Delete" : "Reassign and Delete"}
                  </>
                )}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}

function Categories({
  categories = [],
  subCategories = [],
  products = [],
  refresh,
}) {
  const [categoryForm, setCategoryForm] = useState(defaultCategoryForm);
  const [subForm, setSubForm] = useState(defaultSubCategoryForm);
  const [modalOpen, setModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState("category");
  const [editingItem, setEditingItem] = useState(null);
  const [deleteRequest, setDeleteRequest] = useState(null);
  const [query, setQuery] = useState("");

  const action = useAsyncAction();

  const categoryApi = useCollectionAdmin({
    endpoint: "/categories",
    refresh,
  });

  const subCategoryApi = useCollectionAdmin({
    endpoint: "/subcategories",
    refresh,
  });

  const groupedCategories = useMemo(() => {
    return categories.map((category) => {
      const categoryId = getRefId(category);

      const children = subCategories.filter((subCategory) => {
        const parentId = getRefId(subCategory.category);
        return parentId && parentId === categoryId;
      });

      return {
        ...category,
        children,
      };
    });
  }, [categories, subCategories]);

  const orphanSubCategories = useMemo(
    () =>
      subCategories.filter((subCategory) => !getRefId(subCategory.category)),
    [subCategories],
  );

  const getLinkedProductsForSubCategory = (
    subCategory,
    sourceProducts = products,
  ) =>
    sourceProducts.filter((product) =>
      productBelongsToSubCategory(product, subCategory),
    );

  const filteredCategories = useMemo(() => {
    const term = query.trim().toLowerCase();

    if (!term) return groupedCategories;

    return groupedCategories.filter((category) => {
      const categoryText =
        `${getTitle(category)} ${category.slug}`.toLowerCase();

      const childMatch = category.children.some((subCategory) =>
        `${getTitle(subCategory)} ${subCategory.slug}`
          .toLowerCase()
          .includes(term),
      );

      return categoryText.includes(term) || childMatch;
    });
  }, [groupedCategories, query]);

  const openCategoryModal = (category = null) => {
    setModalMode("category");
    setEditingItem(category);

    setCategoryForm(
      category
        ? {
            name: category.name || "",
            slug: category.slug || "",
            image: category.image || "",
          }
        : defaultCategoryForm,
    );

    setModalOpen(true);
  };

  const openSubCategoryModal = (subCategory = null) => {
    const subCategoryId = getRefId(subCategory);
    const isEditing = Boolean(subCategoryId);
    const parentCategoryId = getRefId(subCategory?.category);

    setModalMode("subcategory");
    setEditingItem(isEditing ? subCategory : null);

    setSubForm(
      isEditing
        ? {
            name: subCategory.name || "",
            slug: subCategory.slug || "",
            category: parentCategoryId,
            image: subCategory.image || "",
          }
        : {
            ...defaultSubCategoryForm,
            category: parentCategoryId,
          },
    );

    setModalOpen(true);
  };

  const closeModal = () => {
    setModalOpen(false);
    setEditingItem(null);
    setCategoryForm(defaultCategoryForm);
    setSubForm(defaultSubCategoryForm);
    action.reset?.();
  };

  const submitModal = async (event) => {
    event.preventDefault();

    if (modalMode === "category") {
      await action.run(async () => {
        if (editingItem) {
          await categoryApi.updateItem(getId(editingItem), categoryForm);
        } else {
          await categoryApi.createItem(categoryForm);
        }

        closeModal();
      });

      return;
    }

    await action.run(async () => {
      if (editingItem) {
        await subCategoryApi.updateItem(getId(editingItem), subForm);
      } else {
        await subCategoryApi.createItem(subForm);
      }

      closeModal();
    });
  };

  const removeCategory = async (item) => {
    const group = groupedCategories.find(
      (entry) => getRefId(entry) === getRefId(item),
    );

    setDeleteRequest({
      open: true,
      type: "category",
      item,
      dependencies: group?.children || [],
    });
  };

  const removeSubCategory = async (item) => {
    await action.run(async () => {
      let sourceProducts = products;

      try {
        const { data } = await api.get("/products?limit=1000");
        const fetchedProducts = getListFromResponse(data);
        if (fetchedProducts.length > 0) {
          sourceProducts = fetchedProducts;
        }
      } catch {
        sourceProducts = products;
      }

      setDeleteRequest({
        open: true,
        type: "subcategory",
        item,
        dependencies: getLinkedProductsForSubCategory(item, sourceProducts),
      });
    });
  };

  const closeDeleteModal = () => {
    setDeleteRequest(null);
    action.reset?.();
  };

  const confirmDeleteRequest = async ({ moveMode, targetId, newItem }) => {
    if (!deleteRequest?.item) return;

    await action.run(async () => {
      const itemId = getId(deleteRequest.item);

      if (deleteRequest.type === "category") {
        const payload =
          moveMode === "existing"
            ? { moveSubCategoriesTo: targetId }
            : moveMode === "new"
              ? { createCategory: newItem }
              : {};

        await api.delete(`/categories/${itemId}`, { data: payload });
      } else {
        const payload =
          moveMode === "existing"
            ? { moveProductsTo: targetId }
            : moveMode === "new"
              ? { createSubCategory: newItem }
              : {};

        await api.delete(`/subcategories/${itemId}`, { data: payload });
      }

      await refresh?.();
      closeDeleteModal();
    });
  };

  return (
    <div className="space-y-5">
      <PageHeader
        title="Categories"
        subtitle="Manage parent categories and sub-categories for your storefront navigation."
      />

      {action.error && (
        <div className="rounded-xl border border-red-100 bg-red-50 px-4 py-3 text-sm font-black text-red-700">
          {action.error}
        </div>
      )}

      {orphanSubCategories.length > 0 && (
        <div className="rounded-xl border border-yellow-100 bg-yellow-50 px-4 py-3 text-sm font-black text-yellow-800">
          {orphanSubCategories.length} sub-category item
          {orphanSubCategories.length !== 1 ? "s are" : " is"} missing a parent
          category.
        </div>
      )}

      <div className="rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="flex flex-col gap-3 border-b border-slate-100 px-4 py-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-xl font-black text-[#0D1B3E]">
              Category Structure
            </h2>
            <p className="text-sm font-semibold text-slate-500">
              {categories.length} categories - {subCategories.length}{" "}
              sub-categories
            </p>
          </div>

          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            <label className="flex h-11 min-w-0 items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 sm:w-72">
              <Search size={17} className="text-slate-400" />
              <input
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Search categories..."
                className="min-w-0 flex-1 border-0 bg-transparent text-sm font-bold outline-none"
              />
            </label>

            <button
              type="button"
              onClick={() => openSubCategoryModal()}
              className="inline-flex h-11 items-center justify-center gap-2 rounded-xl border border-[#015DF0]/15 bg-blue-50 px-4 text-sm font-black text-[#015DF0] transition hover:bg-blue-100"
            >
              <Layers3 size={16} />
              Add Sub
            </button>

            <button
              type="button"
              onClick={() => openCategoryModal()}
              className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-[#015DF0] px-5 text-sm font-black text-white shadow-[0_10px_24px_rgba(1,93,240,0.22)] transition hover:bg-[#0A4CD6]"
            >
              <Plus size={16} />
              Add Category
            </button>
          </div>
        </div>

        {filteredCategories.length === 0 ? (
          <div className="p-6">
            <EmptyState
              title="No categories found"
              subtitle="Create a parent category, then assign sub-categories under it."
            />
          </div>
        ) : (
          <>
            <div className="hidden overflow-x-auto md:block">
              <table className="w-full min-w-[900px] border-collapse">
                <thead>
                  <tr className="bg-slate-50 text-left">
                    <th className="px-5 py-4 text-xs font-black uppercase tracking-wide text-[#0D1B3E]">
                      Category Name
                    </th>
                    <th className="px-5 py-4 text-xs font-black uppercase tracking-wide text-[#0D1B3E]">
                      Slug
                    </th>
                    <th className="px-5 py-4 text-xs font-black uppercase tracking-wide text-[#0D1B3E]">
                      Sub-Categories
                    </th>
                    <th className="px-5 py-4 text-xs font-black uppercase tracking-wide text-[#0D1B3E]">
                      Status
                    </th>
                    <th className="px-5 py-4 text-right text-xs font-black uppercase tracking-wide text-[#0D1B3E]">
                      Edit
                    </th>
                  </tr>
                </thead>

                <tbody>
                  {filteredCategories.map((category) => (
                    <tr
                      key={getRefId(category)}
                      className="border-t border-slate-100 transition hover:bg-slate-50"
                    >
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-3">
                          <div className="grid h-11 w-11 shrink-0 place-items-center overflow-hidden rounded-xl bg-slate-100">
                            {category.image ? (
                              <img
                                src={category.image}
                                alt={getTitle(category)}
                                className="h-full w-full object-cover"
                              />
                            ) : (
                              <FolderTree
                                size={18}
                                className="text-[#015DF0]"
                              />
                            )}
                          </div>

                          <div className="min-w-0">
                            <p className="truncate text-sm font-black text-[#0D1B3E]">
                              {getTitle(category)}
                            </p>
                            <p className="truncate text-xs font-bold text-slate-400">
                              Parent category
                            </p>
                          </div>
                        </div>
                      </td>

                      <td className="px-5 py-4 text-sm font-bold text-slate-600">
                        /{category.slug}
                      </td>

                      <td className="px-5 py-4">
                        <div className="flex max-w-xl flex-wrap gap-2">
                          {category.children.length === 0 ? (
                            <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-black text-slate-400">
                              No sub-categories
                            </span>
                          ) : (
                            category.children.map((subCategory) => (
                              <span
                                key={getRefId(subCategory)}
                                className="inline-flex items-center gap-1 rounded-full bg-blue-50 px-3 py-1 text-xs font-black text-[#015DF0]"
                              >
                                {getTitle(subCategory)}
                                <button
                                  type="button"
                                  onClick={() =>
                                    openSubCategoryModal(subCategory)
                                  }
                                  title="Edit sub-category"
                                  className="ml-1 text-[#015DF0]/70 hover:text-[#015DF0]"
                                >
                                  <Edit3 size={11} />
                                </button>
                                <button
                                  type="button"
                                  onClick={() => removeSubCategory(subCategory)}
                                  title="Delete sub-category"
                                  className="ml-0.5 text-red-400 hover:text-red-600"
                                >
                                  <Trash2 size={11} />
                                </button>
                              </span>
                            ))
                          )}
                        </div>
                      </td>

                      <td className="px-5 py-4">
                        <span
                          className={`rounded-full px-3 py-1 text-xs font-black ${
                            category.isActive === false
                              ? "bg-red-50 text-red-600"
                              : "bg-emerald-50 text-emerald-600"
                          }`}
                        >
                          {category.isActive === false ? "Inactive" : "Active"}
                        </span>
                      </td>

                      <td className="px-5 py-4">
                        <div className="flex justify-end gap-2">
                          <button
                            type="button"
                            onClick={() => openSubCategoryModal({ category })}
                            className="grid h-9 w-9 place-items-center rounded-lg border border-blue-100 text-[#015DF0] transition hover:bg-blue-50"
                            title="Add sub-category"
                          >
                            <Layers3 size={15} />
                          </button>

                          <button
                            type="button"
                            onClick={() => openCategoryModal(category)}
                            className="grid h-9 w-9 place-items-center rounded-lg border border-blue-100 text-[#015DF0] transition hover:bg-blue-50"
                          >
                            <Edit3 size={15} />
                          </button>

                          <button
                            type="button"
                            onClick={() => removeCategory(category)}
                            className="grid h-9 w-9 place-items-center rounded-lg border border-red-100 text-red-600 transition hover:bg-red-50"
                          >
                            <Trash2 size={15} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="grid gap-3 p-3 md:hidden">
              {filteredCategories.map((category) => (
                <article
                  key={getRefId(category)}
                  className="rounded-2xl border border-slate-100 bg-white p-3 shadow-sm"
                >
                  <div className="flex gap-3">
                    <div className="grid h-20 w-20 shrink-0 place-items-center overflow-hidden rounded-xl bg-slate-100">
                      {category.image ? (
                        <img
                          src={category.image}
                          alt={getTitle(category)}
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        <FolderTree size={24} className="text-[#015DF0]" />
                      )}
                    </div>

                    <div className="min-w-0 flex-1">
                      <h3 className="line-clamp-2 text-sm font-black text-[#0D1B3E]">
                        {getTitle(category)}
                      </h3>
                      <p className="mt-1 text-xs font-bold text-slate-400">
                        /{category.slug}
                      </p>
                      <p className="mt-2 text-sm font-black text-[#015DF0]">
                        {category.children.length} sub-categories
                      </p>
                    </div>
                  </div>

                  {category.children.length > 0 && (
                    <div className="mt-3 flex flex-wrap gap-2">
                      {category.children.map((subCategory) => (
                        <span
                          key={getRefId(subCategory)}
                          className="inline-flex items-center gap-1 rounded-full bg-blue-50 px-3 py-1 text-xs font-black text-[#015DF0]"
                        >
                          {getTitle(subCategory)}
                          <button
                            type="button"
                            onClick={() => openSubCategoryModal(subCategory)}
                            title="Edit sub-category"
                            className="ml-1 text-[#015DF0]/70"
                          >
                            <Edit3 size={11} />
                          </button>
                          <button
                            type="button"
                            onClick={() => removeSubCategory(subCategory)}
                            title="Delete sub-category"
                            className="ml-0.5 text-red-400"
                          >
                            <Trash2 size={11} />
                          </button>
                        </span>
                      ))}
                    </div>
                  )}

                  <div className="mt-3 grid grid-cols-3 gap-2">
                    <button
                      type="button"
                      onClick={() => openSubCategoryModal({ category })}
                      className="inline-flex h-10 items-center justify-center rounded-xl border border-blue-100 text-[#015DF0]"
                    >
                      <Layers3 size={16} />
                    </button>

                    <button
                      type="button"
                      onClick={() => openCategoryModal(category)}
                      className="inline-flex h-10 items-center justify-center rounded-xl border border-blue-100 text-[#015DF0]"
                    >
                      <Edit3 size={16} />
                    </button>

                    <button
                      type="button"
                      onClick={() => removeCategory(category)}
                      className="inline-flex h-10 items-center justify-center rounded-xl border border-red-100 text-red-600"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                </article>
              ))}
            </div>
          </>
        )}
      </div>

      <CategoryModal
        open={modalOpen}
        mode={modalMode}
        categoryForm={categoryForm}
        subForm={subForm}
        setCategoryForm={setCategoryForm}
        setSubForm={setSubForm}
        categories={categories}
        editingItem={editingItem}
        onClose={closeModal}
        onSubmit={submitModal}
        loading={action.loading}
      />

      <DeleteReassignModal
        request={deleteRequest}
        categories={categories}
        subCategories={subCategories}
        onClose={closeDeleteModal}
        onConfirm={confirmDeleteRequest}
        loading={action.loading}
      />
    </div>
  );
}

export default Categories;
