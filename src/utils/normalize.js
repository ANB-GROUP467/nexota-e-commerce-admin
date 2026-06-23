export const getId = (item) => {
  return item?._id || item?.id || "";
};

export const getTitle = (item) => {
  return item?.title || item?.name || item?.email || "Untitled";
};

export const getImage = (item) => {
  if (Array.isArray(item?.images) && item.images.length > 0) {
    return item.images[0];
  }

  return item?.image || item?.logo || "/logo.png";
};

export const getListFromResponse = (payload, keys = []) => {
  for (const key of keys) {
    if (Array.isArray(payload?.[key])) {
      return payload[key];
    }
  }

  if (Array.isArray(payload?.data)) return payload.data;
  if (Array.isArray(payload?.items)) return payload.items;
  if (Array.isArray(payload)) return payload;

  return [];
};

export const normalizeProduct = (product) => {
  return {
    id: getId(product),
    title: product?.title || "Untitled Product",
    slug: product?.slug || "",
    image: getImage(product),
    category: getTitle(product?.category),
    brand: getTitle(product?.brand),
    price: Number(product?.price || 0),
    oldPrice: Number(product?.oldPrice || 0),
    stock: Number(product?.stock || 0),
    rating: Number(product?.rating || 0),
    status: product?.status || "active",
    featured: Boolean(product?.featured),
    bestSeller: Boolean(product?.bestSeller),
    recommended: Boolean(product?.recommended),
    raw: product,
  };
};

export const normalizeOrder = (order) => {
  return {
    id: getId(order),
    customer:
      order?.user?.name ||
      order?.shippingAddress?.fullName ||
      order?.customerName ||
      "Customer",
    email: order?.user?.email || order?.email || "-",
    items: order?.orderItems || order?.items || [],
    total: Number(order?.totalAmount || order?.total || 0),
    status: order?.orderStatus || order?.status || "Pending",
    payment: order?.paymentMethod || "COD",
    date: order?.createdAt || order?.date,
    raw: order,
  };
};
