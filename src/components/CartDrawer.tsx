import { AnimatePresence, motion } from 'framer-motion';
import { Minus, Plus, ShoppingBag, Trash2, X } from 'lucide-react';
import type { CartItem } from '../types';

type CartDrawerProps = {
  open: boolean;
  items: CartItem[];
  loading: boolean;
  onClose: () => void;
  onQuantity: (productId: number, quantity: number) => void;
  onRemove: (productId: number) => void;
  onCheckout: () => void;
};

const formatPrice = (price: number) => new Intl.NumberFormat('fr-FR', { style: 'currency', currency: 'USD' }).format(price);

export default function CartDrawer({ open, items, loading, onClose, onQuantity, onRemove, onCheckout }: CartDrawerProps) {
  const subtotal = items.reduce((sum, item) => sum + item.product.price * item.quantity, 0);
  return (
    <AnimatePresence>
      {open && (
        <motion.div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-md" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
          <motion.aside initial={{ x: '100%' }} animate={{ x: 0 }} exit={{ x: '100%' }} transition={{ type: 'spring', damping: 30, stiffness: 230 }} className="ml-auto flex h-full w-full max-w-md flex-col bg-white text-black shadow-2xl">
            <div className="flex items-center justify-between border-b border-black/10 p-5">
              <div>
                <p className="text-xs uppercase tracking-[0.28em] text-black/45">Panier</p>
                <h2 className="font-serif text-3xl tracking-[-0.05em]">Votre sélection</h2>
              </div>
              <button onClick={onClose} className="rounded-full border border-black/10 p-2" aria-label="Fermer le panier"><X size={20} /></button>
            </div>
            <div className="flex-1 overflow-auto p-5">
              {items.length === 0 ? (
                <div className="flex h-full flex-col items-center justify-center text-center text-black/55">
                  <ShoppingBag size={42} strokeWidth={1.2} />
                  <p className="mt-4 font-serif text-2xl text-black">Votre panier est vide.</p>
                  <p className="mt-2 max-w-xs text-sm leading-6">Ajoutez une fragrance signature Amroussia pour commencer votre commande.</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {items.map((item) => (
                    <div key={item.product.id} className="flex gap-4 rounded-3xl border border-black/10 p-3">
                      <img src={item.product.images?.[0]} alt={item.product.fragrance_name} className="h-28 w-24 rounded-2xl object-cover" />
                      <div className="min-w-0 flex-1">
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <h3 className="font-serif text-xl tracking-[-0.04em]">{item.product.fragrance_name}</h3>
                            <p className="text-xs uppercase tracking-[0.18em] text-black/45">{item.product.size}</p>
                          </div>
                          <button onClick={() => onRemove(item.product.id)} className="rounded-full p-2 text-black/45 hover:bg-black/5 hover:text-black" aria-label="Supprimer l’article"><Trash2 size={16} /></button>
                        </div>
                        <div className="mt-4 flex items-center justify-between">
                          <div className="flex items-center rounded-full border border-black/10 p-1">
                            <button onClick={() => onQuantity(item.product.id, Math.max(1, item.quantity - 1))} className="rounded-full p-2 hover:bg-black/5" aria-label="Diminuer la quantité"><Minus size={14} /></button>
                            <span className="w-8 text-center text-sm font-semibold">{item.quantity}</span>
                            <button onClick={() => onQuantity(item.product.id, Math.min(item.product.stock, item.quantity + 1))} className="rounded-full p-2 hover:bg-black/5" aria-label="Augmenter la quantité"><Plus size={14} /></button>
                          </div>
                          <strong>{formatPrice(item.product.price * item.quantity)}</strong>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
            <div className="border-t border-black/10 p-5">
              <div className="mb-4 flex items-center justify-between text-lg">
                <span>Sous-total</span>
                <strong>{formatPrice(subtotal)}</strong>
              </div>
              <button onClick={onCheckout} disabled={!items.length || loading} className="w-full rounded-full bg-black px-6 py-4 text-sm font-semibold uppercase tracking-[0.22em] text-white transition hover:bg-neutral-800 disabled:cursor-not-allowed disabled:bg-neutral-300">
                {loading ? 'Préparation du paiement…' : 'Paiement sécurisé Stripe'}
              </button>
              <p className="mt-3 text-center text-xs leading-5 text-black/45">Taxes, livraison et échantillons offerts sont calculés lors du paiement sécurisé.</p>
            </div>
          </motion.aside>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
