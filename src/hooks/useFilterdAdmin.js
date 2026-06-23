import { useMemo } from "react";

const safeArray = (value) => {
  return Array.isArray(value) ? value : [];
};

const includesQuery = (item, query) => {
  if (!query) return true;

  return JSON.stringify(item || {})
    .toLowerCase()
    .includes(query.toLowerCase());
};

const filterList = (list, query) => {
  return safeArray(list).filter((item) => includesQuery(item, query));
};

export default function useFilteredAdminData(data = {}, searchQuery = "") {
  return useMemo(() => {
    const query = searchQuery.trim();

    const normalizedData = {
      ...data,
      products: safeArray(data.products),
      orders: safeArray(data.orders),
      categories: safeArray(data.categories),
      subCategories: safeArray(data.subCategories),
      brands: safeArray(data.brands),
      reviews: safeArray(data.reviews),
    };

    if (!query) {
      return normalizedData;
    }

    return {
      ...normalizedData,
      products: filterList(normalizedData.products, query),
      orders: filterList(normalizedData.orders, query),
      categories: filterList(normalizedData.categories, query),
      subCategories: filterList(normalizedData.subCategories, query),
      brands: filterList(normalizedData.brands, query),
      reviews: filterList(normalizedData.reviews, query),
    };
  }, [data, searchQuery]);
}
