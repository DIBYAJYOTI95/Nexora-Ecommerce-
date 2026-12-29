import React, { Suspense, useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  Shield,
  TrendingUp,
  ShoppingBag,
  Users,
  Package,
  DollarSign,
  Plus,
  ArrowRight,
  Sparkles
} from 'lucide-react';
import api from '../api/axios';

const AdminCharts = React.lazy(() => import('../components/AdminCharts'));

export default function AdminDashboardPage() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchAdminStats = async () => {
      setLoading(true);
      try {
        const res = await api.get('/admin/dashboard');
        setStats(res.data);
      } catch (err) {
        console.error('Failed to load admin stats', err);
      } finally {
        setLoading(false);
      }
    };
    fetchAdminStats();
  }, []);

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-20 text-center text-xs text-slate-400 font-mono">
        Loading NEXORA Management Analytics...
      </div>
    );
  }

  const metrics = stats?.metrics || {};

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      {/* Admin Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-slate-900">
        <div>
          <div className="flex items-center gap-2">
            <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-indigo-500/20 text-indigo-300 border border-indigo-500/30">
              PLACEMENT DRIVE READY
            </span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold text-ink mt-1 flex items-center gap-2">
            <Shield className="w-7 h-7 text-indigo-400" /> Admin Command Center
          </h1>
          <p className="text-xs text-slate-400 font-mono">Real-time revenue monitoring & catalog management</p>
        </div>

        {/* Quick Actions */}
        <div className="flex items-center gap-3">
          <Link
            to="/admin/products"
            className="px-4 py-2.5 rounded-xl bg-brand-600 hover:bg-brand-500 text-white font-bold text-xs  transition-colors flex items-center gap-1.5"
          >
            <Plus className="w-4 h-4" /> Add New Product
          </Link>
          <Link
            to="/admin/orders"
            className="px-4 py-2.5 rounded-xl bg-slate-900 border border-slate-800 text-slate-200 hover:text-ink font-bold text-xs"
          >
            Manage Orders
          </Link>
        </div>
      </div>

      {/* Metrics Row */}
      <div className="grid grid-cols-2 lg:grid-cols-6 gap-4">
        <div className="glass-card rounded-2xl p-4 border border-slate-800 space-y-1">
          <div className="text-[11px] text-slate-400 font-medium flex justify-between">
            <span>Total Revenue</span> <DollarSign className="w-4 h-4 text-emerald-400" />
          </div>
          <div className="text-xl font-bold text-emerald-400">
            ₹{metrics.totalRevenue?.toLocaleString('en-IN')}
          </div>
        </div>

        <div className="glass-card rounded-2xl p-4 border border-slate-800 space-y-1">
          <div className="text-[11px] text-slate-400 font-medium flex justify-between">
            <span>Total Orders</span> <ShoppingBag className="w-4 h-4 text-cyan-400" />
          </div>
          <div className="text-xl font-bold text-ink">{metrics.totalOrders}</div>
        </div>

        <div className="glass-card rounded-2xl p-4 border border-slate-800 space-y-1">
          <div className="text-[11px] text-slate-400 font-medium flex justify-between">
            <span>Customers</span> <Users className="w-4 h-4 text-violet-400" />
          </div>
          <div className="text-xl font-bold text-ink">{metrics.totalUsers}</div>
        </div>

        <div className="glass-card rounded-2xl p-4 border border-slate-800 space-y-1">
          <div className="text-[11px] text-slate-400 font-medium flex justify-between">
            <span>Total Products</span> <Package className="w-4 h-4 text-brand-400" />
          </div>
          <div className="text-xl font-bold text-ink">{metrics.totalProducts}</div>
        </div>

        <div className="glass-card rounded-2xl p-4 border border-slate-800 space-y-1">
          <div className="text-[11px] text-slate-400 font-medium flex justify-between">
            <span>AOV</span> <TrendingUp className="w-4 h-4 text-amber-400" />
          </div>
          <div className="text-xl font-bold text-amber-400">
            ₹{metrics.averageOrderValue?.toLocaleString('en-IN')}
          </div>
        </div>

      </div>

      <Suspense fallback={<div className="h-72 text-center text-xs text-slate-400 font-mono">Loading charts...</div>}>
        <AdminCharts
          monthlyRevenue={stats.monthlyRevenue || []}
          categorySales={stats.categorySales || []}
        />
      </Suspense>

      {/* Top Products Table */}
      <div className="glass-panel rounded-3xl p-6 border border-slate-800 space-y-4">
        <div className="flex justify-between items-center pb-3 border-b border-slate-800">
          <h3 className="text-sm font-bold text-ink  ">Top Performing Products</h3>
          <Link to="/admin/products" className="text-xs font-bold text-brand-400 hover:underline">
            Manage Catalog
          </Link>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="text-slate-400  font-mono border-b border-slate-800">
              <tr>
                <th className="py-3 px-4">Product Name</th>
                <th className="py-3 px-4">Price</th>
                <th className="py-3 px-4">Rating</th>
                <th className="py-3 px-4">Stock</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60">
              {stats.topProducts?.map((prod) => (
                <tr key={prod._id} className="hover:bg-slate-900/60">
                  <td className="py-3 px-4 flex items-center gap-3 font-bold text-ink">
                    <img src={prod.images?.[0]} alt="" className="w-9 h-9 rounded-lg object-cover bg-slate-900" />
                    <span className="truncate max-w-xs">{prod.name}</span>
                  </td>
                  <td className="py-3 px-4 font-bold text-cyan-400">₹{prod.price?.toLocaleString('en-IN')}</td>
                  <td className="py-3 px-4 text-amber-400 font-bold">{prod.rating} ★ ({prod.reviewCount})</td>
                  <td className="py-3 px-4 font-mono font-semibold">{prod.stock} units</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
