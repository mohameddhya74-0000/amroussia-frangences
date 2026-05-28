import { AnimatePresence, motion } from 'framer-motion';
import { Menu, Search, ShoppingBag, User, X } from 'lucide-react';
import type { User as SupabaseUser } from '@supabase/supabase-js';
import { useState } from 'react';

type HeaderProps = {
  cartCount: number;
  user: SupabaseUser | null;
  onCartOpen: () => void;
  onAuthOpen: () => void;
  onLogout: () => void;
};

export default function Header({ cartCount, user, onCartOpen, onAuthOpen, onLogout }: HeaderProps) {
  const [open, setOpen] = useState(false);

  const links = [
    { label: 'Collection', href: '#collection' },
    { label: 'Rituel', href: '#ritual' },
    { label: 'Notes', href: '#notes' },
    { label: 'Commandes', href: '#orders' },
  ];

  return (
    <header className="fixed inset-x-0 top-0 z-40 border-b border-white/10 bg-black/70 text-white backdrop-blur-2xl">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <a href="#top" className="group flex items-center gap-3" aria-label="Accueil Amroussia Frangrences">
          <span className="flex h-8 w-8 items-center justify-center rounded-full border border-white/25 bg-white text-sm font-semibold text-black transition group-hover:scale-105">A</span>
          <span className="font-serif text-lg tracking-[0.22em]">AMROUSSIA</span>
        </a>

        <nav className="hidden items-center gap-8 text-xs uppercase tracking-[0.28em] text-white/70 md:flex">
          {links.map((link) => (
            <a key={link.href} href={link.href} className="transition hover:text-white">
              {link.label}
            </a>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          <button className="hidden rounded-full p-2 text-white/75 transition hover:bg-white/10 hover:text-white sm:inline-flex" aria-label="Rechercher des fragrances">
            <Search size={19} />
          </button>
          <button onClick={user ? onLogout : onAuthOpen} className="rounded-full p-2 text-white/75 transition hover:bg-white/10 hover:text-white" aria-label={user ? 'Se déconnecter' : 'Se connecter'}>
            <User size={19} />
          </button>
          <button onClick={onCartOpen} className="relative rounded-full p-2 text-white/75 transition hover:bg-white/10 hover:text-white" aria-label="Ouvrir le panier">
            <ShoppingBag size={20} />
            {cartCount > 0 && <span className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-white px-1 text-[10px] font-bold text-black">{cartCount}</span>}
          </button>
          <button onClick={() => setOpen(true)} className="rounded-full p-2 text-white/75 transition hover:bg-white/10 md:hidden" aria-label="Ouvrir la navigation">
            <Menu size={21} />
          </button>
        </div>
      </div>

      <AnimatePresence>
        {open && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-50 bg-black/70 backdrop-blur-xl md:hidden">
            <motion.div initial={{ x: '100%' }} animate={{ x: 0 }} exit={{ x: '100%' }} transition={{ type: 'spring', damping: 28, stiffness: 220 }} className="ml-auto flex h-screen w-[86%] max-w-sm flex-col bg-[#070707] p-6 shadow-2xl">
              <div className="flex items-center justify-between">
                <span className="font-serif text-xl tracking-[0.22em]">AMROUSSIA</span>
                <button onClick={() => setOpen(false)} className="rounded-full border border-white/10 p-2" aria-label="Fermer le menu"><X size={20} /></button>
              </div>
              <nav className="mt-12 flex flex-col gap-7 text-lg uppercase tracking-[0.22em] text-white/75">
                {links.map((link) => (
                  <a key={link.href} href={link.href} onClick={() => setOpen(false)} className="border-b border-white/10 pb-4 transition hover:text-white">
                    {link.label}
                  </a>
                ))}
              </nav>
              <button onClick={() => { setOpen(false); user ? onLogout() : onAuthOpen(); }} className="mt-auto rounded-full bg-white px-6 py-3 text-sm font-semibold uppercase tracking-[0.22em] text-black">
                {user ? 'Déconnexion' : 'Compte'}
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
