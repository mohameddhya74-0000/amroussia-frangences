import { motion } from 'framer-motion';
import type { Order } from '../types';

type OrdersPanelProps = {
  orders: Order[];
  signedIn: boolean;
};

const formatPrice = (price: number) => new Intl.NumberFormat('fr-FR', { style: 'currency', currency: 'USD' }).format(price);

export default function OrdersPanel({ orders, signedIn }: OrdersPanelProps) {
  return (
    <section id="orders" className="bg-black px-4 py-20 text-white sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl">
        <div className="grid gap-8 lg:grid-cols-[0.8fr_1.2fr] lg:items-start">
          <div>
            <p className="text-xs uppercase tracking-[0.32em] text-white/45">Base de données commandes</p>
            <h2 className="mt-3 font-serif text-4xl tracking-[-0.06em] sm:text-6xl">Commandes clients, prêtes pour la préparation.</h2>
            <p className="mt-5 max-w-xl leading-8 text-white/58">Chaque paiement crée une commande et ses lignes d’articles dans Supabase, avec une structure adaptée aux tableaux de bord admin, aux flux de stock et à la réconciliation Stripe.</p>
          </div>
          <div className="rounded-[2rem] border border-white/10 bg-white/[0.04] p-4 backdrop-blur-xl sm:p-6">
            {!signedIn ? (
              <div className="py-14 text-center text-white/55">Connectez-vous pour consulter votre historique de commandes privé. Les identifiants de démonstration sont préremplis dans la fenêtre de compte.</div>
            ) : orders.length === 0 ? (
              <div className="py-14 text-center text-white/55">Aucune commande pour le moment. Finalisez un paiement pour alimenter votre registre.</div>
            ) : (
              <div className="space-y-3">
                {orders.map((order, index) => (
                  <motion.div key={order.id} initial={{ opacity: 0, y: 12 }} whileInView={{ opacity: 1, y: 0 }} transition={{ delay: index * 0.05 }} viewport={{ once: true }} className="rounded-3xl border border-white/10 bg-black/40 p-4">
                    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                      <div>
                        <p className="text-xs uppercase tracking-[0.22em] text-white/40">Commande n°{order.id} · {order.status}</p>
                        <h3 className="mt-1 font-serif text-2xl tracking-[-0.04em]">{formatPrice(order.total)}</h3>
                      </div>
                      <span className="text-sm text-white/55">{new Date(order.created_at).toLocaleDateString('fr-FR')}</span>
                    </div>
                    <div className="mt-3 space-y-2 text-sm text-white/62">
                      {order.order_items?.map((item) => <div key={item.id} className="flex justify-between gap-3"><span>{item.fragrance_name} × {item.quantity}</span><span>{formatPrice(item.line_total)}</span></div>)}
                    </div>
                  </motion.div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
