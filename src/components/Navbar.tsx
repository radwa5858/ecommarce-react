"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import {
  Heart,
  ShoppingCart,
  Menu,
  X,
  LogOut,
  KeyRound,
  MapPin,
  PackageSearch,
  ChevronDown,
  Search,
  Truck,
  Gift,
  Phone,
  Mail,
  User,
  UserPlus,
  Headset,
} from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { useCart } from "@/context/CartContext";
import { useWishlist } from "@/context/WishlistContext";
import { categoriesApi } from "@/lib/api";
import type { Category } from "@/lib/types";

const links = [
  { href: "/", label: "Home" },
  { href: "/products", label: "Shop" },
  { href: "/categories", label: "Categories", hasChevron: true },
  { href: "/brands", label: "Brands" },
  { href: "/orders", label: "Orders", authOnly: true },
];

function TopBar({ isLoggedIn }: { isLoggedIn: boolean }) {
  return (
    <div className="hidden border-b border-t-[3px] border-b-slate-100 border-t-amber-100 bg-white text-[13px] text-slate-600 md:block">
      <div className="mx-auto flex h-10 max-w-[1536px] items-center justify-between px-4 sm:px-6">
        <div className="flex items-center gap-6">
          <span className="flex items-center gap-2">
            <Truck size={14} className="text-brand-600" />
            Free Shipping on Orders 500 EGP
          </span>
          <span className="hidden items-center gap-2 lg:flex">
            <Gift size={14} className="text-brand-600" />
            New Arrivals Daily
          </span>
        </div>

        <div className="flex items-center gap-5">
          <a
            href="tel:+18001234567"
            className="hidden items-center gap-2 transition-colors hover:text-brand-600 lg:flex"
          >
            <Phone size={14} className="text-slate-500" />
            +1 (800) 123-4567
          </a>
          <a
            href="mailto:support@freshcart.com"
            className="hidden items-center gap-2 transition-colors hover:text-brand-600 lg:flex"
          >
            <Mail size={14} className="text-slate-500" />
            support@freshcart.com
          </a>

          {!isLoggedIn && (
            <>
              <span className="hidden h-4 w-px bg-slate-200 lg:block" />
              <Link href="/login" className="flex items-center gap-1.5 transition-colors hover:text-brand-600">
                <User size={14} />
                Sign In
              </Link>
              <Link href="/register" className="flex items-center gap-1.5 transition-colors hover:text-brand-600">
                <UserPlus size={14} />
                Sign Up
              </Link>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

export default function Navbar() {
  const { user, isLoggedIn, logout } = useAuth();
  const { cartItemsCount } = useCart();
  const { wishlist } = useWishlist();
  const pathname = usePathname();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [userMenu, setUserMenu] = useState(false);
  const [search, setSearch] = useState("");
  const [catMenu, setCatMenu] = useState(false);
  const [categories, setCategories] = useState<Category[]>([]);
  const menuRef = useRef<HTMLDivElement>(null);

  const visibleLinks = links.filter((l) => !l.authOnly || isLoggedIn);

  useEffect(() => {
    setOpen(false);
    setCatMenu(false);
  }, [pathname]);

  useEffect(() => {
    let alive = true;
    categoriesApi
      .list({ limit: 6 })
      .then((res) => {
        if (alive) setCategories(res.data.data);
      })
      .catch(() => {});
    return () => {
      alive = false;
    };
  }, []);

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) setUserMenu(false);
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  const submitSearch = (e: React.FormEvent) => {
    e.preventDefault();
    router.push(`/products${search.trim() ? `?search=${encodeURIComponent(search.trim())}` : ""}`);
  };

  const handleLogout = () => {
    logout();
    setUserMenu(false);
    router.push("/login");
  };

  return (
    <>
      <TopBar isLoggedIn={isLoggedIn} />

      <header className="sticky top-0 z-50 border-b border-slate-200/70 bg-white/90 backdrop-blur-lg">
        <nav className="mx-auto flex h-[72px] max-w-[1536px] items-center gap-4 px-4 sm:px-6">
          <Link href="/" className="flex shrink-0 items-center gap-2">
            <ShoppingCart size={30} className="text-brand-600" strokeWidth={2.2} />
            <span className="text-2xl font-extrabold tracking-tight text-slate-900">FreshCart</span>
          </Link>

          <form onSubmit={submitSearch} className="relative hidden max-w-xl flex-1 md:block">
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search for products, brands and more..."
              className="w-full rounded-full border border-slate-200 bg-slate-50 py-2.5 pl-5 pr-14 text-sm outline-none transition-all placeholder:text-slate-400 focus:border-brand-400 focus:bg-white focus:ring-4 focus:ring-brand-100"
            />
            <button
              type="submit"
              aria-label="Search"
              className="absolute right-1.5 top-1/2 grid h-9 w-9 -translate-y-1/2 place-items-center rounded-full bg-brand-600 text-white transition-colors hover:bg-brand-700"
            >
              <Search size={16} />
            </button>
          </form>

          <div className="hidden items-center gap-1 lg:flex">
            {visibleLinks.map((l) => {
              const linkClass = `flex items-center gap-1 rounded-lg px-3 py-2 text-[16px] font-medium transition-colors hover:text-brand-600 ${
                pathname === l.href || (l.hasChevron && catMenu) ? "text-brand-600" : "text-slate-800"
              }`;

              if (l.hasChevron) {
                return (
                  <div
                    key={l.href}
                    className="relative"
                    onMouseEnter={() => setCatMenu(true)}
                    onMouseLeave={() => setCatMenu(false)}
                  >
                    <Link href={l.href} className={linkClass}>
                      {l.label}
                      <ChevronDown size={14} className={`transition-transform ${catMenu ? "rotate-180" : ""}`} />
                    </Link>
                    {catMenu && (
                      <div className="absolute left-0 top-full z-50 pt-2">
                        <div className="w-52 animate-fade-in overflow-hidden rounded-xl border border-slate-100 bg-white py-2 shadow-xl">
                          <Link href="/categories" className="block px-4 py-2.5 text-[15px] text-slate-700 transition-colors hover:bg-brand-50 hover:text-brand-600">
                            All Categories
                          </Link>
                          {categories.slice(0, 5).map((c) => (
                            <Link
                              key={c._id}
                              href={`/categories/${c._id}`}
                              className="block truncate px-4 py-2.5 text-[15px] text-slate-700 transition-colors hover:bg-brand-50 hover:text-brand-600"
                            >
                              {c.name}
                            </Link>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                );
              }

              return (
                <Link key={l.href} href={l.href} className={linkClass}>
                  {l.label}
                </Link>
              );
            })}
          </div>

          <div className="hidden items-center gap-2.5 xl:flex">
            <span className="grid h-10 w-10 place-items-center rounded-full bg-brand-50 text-brand-600">
              <Headset size={18} />
            </span>
            <div className="leading-tight">
              <p className="text-[11px] text-slate-400">Support</p>
              <p className="text-[13px] font-semibold text-slate-800">24/7 Help</p>
            </div>
            <span className="ml-2 h-9 w-px bg-slate-200" />
          </div>

          <div className="ml-auto flex items-center gap-1 md:ml-0">
            <Link
              href="/wishlist"
              aria-label="Wishlist"
              className="relative grid h-10 w-10 place-items-center rounded-xl text-slate-600 transition-colors hover:bg-slate-100 hover:text-red-500"
            >
              <Heart size={20} />
              {wishlist.length > 0 && (
                <span className="absolute -right-0.5 -top-0.5 grid h-5 min-w-5 place-items-center rounded-full bg-red-500 px-1 text-[10px] font-bold text-white">
                  {wishlist.length}
                </span>
              )}
            </Link>
            <Link
              href="/cart"
              aria-label="Cart"
              className="relative grid h-10 w-10 place-items-center rounded-xl text-slate-600 transition-colors hover:bg-slate-100 hover:text-brand-600"
            >
              <ShoppingCart size={20} />
              {cartItemsCount > 0 && (
                <span key={cartItemsCount} className="absolute -right-0.5 -top-0.5 grid h-5 min-w-5 animate-pop place-items-center rounded-full bg-brand-600 px-1 text-[10px] font-bold text-white">
                  {cartItemsCount}
                </span>
              )}
            </Link>

            {isLoggedIn ? (
              <div className="relative" ref={menuRef}>
                <button
                  onClick={() => setUserMenu((s) => !s)}
                  className="flex h-10 items-center gap-2 rounded-xl px-2 text-slate-700 transition-colors hover:bg-slate-100"
                >
                  <span className="grid h-8 w-8 place-items-center rounded-full bg-gradient-to-br from-brand-600 to-brand-400 text-xs font-bold text-white">
                    {user?.name?.charAt(0)?.toUpperCase() ?? "U"}
                  </span>
                  <span className="hidden max-w-24 truncate text-sm font-medium xl:block">{user?.name}</span>
                  <ChevronDown size={14} className="hidden xl:block" />
                </button>
                {userMenu && (
                  <div className="absolute right-0 top-12 w-56 animate-fade-up overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-xl">
                    <div className="border-b border-slate-100 px-4 py-3">
                      <p className="truncate text-sm font-semibold text-slate-800">{user?.name}</p>
                      <p className="truncate text-xs text-slate-500">{user?.email}</p>
                    </div>
                    <Link href="/orders" className="flex items-center gap-2.5 px-4 py-2.5 text-sm text-slate-600 hover:bg-slate-50" onClick={() => setUserMenu(false)}>
                      <PackageSearch size={16} /> My Orders
                    </Link>
                    <Link href="/addresses" className="flex items-center gap-2.5 px-4 py-2.5 text-sm text-slate-600 hover:bg-slate-50" onClick={() => setUserMenu(false)}>
                      <MapPin size={16} /> My Addresses
                    </Link>
                    <Link href="/change-password" className="flex items-center gap-2.5 px-4 py-2.5 text-sm text-slate-600 hover:bg-slate-50" onClick={() => setUserMenu(false)}>
                      <KeyRound size={16} /> Change Password
                    </Link>
                    <button onClick={handleLogout} className="flex w-full items-center gap-2.5 border-t border-slate-100 px-4 py-2.5 text-sm text-red-500 hover:bg-red-50">
                      <LogOut size={16} /> Logout
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <Link
                href="/login"
                className="ml-2 hidden items-center gap-2 rounded-full bg-brand-600 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-brand-700 sm:flex"
              >
                <User size={15} />
                Sign In
              </Link>
            )}

            <button
              onClick={() => setOpen((s) => !s)}
              className="grid h-10 w-10 place-items-center rounded-xl text-slate-600 hover:bg-slate-100 lg:hidden"
              aria-label="Menu"
            >
              {open ? <X size={20} /> : <Menu size={20} />}
            </button>
          </div>
        </nav>

        {open && (
          <div className="border-t border-slate-100 bg-white px-4 py-3 lg:hidden">
            <form onSubmit={submitSearch} className="relative mb-3 md:hidden">
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search for products, brands and more..."
                className="w-full rounded-full border border-slate-200 bg-slate-50 py-2.5 pl-4 pr-12 text-sm outline-none focus:border-brand-400"
              />
              <button
                type="submit"
                aria-label="Search"
                className="absolute right-1.5 top-1/2 grid h-8 w-8 -translate-y-1/2 place-items-center rounded-full bg-brand-600 text-white"
              >
                <Search size={15} />
              </button>
            </form>
            <div className="grid gap-1">
              {visibleLinks.map((l) => (
                <Link
                  key={l.href}
                  href={l.href}
                  className={`rounded-lg px-3 py-2.5 text-sm font-medium ${
                    pathname === l.href ? "bg-brand-50 text-brand-700" : "text-slate-600 hover:bg-slate-50"
                  }`}
                >
                  {l.label}
                </Link>
              ))}
              {!isLoggedIn && (
                <>
                  <Link href="/login" className="rounded-full bg-brand-600 px-3 py-2.5 text-center text-sm font-semibold text-white">
                    Sign In
                  </Link>
                  <Link href="/register" className="rounded-full border border-brand-600 px-3 py-2.5 text-center text-sm font-semibold text-brand-700">
                    Sign Up
                  </Link>
                </>
              )}
            </div>
          </div>
        )}
      </header>
    </>
  );
}
