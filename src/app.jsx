import { useState } from "react";
import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";

import AdminLayout from "./components/layout/AdminLayout";
import LoadingLine from "./components/ui/LoadingLine";

import useAdminAuth from "./hooks/useAdminAuth";
import useAdminData from "./hooks/useAdminData";
import useFilteredAdminData from "./hooks/useFilterdAdmin";

import Login from "./pages/Login";
import Dashboard from "./pages/Dashboard";
import Products from "./pages/Products";
import Recommended from "./pages/Recommended";
import Orders from "./pages/Orders";
import Categories from "./pages/Categories";
import Brands from "./pages/Brands";
import Reviews from "./pages/Reviews";
import Customers from "./pages/Customers";
import Analytics from "./pages/Analytics";

import AdminUsers from "./pages/AdminUsers";
import Settings from "./pages/Settings";

const ADMIN_AUTH_DISABLED = true;

function ProtectedAdminApp() {
  const [searchQuery, setSearchQuery] = useState("");

  const auth = useAdminAuth({
    allowDemo: ADMIN_AUTH_DISABLED,
  });

  const adminData = useAdminData({
    enabled: ADMIN_AUTH_DISABLED || auth.isAuthenticated,
  });

  const filteredData = useFilteredAdminData(adminData, searchQuery);

  if (!ADMIN_AUTH_DISABLED && !auth.isAuthenticated) {
    return <Login onLogin={auth.login} loading={auth.loading} />;
  }

  return (
    <AdminLayout
      user={auth.user}
      searchQuery={searchQuery}
      onSearchChange={setSearchQuery}
      onLogout={auth.logout}
    >
      <LoadingLine active={adminData.loading || adminData.refreshing} />

      <Routes>
        <Route
          path="/"
          element={
            <Dashboard data={filteredData} loading={adminData.loading} />
          }
        />

        <Route
          path="/products"
          element={
            <Products
              products={filteredData.products}
              categories={adminData.categories}
              subCategories={adminData.subCategories}
              brands={adminData.brands}
              refresh={adminData.refresh}
            />
          }
        />

        <Route
          path="/recommended"
          element={
            <Recommended
              products={filteredData.products}
              refresh={adminData.refresh}
            />
          }
        />

        <Route
          path="/orders"
          element={
            <Orders orders={filteredData.orders} refresh={adminData.refresh} />
          }
        />

        <Route
          path="/categories"
          element={
            <Categories
              categories={filteredData.categories}
              subCategories={filteredData.subCategories}
              refresh={adminData.refresh}
            />
          }
        />

        <Route
          path="/brands"
          element={
            <Brands brands={filteredData.brands} refresh={adminData.refresh} />
          }
        />

        <Route
          path="/reviews"
          element={
            <Reviews
              reviews={filteredData.reviews}
              refresh={adminData.refresh}
            />
          }
        />

        <Route
          path="/customers"
          element={<Customers orders={filteredData.orders} />}
        />

        <Route path="/analytics" element={<Analytics data={filteredData} />} />
        <Route path="/admins" element={<AdminUsers />} />
        <Route path="/settings" element={<Settings />} />

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </AdminLayout>
  );
}

function App() {
  return (
    <BrowserRouter>
      <ProtectedAdminApp />
    </BrowserRouter>
  );
}

export default App;
