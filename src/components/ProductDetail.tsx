import { AnimatePresence, motion } from 'framer-motion';
import { Minus, Plus, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import type { Product } from '../types';

type ProductDetailProps = {
  product: Product | null;
  onClose: () => void;
  onAdd: (product: Product, quantity: number) => void;
};

const formatPrice = (price: number) => new Intl.NumberFormat('fr-FR', { style: 'currency', currency: 'USD' }).format(price);

export default function ProductDetail({ product, onClose, onAdd }: ProductDetailProps) {
  const [quantity, setQuantity] = useState(1);

  useEffect(() => {
    setQuantity(1);
  }, [product?.id]);

  return (
    <AnimatePresence>
      {product && (
        <motion.div className="fixed inset-0 z-50 bg-black/70 p-3 backdrop-blur-xl sm:p-6" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} role="dialog" aria-modal="true">
          <motion.div initial={{ opacity: 0, y: 40, scale: 0.98 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 30, scale: 0.98 }} transition={{ type: 'spring', damping: 28, stiffness: 220 }} className="mx-auto grid max-h-[92vh] max-w-6xl overflow-auto rounded-[2rem] bg-white shadow-2xl lg:grid-cols-2">
            <div className="relative min-h-[440px] bg-[#f2f0ec]">
              <button onClick={onClose} className="absolute right-4 top-4 z-10 rounded-full bg-white/85 p-2 text-black shadow" aria-label="Fermer la fiche produit"><X size={20} /></button>
              <img src={product.images?.[0]} alt={product.fragrance_name} className="h-full min-h-[440px] w-full object-cover" />
            </div>
            <div className="p-6 sm:p-10">
              <p className="text-xs uppercase tracking-[0.32em] text-black/45">{product.brand} · {product.concentration}</p>
              <h2 className="mt-4 font-serif text-4xl tracking-[-0.06em] text-black sm:text-6xl">{product.fragrance_name}</h2>
              <p className="mt-5 text-lg leading-8 text-black/62">{product.description}</p>
              <div className="mt-7 grid grid-cols-2 gap-3 text-sm">
                <div className="rounded-2xl border border-black/10 p-4"><span className="block text-black/45">Taille</span><strong>{product.size}</strong></div>
                <div className="rounded-2xl border border-black/10 p-4"><span className="block text-black/45">Stock</span><strong>{product.stock} disponible{product.stock > 1 ? 's' : ''}</strong></div>
              </div>
              <div id="notes" className="mt-8 space-y-5">
                <NoteRow label="Tête" notes={product.top_notes} />
                <NoteRow label="Cœur" notes={product.middle_notes} />
                <NoteRow label="Fond" notes={product.base_notes} />
              </div>
              <div className="mt-9 flex flex-col gap-4 sm:flex-row sm:items-center">
                <div className="flex w-fit items-center rounded-full border border-black/10 p-1">
                  <button onClick={() => setQuantity(Math.max(1, quantity - 1))} className="rounded-full p-3 hover:bg-black/5" aria-label="Diminuer la quantité"><Minus size={16} /></button>
                  <span className="w-10 text-center font-semibold">{quantity}</span>
                  <button onClick={() => setQuantity(Math.min(product.stock, quantity + 1))} className="rounded-full p-3 hover:bg-black/5" aria-label="Augmenter la quantité"><Plus size={16} /></button>
                </div>
                <button onClick={() => onAdd(product, quantity)} disabled={product.stock <= 0} className="flex-1 rounded-full bg-black px-7 py-4 text-sm font-semibold uppercase tracking-[0.22em] text-white transition hover:bg-neutral-800 disabled:bg-neutral-300">
                  Ajouter au panier · {formatPrice(product.price * quantity)}
                </button>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

function NoteRow({ label, notes }: { label: string; notes: string[] }) {
  return (
    <div>
      <p className="mb-2 text-xs uppercase tracking-[0.26em] text-black/45">Notes de {label.toLowerCase()}</p>
      <div className="flex flex-wrap gap-2">
        {notes.map((note) => <span key={note} className="rounded-full bg-black px-3 py-1.5 text-xs uppercase tracking-[0.16em] text-white">{note}</span>)}
      </div>
    </div>
  );
}
