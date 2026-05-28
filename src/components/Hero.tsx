import { motion } from 'framer-motion';
import { ArrowRight, Sparkles } from 'lucide-react';

export default function Hero() {
  return (
    <section id="top" className="relative isolate min-h-screen overflow-hidden bg-black pt-16 text-white">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_10%,rgba(255,255,255,0.22),transparent_25%),linear-gradient(180deg,#000_0%,#111_48%,#000_100%)]" />
      <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 1.2, ease: 'easeOut' }} className="absolute left-1/2 top-28 h-[520px] w-[520px] -translate-x-1/2 rounded-full border border-white/10 bg-white/[0.03] blur-sm" />
      <div className="relative mx-auto grid min-h-[calc(100vh-4rem)] max-w-7xl items-center gap-10 px-4 py-16 sm:px-6 lg:grid-cols-[1fr_0.9fr] lg:px-8">
        <div className="max-w-3xl">
          <motion.div initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8 }} className="mb-6 inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-4 py-2 text-xs uppercase tracking-[0.28em] text-white/75">
            <Sparkles size={14} /> Maison de Parfum
          </motion.div>
          <motion.h1 initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.9, delay: 0.08 }} className="font-serif text-5xl leading-[0.95] tracking-[-0.05em] sm:text-7xl lg:text-8xl">
            Amroussia<br />Frangrences
          </motion.h1>
          <motion.p initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.9, delay: 0.18 }} className="mt-8 max-w-2xl text-lg leading-8 text-white/68 sm:text-xl">
            Une maison de fragrance en noir et blanc où la sobriété inspirée d’Apple rencontre la couture inspirée de Dior. Découvrez des parfums sculpturaux composés d’agrumes lumineux, de fleurs veloutées, d’oud, d’ambre et de muscs seconde peau.
          </motion.p>
          <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.9, delay: 0.28 }} className="mt-10 flex flex-col gap-3 sm:flex-row">
            <a href="#collection" className="group inline-flex items-center justify-center gap-3 rounded-full bg-white px-7 py-4 text-sm font-semibold uppercase tracking-[0.22em] text-black transition hover:bg-white/90">
              Découvrir la collection <ArrowRight className="transition group-hover:translate-x-1" size={18} />
            </a>
            <a href="#ritual" className="inline-flex items-center justify-center rounded-full border border-white/20 px-7 py-4 text-sm font-semibold uppercase tracking-[0.22em] text-white transition hover:bg-white/10">
              Explorer le rituel
            </a>
          </motion.div>
        </div>
        <motion.div initial={{ opacity: 0, y: 40 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 1, delay: 0.2 }} className="relative mx-auto aspect-[4/5] w-full max-w-md">
          <div className="absolute inset-x-10 bottom-6 h-20 rounded-full bg-white/20 blur-3xl" />
          <div className="absolute inset-0 rounded-[3rem] border border-white/10 bg-gradient-to-b from-white/15 to-white/[0.02] p-2 shadow-[0_30px_120px_rgba(255,255,255,0.12)]">
            <div className="flex h-full flex-col items-center justify-center rounded-[2.5rem] border border-white/10 bg-black/60 p-8 text-center backdrop-blur-xl">
              <div className="h-64 w-36 rounded-[2rem] border border-white/25 bg-gradient-to-br from-white via-white/75 to-white/20 p-3 shadow-2xl">
                <div className="flex h-full flex-col items-center justify-between rounded-[1.5rem] bg-black px-4 py-8 text-white">
                  <span className="text-[10px] uppercase tracking-[0.35em] text-white/50">Extrait</span>
                  <span className="font-serif text-3xl tracking-[-0.08em]">A</span>
                  <span className="text-[10px] uppercase tracking-[0.32em]">Noir<br />Riviera</span>
                </div>
              </div>
              <p className="mt-8 max-w-xs text-sm leading-6 text-white/55">Conçu pour paraître léger à l’écran et inoubliable sur la peau.</p>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
