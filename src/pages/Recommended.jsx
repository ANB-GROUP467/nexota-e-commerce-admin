import { useMemo } from "react";
import { CheckCircle2, Star } from "lucide-react";

import ActionButton from "../components/ui/ActionButton";
import EmptyState from "../components/ui/EmptyState";
import PageHeader from "../components/ui/PageHeader";
import Panel from "../components/ui/Panel";

import useAsyncAction from "../hooks/useAsyncActions";
import useProductsAdmin from "../hooks/useProductsAdmin";

import { formatMoney } from "../utils/format";
import { getImage, normalizeProduct } from "../utils/normalize";

const MAX_RECOMMENDED = 5;

function Recommended({ products = [], refresh }) {
  const action = useAsyncAction();
  const productsAdmin = useProductsAdmin({ refresh });

  const normalizedProducts = useMemo(() => {
    return products.map(normalizeProduct);
  }, [products]);

  const recommendedProducts = useMemo(() => {
    return normalizedProducts.filter((product) => product.recommended);
  }, [normalizedProducts]);

  const recommendedCount = recommendedProducts.length;

  const handleToggle = async (product) => {
    const alreadyRecommended = product.recommended;

    if (!alreadyRecommended && recommendedCount >= MAX_RECOMMENDED) {
      window.alert(
        `You can only select ${MAX_RECOMMENDED} recommended products.`,
      );
      return;
    }

    await action.run(() =>
      productsAdmin.toggleProductFlag(product.raw, "recommended"),
    );
  };

  return (
    <div className="space-y-5">
      <PageHeader
        title="Recommended Products"
        subtitle={`Select up to ${MAX_RECOMMENDED} products to show as recommended on the customer storefront.`}
        action={
          <div className="rounded-2xl bg-[#0D1B3E] px-4 py-3 text-sm font-black text-white">
            {recommendedCount}/{MAX_RECOMMENDED} Selected
          </div>
        }
      />

      {action.error && (
        <div className="rounded-xl bg-red-50 px-4 py-3 text-sm font-bold text-red-700">
          {action.error}
        </div>
      )}

      <Panel>
        {normalizedProducts.length === 0 ? (
          <EmptyState
            title="No products found"
            subtitle="Products will appear here when your backend returns catalog data."
          />
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4">
            {normalizedProducts.map((product) => {
              const disabled =
                !product.recommended && recommendedCount >= MAX_RECOMMENDED;

              return (
                <article
                  key={product.id}
                  className={`
                    overflow-hidden rounded-2xl border bg-white shadow-sm transition
                    ${
                      product.recommended
                        ? "border-[#015DF0] ring-2 ring-blue-100"
                        : "border-slate-200"
                    }
                  `}
                >
                  <div className="relative aspect-[4/3] bg-slate-100">
                    <img
                      src={getImage(product.raw)}
                      alt={product.title}
                      className="h-full w-full object-cover"
                    />

                    {product.recommended && (
                      <div className="absolute left-3 top-3 inline-flex items-center gap-1 rounded-full bg-[#FEEE00] px-3 py-1 text-xs font-black text-[#0D1B3E]">
                        <Star size={13} fill="currentColor" />
                        Recommended
                      </div>
                    )}
                  </div>

                  <div className="space-y-3 p-4">
                    <div className="min-w-0">
                      <h2 className="truncate text-base font-black text-[#0D1B3E]">
                        {product.title}
                      </h2>

                      <p className="mt-1 truncate text-xs font-bold uppercase tracking-wide text-[#015DF0]">
                        {product.category}
                      </p>
                    </div>

                    <div className="flex items-end justify-between gap-3">
                      <div>
                        <p className="text-lg font-black text-slate-900">
                          {formatMoney(product.price)}
                        </p>

                        {product.oldPrice > product.price && (
                          <p className="text-xs font-bold text-slate-400 line-through">
                            {formatMoney(product.oldPrice)}
                          </p>
                        )}
                      </div>

                      <p className="text-xs font-black text-emerald-600">
                        {product.stock} in stock
                      </p>
                    </div>

                    <ActionButton
                      tone={product.recommended ? "yellow" : "blue"}
                      icon={product.recommended ? CheckCircle2 : Star}
                      disabled={action.loading || disabled}
                      onClick={() => handleToggle(product)}
                      className="w-full"
                    >
                      {product.recommended ? "Selected" : "Select"}
                    </ActionButton>

                    {disabled && (
                      <p className="text-center text-xs font-bold text-red-500">
                        Maximum recommended products selected
                      </p>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </Panel>
    </div>
  );
}

export default Recommended;
