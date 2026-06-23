import { useState } from "react";
import { Plus, Trash2, X } from "lucide-react";
import ActionButton from "../components/ui/ActionButton";
import DataTable from "../components/ui/DataTable";
import PageHeader from "../components/ui/PageHeader";
import Panel from "../components/ui/Panel";
import useAsyncAction from "../hooks/useAsyncActions";
import useCollectionAdmin from "../hooks/useCollectionAdmin";
import api from "../services/api";
import { getId, getTitle } from "../utils/normalize";

const inputClass =
  "h-12 rounded-xl border border-slate-200 px-4 font-bold outline-[#015DF0]";

const emptyBrand = { name: "", slug: "", logo: "" };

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

const getListFromResponse = (payload) => {
  if (Array.isArray(payload)) return payload;

  for (const key of ["products", "data", "docs", "items", "results"]) {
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

const getProductBrandLookups = (product) =>
  [
    getRefId(product?.brand),
    getRefId(product?.brandId),
    getRefId(product?.brand_id),
    product?.brand?.slug,
    product?.brand?.name,
    product?.brandName,
    product?.brandTitle,
    product?.brand_slug,
  ]
    .map(normalizeLookup)
    .filter(Boolean);

const productBelongsToBrand = (product, brand) => {
  const targets = [getRefId(brand), brand?.slug, getTitle(brand), brand?.name]
    .map(normalizeLookup)
    .filter(Boolean);

  if (targets.length === 0) return false;

  return getProductBrandLookups(product).some((value) =>
    targets.includes(value),
  );
};

const getProductLabel = (product) =>
  getTitle(product) || product?.name || product?.slug || "Untitled product";

function BrandDeleteModal({ request, brands, onClose, onConfirm, loading }) {
  const [moveMode, setMoveMode] = useState("existing");
  const [targetId, setTargetId] = useState("");
  const [newBrand, setNewBrand] = useState(emptyBrand);

  if (!request?.open) return null;

  const products = request.products || [];
  const canDeleteDirectly = products.length === 0;
  const existingTargets = brands.filter(
    (brand) => getRefId(brand) !== getRefId(request.brand),
  );

  const updateNewBrand = (key, value) => {
    setNewBrand((prev) => ({
      ...prev,
      [key]: value,
      ...(key === "name" ? { slug: toSlug(value) } : {}),
    }));
  };

  const submit = (event) => {
    event.preventDefault();

    if (!canDeleteDirectly && moveMode === "existing" && !targetId) return;
    if (!canDeleteDirectly && moveMode === "new" && !newBrand.name.trim())
      return;

    onConfirm({
      moveMode: canDeleteDirectly ? "delete-only" : moveMode,
      targetId,
      newBrand,
    });
  };

  return (
    <div className="fixed inset-0 z-[10000] flex items-start justify-center overflow-y-auto bg-[#0D1B3E]/60 px-3 py-5 backdrop-blur-sm sm:px-5 sm:py-8">
      <div className="w-full max-w-3xl overflow-hidden rounded-2xl bg-[#F7F9FC] shadow-2xl">
        <div className="flex items-center justify-between gap-4 bg-[#0D1B3E] px-5 py-4 text-white">
          <div className="min-w-0">
            <h2 className="truncate text-lg font-black">Delete Brand</h2>
            <p className="text-xs font-semibold text-white/60">
              Reassign linked products before deleting "
              {getTitle(request.brand)}".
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

        <form onSubmit={submit}>
          <div className="space-y-4 p-4 sm:p-5">
            <div className="rounded-2xl border border-amber-100 bg-amber-50 p-4">
              <p className="text-sm font-black text-amber-900">
                {canDeleteDirectly
                  ? "No linked products found. You can delete safely."
                  : `${products.length} linked products found. Choose where they should move before deleting.`}
              </p>
            </div>

            {!canDeleteDirectly && (
              <>
                <div className="rounded-2xl border border-slate-200 bg-white p-4">
                  <h3 className="text-sm font-black text-[#0D1B3E]">
                    Linked Products
                  </h3>
                  <div className="mt-3 max-h-44 space-y-2 overflow-y-auto pr-1">
                    {products.map((product) => (
                      <div
                        key={getRefId(product) || getProductLabel(product)}
                        className="flex items-center justify-between gap-3 rounded-xl bg-slate-50 px-3 py-2"
                      >
                        <span className="min-w-0 truncate text-sm font-bold text-slate-700">
                          {getProductLabel(product)}
                        </span>
                        <span className="shrink-0 rounded-full bg-white px-2 py-1 text-[10px] font-black uppercase tracking-wide text-slate-400">
                          Product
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
                        name="brandMoveMode"
                        checked={moveMode === "existing"}
                        onChange={() => setMoveMode("existing")}
                        className="accent-[#015DF0]"
                      />
                      <span className="text-sm font-black text-[#0D1B3E]">
                        Move to Existing Brand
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
                        name="brandMoveMode"
                        checked={moveMode === "new"}
                        onChange={() => setMoveMode("new")}
                        className="accent-[#015DF0]"
                      />
                      <span className="text-sm font-black text-[#0D1B3E]">
                        Create New Brand
                      </span>
                    </div>
                  </label>
                </div>

                {moveMode === "existing" ? (
                  <select
                    value={targetId}
                    onChange={(event) => setTargetId(event.target.value)}
                    required
                    className={inputClass}
                  >
                    <option value="">Choose destination brand</option>
                    {existingTargets.map((brand) => (
                      <option key={getRefId(brand)} value={getRefId(brand)}>
                        {getTitle(brand)}
                      </option>
                    ))}
                  </select>
                ) : (
                  <div className="grid gap-3 sm:grid-cols-3">
                    <input
                      value={newBrand.name}
                      onChange={(event) =>
                        updateNewBrand("name", event.target.value)
                      }
                      placeholder="Brand name"
                      required
                      className={inputClass}
                    />
                    <input
                      value={newBrand.slug}
                      onChange={(event) =>
                        updateNewBrand("slug", event.target.value)
                      }
                      placeholder="brand-slug"
                      required
                      className={inputClass}
                    />
                    <input
                      value={newBrand.logo}
                      onChange={(event) =>
                        updateNewBrand("logo", event.target.value)
                      }
                      placeholder="Logo URL"
                      className={inputClass}
                    />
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

function Brands({ brands = [], products = [], refresh }) {
  const [form, setForm] = useState(emptyBrand);
  const [deleteRequest, setDeleteRequest] = useState(null);
  const action = useAsyncAction();
  const collection = useCollectionAdmin({ endpoint: "/brands", refresh });

  const submit = async (e) => {
    e.preventDefault();
    await action.run(() => collection.createItem(form), "Brand added");
    setForm(emptyBrand);
  };

  const remove = async (item) => {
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
        brand: item,
        products: sourceProducts.filter((product) =>
          productBelongsToBrand(product, item),
        ),
      });
    });
  };

  const closeDeleteModal = () => {
    setDeleteRequest(null);
    action.reset?.();
  };

  const confirmDelete = async ({ moveMode, targetId, newBrand }) => {
    if (!deleteRequest?.brand) return;

    await action.run(async () => {
      const payload =
        moveMode === "existing"
          ? { moveProductsTo: targetId }
          : moveMode === "new"
            ? { createBrand: newBrand }
            : {};

      await api.delete(`/brands/${getId(deleteRequest.brand)}`, {
        data: payload,
      });

      await refresh?.();
      closeDeleteModal();
    }, "Brand deleted");
  };

  return (
    <div className="grid gap-5 xl:grid-cols-[380px_1fr]">
      <Panel>
        <PageHeader title="Add Brand" subtitle="Create product brands." />
        <form onSubmit={submit} className="grid gap-3">
          {["name", "slug", "logo"].map((key) => (
            <input
              key={key}
              value={form[key]}
              onChange={(e) => {
                const value = e.target.value;
                setForm((prev) => ({
                  ...prev,
                  [key]: value,
                  ...(key === "name" ? { slug: toSlug(value) } : {}),
                }));
              }}
              placeholder={key}
              className={inputClass}
              required={key !== "logo"}
            />
          ))}
          <ActionButton type="submit" icon={Plus} disabled={action.loading}>
            Save Brand
          </ActionButton>
        </form>
      </Panel>

      <Panel>
        <PageHeader title="Brands" subtitle={`${brands.length} records`} />
        <DataTable
          columns={[
            {
              key: "logo",
              label: "Logo",
              render: (r) => (
                <img
                  src={r.logo || "/logo.png"}
                  alt={getTitle(r)}
                  className="h-10 w-10 rounded-lg object-contain"
                />
              ),
            },
            { key: "name", label: "Name", render: getTitle },
            { key: "slug", label: "Slug" },
            {
              key: "actions",
              label: "Actions",
              render: (r) => (
                <button
                  type="button"
                  onClick={() => remove(r)}
                  className="text-red-600"
                  title="Delete brand"
                >
                  <Trash2 size={17} />
                </button>
              ),
            },
          ]}
          rows={brands}
          emptyTitle="No brands found"
        />
      </Panel>

      <BrandDeleteModal
        request={deleteRequest}
        brands={brands}
        onClose={closeDeleteModal}
        onConfirm={confirmDelete}
        loading={action.loading}
      />
    </div>
  );
}

export default Brands;
