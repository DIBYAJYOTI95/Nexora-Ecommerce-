import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  Sparkles,
  ArrowRight,
  Zap,
  Clock,
  Flame,
  ShieldCheck,
  Truck,
  RotateCcw,
  Headphones,
  Smartphone,
  Watch,
  Gamepad2,
  ChevronRight
} from 'lucide-react';
import api from '../api/axios';
import ProductCard from '../components/ProductCard';

export default function Home() {
  const [trendingProducts, setTrendingProducts] = useState([]);
  const [flashDeals, setFlashDeals] = useState([]);
  const [recommendedProducts, setRecommendedProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        const [catsRes, trendingRes, flashRes, recsRes] = await Promise.all([
          api.get('/categories'),
          api.get('/products?trending=true&limit=8'),
          api.get('/products?flashDeal=true&limit=4'),
          api.get('/products/recommendations/user')
        ]);
        setCategories(catsRes.data || []);
        setTrendingProducts(trendingRes.data?.products || []);
        setFlashDeals(flashRes.data?.products || []);
        setRecommendedProducts(recsRes.data || []);
      } catch (err) {
        console.error('Home data load error', err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  return (
    <div className="space-y-24 pb-16">
      {/* Hero: the categories are the way in */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-10">
        <h1 className="text-4xl sm:text-6xl font-bold tracking-tight max-w-3xl">Audio, gaming and smart home gear.</h1>
        <p className="mt-4 text-slate-400 max-w-xl">Prices in rupees. Free shipping on orders above ₹1,999.</p>
        <ul className="mt-8 border-t-2 border-ink grid sm:grid-cols-2 lg:grid-cols-3 gap-x-8">
          {categories.map((c) => (
            <li key={c._id} className="border-b border-slate-800">
              <Link to={`/products?category=${c.slug}`} className="block py-4 text-lg font-semibold hover:text-brand-600">{c.name}</Link>
            </li>
          ))}
        </ul>
      </section>

      {/* Featured Categories */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <h2 className="text-xs font-bold   text-brand-400">Curated Tech</h2>
            <h3 className="text-2xl sm:text-3xl font-bold text-ink">Explore Categories</h3>
          </div>
          <Link
            to="/products"
            className="text-xs font-bold text-slate-400 hover:text-cyan-400 flex items-center gap-1 transition-colors"
          >
            All Categories <ChevronRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
          {categories.map((cat) => (
            <Link
              key={cat._id}
              to={`/products?category=${cat.slug}`}
              className="group relative glass-card p-5 rounded-2xl flex flex-col items-center text-center space-y-3 hover:border-brand-500/40  transition-all duration-300"
            >
              <div className="w-14 h-14 rounded-2xl bg-slate-900 border border-slate-800 flex items-center justify-center text-cyan-400  group-hover:bg-brand-600 group-hover:text-white transition-all ">
                <Sparkles className="w-6 h-6" />
              </div>
              <div>
                <h4 className="text-sm font-bold text-ink group-hover:text-cyan-300 transition-colors">
                  {cat.name}
                </h4>
                <p className="text-[11px] text-slate-500 font-mono mt-0.5">{cat.itemCount || 5} Products</p>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Flash Deals Section */}
      {flashDeals.length > 0 && (
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="glass-panel rounded-3xl p-6 sm:p-10 border border-rose-500/20  bg-slate-950    space-y-8">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-6 border-b border-slate-800">
              <div className="space-y-1">
                <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-rose-500/10 border border-rose-500/30 text-rose-400 text-xs font-bold ">
                  <Flame className="w-4 h-4 fill-rose-400" /> Limited Time Offers
                </div>
                <h3 className="text-2xl sm:text-3xl font-bold text-ink">Flash Deals Showcase</h3>
              </div>

              {/* Timer */}
              
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {flashDeals.map((product) => (
                <ProductCard key={product._id} product={product} />
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Trending Products */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <h2 className="text-xs font-bold   text-cyan-400">High Demand</h2>
            <h3 className="text-2xl sm:text-3xl font-bold text-ink">Trending Products</h3>
          </div>
          <Link
            to="/products?trending=true"
            className="text-xs font-bold text-slate-400 hover:text-cyan-400 flex items-center gap-1 transition-colors"
          >
            Explore All Trending <ChevronRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {trendingProducts.slice(0, 8).map((product) => (
            <ProductCard key={product._id} product={product} />
          ))}
        </div>
      </section>

      {/* Recommended For You */}
      {recommendedProducts.length > 0 && (
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
          <div className="flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-brand-400" />
            <h3 className="text-2xl font-bold text-ink">Recommended For You</h3>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {recommendedProducts.slice(0, 4).map((product) => (
              <ProductCard key={product._id} product={product} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
