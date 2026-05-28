import { motion } from 'framer-motion';
import { ShoppingBag } from 'lucide-react';
import type { Product } from '../types';

type ProductCardProps = {
  product: Product;
  onOpen: (product: Product) => void;
  onAdd: (product: Product) => void;
};

const formatPrice = (price: number) => new Intl.NumberFormat('fr-FR', { style: 'currency', currency: 'USD' }).format(price);

export default function ProductCard({ product, onOpen, onAdd }: ProductCardProps) {
  const image = product.images?.[0];
  return (
    <motion.article layout initial={{ opacity: 0, y: 24 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: '-80px' }} transition={{ duration: 0.6 }} className="group overflow-hidden rounded-[2rem] border border-black/10 bg-white shadow-sm transition hover:-translate-y-1 hover:shadow-2xl">
      <button onClick={() => onOpen(product)} className="block w-full text-left" aria-label={`Voir ${product.fragrance_name}`}>
        <div className="relative aspect-[4/5] overflow-hidden bg-[#f4f2ef]">
          {image && <img src={image} alt={`Flacon ${product.fragrance_name}`} className="h-full w-full object-cover transition duration-700 group-hover:scale-105" loading="lazy" />}
          <div className="absolute left-4 top-4 rounded-full bg-black px-3 py-1 text-[10px] uppercase tracking-[0.22em] text-white">{product.concentration}</div>
          <div className="absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-black/35 to-transparent" />
        </div>
        <div className="p-5 sm:p-6">
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="text-xs uppercase tracking-[0.26em] text-black/45">{product.brand}</p>
              <h3 className="mt-2 font-serif text-2xl tracking-[-0.04em] text-black">{product.fragrance_name}</h3>
            </div>
            <span className="text-sm font-semibold text-black">{formatPrice(product.price)}</span>
          </div>
          <p className="mt-3 line-clamp-2 text-sm leading-6 text-black/55">{product.description}</p>
          <div className="mt-5 flex flex-wrap gap-2">
            {product.top_notes.slice(0, 3).map((note) => (
              <span key={note} className="rounded-full border border-black/10 px-3 py-1 text-[11px] uppercase tracking-[0.16em] text-black/55">{note}</span>
            ))}
          </div>
        </div>
      </button>
      <div className="px-5 pb-5 sm:px-6 sm:pb-6">
        <button onClick={() => onAdd(product)} disabled={product.stock <= 0} className="flex w-full items-center justify-center gap-2 rounded-full bg-black px-5 py-3 text-sm font-semibold uppercase tracking-[0.2em] text-white transition hover:bg-neutral-800 disabled:cursor-not-allowed disabled:bg-neutral-300">
          <ShoppingBag size={17} /> {product.stock > 0 ? 'Ajouter au panier' : 'Épuisé'}
        </button>
      </div>
    </motion.article>
  );
}
