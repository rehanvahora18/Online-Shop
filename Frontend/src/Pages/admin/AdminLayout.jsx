
import { useState } from "react";
import { NavLink, Outlet, useNavigate } from "react-router-dom";
import {
  LayoutDashboard,
  Package,
  Tags,
  ShoppingBag,
  TicketPercent,
  Users,
  Store,
  LogOut,
  Menu,
  X,
  ChevronRight,
  Star,
} from "lucide-react";

function AdminLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const navigate = useNavigate();

  const menuItems = [
    {
      name: "Dashboard",
      path: "/admin",
      icon: LayoutDashboard,
      end: true,
    },
    {
      name: "Products",
      path: "/admin/products",
      icon: Package,
    },
    {
      name: "Categories",
      path: "/admin/categories",
      icon: Tags,
    },
    {
      name: "Orders",
      path: "/admin/orders",
      icon: ShoppingBag,
    },
    {
      name: "Coupons",
      path: "/admin/coupons",
      icon: TicketPercent,
    },
    {
      name: "Customers",
      path: "/admin/customers",
      icon: Users,
    },

    {
      name: "Reviews",
      path: "/admin/reviews",
      icon: Star,
    },
  ];

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("is_staff");

    window.dispatchEvent(new Event("auth-change"));
    navigate("/login");
  };

  const handleNavigation = () => {
    setSidebarOpen(false);
  };

  return (
    <div className="min-h-screen bg-[#F7F4EF]">

      {/* Mobile Header */}
      <div className="lg:hidden sticky top-0 z-40 flex items-center justify-between bg-[#20201F] px-5 py-4">
        <h2 className="text-xl font-bold tracking-wide text-white">
          ShopEase <span className="font-normal text-[#B66A4B]">Admin</span>
        </h2>

        <button
          onClick={() => setSidebarOpen(!sidebarOpen)}
          className="text-white p-2"
          aria-label="Toggle sidebar"
        >
          {sidebarOpen ? <X size={23} /> : <Menu size={23} />}
        </button>
      </div>

      {/* Mobile Overlay */}
      {sidebarOpen && (
        <div
          onClick={() => setSidebarOpen(false)}
          className="fixed inset-0 z-40 bg-black/50 lg:hidden"
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed left-0 top-0 z-50 flex h-screen w-[260px] flex-col bg-[#20201F] text-white transition-transform duration-300
        ${sidebarOpen ? "translate-x-0" : "-translate-x-full"}
        lg:translate-x-0`}
      >

        {/* Logo */}
        <div className="flex h-[85px] items-center justify-between border-b border-white/10 px-7">
          <div>
            <h2 className="text-2xl font-bold tracking-wide">
              ShopEase
            </h2>
            <p className="mt-1 text-xs tracking-[2px] text-[#B66A4B]">
              ADMIN PANEL
            </p>
          </div>

          <button
            onClick={() => setSidebarOpen(false)}
            className="text-gray-400 hover:text-white lg:hidden"
          >
            <X size={22} />
          </button>
        </div>

        {/* Navigation */}
        <div className="flex-1 px-4 py-7">
          <p className="mb-4 px-3 text-[11px] font-semibold tracking-[2px] text-gray-500">
            MANAGEMENT
          </p>

          <nav className="space-y-2">
            {menuItems.map((item) => {
              const Icon = item.icon;

              return (
                <NavLink
                  key={item.path}
                  to={item.path}
                  end={item.end}
                  onClick={handleNavigation}
                  className={({ isActive }) =>
                    `group flex items-center justify-between rounded-xl px-4 py-3.5 text-sm font-medium transition-all duration-200
                    ${
                      isActive
                        ? "bg-[#B66A4B] text-white shadow-lg shadow-black/10"
                        : "text-gray-400 hover:bg-white/10 hover:text-white"
                    }`
                  }
                >
                  {({ isActive }) => (
                    <>
                      <span className="flex items-center gap-3">
                        <Icon size={19} />
                        {item.name}
                      </span>

                      {isActive && <ChevronRight size={17} />}
                    </>
                  )}
                </NavLink>
              );
            })}
          </nav>
        </div>

        {/* Bottom Actions */}
        <div className="border-t border-white/10 p-4">
          <button
            onClick={() => {
              setSidebarOpen(false);
              navigate("/");
            }}
            className="mb-2 flex w-full items-center gap-3 rounded-xl px-4 py-3 text-sm text-gray-400 transition hover:bg-white/10 hover:text-white"
          >
            <Store size={19} />
            Back to Store
          </button>

          <button
            onClick={handleLogout}
            className="flex w-full items-center gap-3 rounded-xl px-4 py-3 text-sm text-gray-400 transition hover:bg-red-500/10 hover:text-red-400"
          >
            <LogOut size={19} />
            Logout
          </button>

          <p className="mt-5 text-center text-[11px] text-gray-600">
            ShopEase Admin Panel
          </p>
        </div>
      </aside>

      {/* Main Content */}
      <main className="min-h-screen lg:ml-[260px]">
        <Outlet />
      </main>

    </div>
  );
}

export default AdminLayout;
