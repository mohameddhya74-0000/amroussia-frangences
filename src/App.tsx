import { useEffect, useMemo, useState } from 'react';
import type { User as SupabaseUser } from '@supabase/supabase-js';
import { motion } from 'framer-motion';
import { ShieldCheck, Truck, Waves } from 'lucide-react';
import Header from './components/Header';
import Hero from './components/Hero';
import ProductCard from './components/ProductCard';
import ProductDetail from './components/ProductDetail';
import CartDrawer from './components/CartDrawer';
import AuthModal from './components/AuthModal';
import OrdersPanel from './components/OrdersPanel';
import supabase from './lib/supabase';
import { handleGoogleRedirect } from './lib/googleAuth';
import type { CartItem, Order, Product } from './types';
import './index.css';

handleGoogleRedirect();

const cartStorageKey = 'amroussia-cart-v1';

function App() {
  const [products, setProducts] = useState<Product[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [cartOpen, setCartOpen] = useState(false);
  const [authOpen, setAuthOpen] = useState(false);
  const [loadingProducts, setLoadingProducts] = useState(true);
  const [checkoutLoading, setCheckoutLoading] = useState(false);
  const [user, setUser] = useState<SupabaseUser | null>(null);
  const [notice, setNotice] = useState('');

  const fetchProducts = async () => {
    setLoadingProducts(true);
    try {
      const response = await fetch('/api/products');
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Impossible de charger les produits');
      setProducts(data);
    } catch (error) {
      console.error('Fetch products error:', error);
      setNotice('Impossible de charger la collection. Veuillez actualiser la page.');
    } finally {
      setLoadingProducts(false);
    }
  };

  const fetchOrders = async (activeUser = user) => {
    if (!activeUser) {
      setOrders([]);
      return;
    }
    try {
      const { data: sessionData } = await supabase.auth.getSession();
      const token = sessionData.session?.access_token;
      if (!token) return;
      const response = await fetch('/api/orders', { headers: { Authorization: `Bearer ${token}` } });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Impossible de charger les commandes');
      setOrders(data);
    } catch (error) {
      console.error('Fetch orders error:', error);
    }
  };

  useEffect(() => {
    document.title = 'Amroussia Frangrences — Maison de parfum de luxe';
    fetchProducts();
    const saved = window.localStorage.getItem(cartStorageKey);
    if (saved) {
      try {
        setCart(JSON.parse(saved) as CartItem[]);
      } catch {
        window.localStorage.removeItem(cartStorageKey);
      }
    }
    supabase.auth.getSession().then(({ data }) => {
      setUser(data.session?.user ?? null);
      if (data.session?.user) fetchOrders(data.session.user);
    });
    const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null);
      if (session?.user) fetchOrders(session.user);
      else setOrders([]);
    });
    return () => listener.subscription.unsubscribe();
  }, []);

  useEffect(() => {
    window.localStorage.setItem(cartStorageKey, JSON.stringify(cart));
  }, [cart]);

  const featured = useMemo(() => products.filter((product) => product.featured), [products]);
  const cartCount = cart.reduce((sum, item) => sum + item.quantity, 0);

  const addToCart = (product: Product, quantity = 1) => {
    setCart((items) => {
      const existing = items.find((item) => item.product.id === product.id);
      if (existing) {
        return items.map((item) => item.product.id === product.id ? { ...item, quantity: Math.min(product.stock, item.quantity + quantity) } : item);
      }
      return [...items, { product, quantity: Math.min(product.stock, quantity) }];
    });
    setSelectedProduct(null);
    setCartOpen(true);
  };

  const updateQuantity = (productId: number, quantity: number) => {
    setCart((items) => items.map((item) => item.product.id === productId ? { ...item, quantity } : item));
  };

  const removeFromCart = (productId: number) => {
    setCart((items) => items.filter((item) => item.product.id !== productId));
  };

  const checkout = async () => {
    if (!cart.length) return;
    if (!user) {
      setAuthOpen(true);
      setNotice('Veuillez vous connecter avant le paiement sécurisé.');
      return;
    }
    setCheckoutLoading(true);
    setNotice('');
    try {
      const { data: sessionData } = await supabase.auth.getSession();
      const token = sessionData.session?.access_token;
      const response = await fetch('/api/create-checkout-session', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ items: cart.map((item) => ({ productId: item.product.id, quantity: item.quantity })) }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Le paiement a échoué');
      setCart([]);
      await fetchProducts();
      await fetchOrders(user);
      if (data.url) window.location.href = data.url;
      else setNotice(`Commande n°${data.order?.id} créée. Ajoutez STRIPE_SECRET_KEY sur Vercel pour activer le paiement hébergé.`);
    } catch (error) {
      setNotice(error instanceof Error ? error.message : 'Le paiement a échoué.');
    } finally {
      setCheckoutLoading(false);
    }
  };

  const logout = async () => {
    await supabase.auth.signOut();
    setUser(null);
    setOrders([]);
  };

  return (
    <div className="min-h-screen bg-white text-black selection:bg-black selection:text-white">
      <Header cartCount={cartCount} user={user} onCartOpen={() => setCartOpen(true)} onAuthOpen={() => setAuthOpen(true)} onLogout={logout} />
      <Hero />

      {notice && <div className="fixed bottom-5 left-1/2 z-40 w-[calc(100%-2rem)] max-w-xl -translate-x-1/2 rounded-full border border-white/10 bg-black px-5 py-3 text-center text-sm text-white shadow-2xl">{notice}</div>}

      <main>
        <section id="collection" className="px-4 py-20 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-7xl">
            <div className="flex flex-col gap-5 md:flex-row md:items-end md:justify-between">
              <div>
                <p className="text-xs uppercase tracking-[0.32em] text-black/45">Fragrances en vedette</p>
                <h2 className="mt-3 max-w-3xl font-serif text-4xl tracking-[-0.06em] sm:text-6xl">Flacons minimalistes. Souvenirs maximaux.</h2>
              </div>
              <p className="max-w-md text-base leading-7 text-black/55">Créée pour les collectionneurs qui souhaitent une garde-robe olfactive architecturale, sensuelle et intemporelle.</p>
            </div>

            {loadingProducts ? (
              <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {[0, 1, 2].map((index) => <div key={index} className="h-[560px] animate-pulse rounded-[2rem] bg-black/5" />)}
              </div>
            ) : (
              <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {featured.map((product) => <ProductCard key={product.id} product={product} onOpen={setSelectedProduct} onAdd={addToCart} />)}
              </div>
            )}
          </div>
        </section>

        <section id="ritual" className="overflow-hidden bg-[#f5f3f0] px-4 py-20 sm:px-6 lg:px-8">
          <div className="mx-auto grid max-w-7xl gap-10 lg:grid-cols-[0.9fr_1.1fr] lg:items-center">
            <motion.div initial={{ opacity: 0, x: -24 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }} transition={{ duration: 0.7 }} className="rounded-[2.5rem] bg-black p-8 text-white sm:p-12">
              <p className="text-xs uppercase tracking-[0.32em] text-white/45">Le rituel</p>
              <h2 className="mt-4 font-serif text-4xl tracking-[-0.06em] sm:text-6xl">Un nuage couture, pensé pour chaque jour.</h2>
              <p className="mt-6 text-lg leading-8 text-white/62">Chaque formule s’ouvre avec clarté, fleurit en texture puis se pose en signature sur mesure, discrète mais inoubliable.</p>
            </motion.div>
            <div className="grid gap-4 sm:grid-cols-3">
              {[
                { icon: Waves, title: 'Notes superposées', text: 'Les accords de tête, de cœur et de fond sont stockés en tableaux flexibles pour une gestion admin fluide.' },
                { icon: ShieldCheck, title: 'Paiement sécurisé', text: 'Les commandes authentifiées passent par les routes API, Supabase et l’intégration Stripe Checkout.' },
                { icon: Truck, title: 'Prêt pour l’expédition', text: 'Stock, statut, lignes d’articles et sessions Stripe sont structurés pour les équipes opérationnelles.' },
              ].map((item) => (
                <motion.div key={item.title} initial={{ opacity: 0, y: 18 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} className="rounded-[2rem] border border-black/10 bg-white p-6 shadow-sm">
                  <item.icon size={26} strokeWidth={1.4} />
                  <h3 className="mt-5 font-serif text-2xl tracking-[-0.05em]">{item.title}</h3>
                  <p className="mt-3 text-sm leading-6 text-black/55">{item.text}</p>
                </motion.div>
              ))}
            </div>
          </div>
        </section>

        <section className="px-4 py-20 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-7xl">
            <p className="text-xs uppercase tracking-[0.32em] text-black/45">Collection complète</p>
            <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {products.map((product) => <ProductCard key={product.id} product={product} onOpen={setSelectedProduct} onAdd={addToCart} />)}
            </div>
          </div>
        </section>

        <OrdersPanel orders={orders} signedIn={Boolean(user)} />
      </main>

      <footer className="bg-black px-4 py-12 text-white sm:px-6 lg:px-8">
        <div className="mx-auto flex max-w-7xl flex-col gap-6 border-t border-white/10 pt-8 md:flex-row md:items-center md:justify-between">
          <div>
            <p className="font-serif text-2xl tracking-[0.16em]">AMROUSSIA</p>
            <p className="mt-2 text-sm text-white/45">© {new Date().getFullYear()} Amroussia Frangrences. Architecture e-commerce de luxe.</p>
          </div>
          <div className="flex gap-5 text-xs uppercase tracking-[0.22em] text-white/45"><span>SEO prêt</span><span>Supabase</span><span>Stripe</span></div>
        </div>
      </footer>

      <ProductDetail product={selectedProduct} onClose={() => setSelectedProduct(null)} onAdd={addToCart} />
      <CartDrawer open={cartOpen} items={cart} loading={checkoutLoading} onClose={() => setCartOpen(false)} onQuantity={updateQuantity} onRemove={removeFromCart} onCheckout={checkout} />
      <AuthModal open={authOpen} onClose={() => setAuthOpen(false)} />
    </div>
  );
}

export default App;
