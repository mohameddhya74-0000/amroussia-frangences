import { AnimatePresence, motion } from 'framer-motion';
import { Mail, X } from 'lucide-react';
import { FormEvent, useState } from 'react';
import supabase from '../lib/supabase';
import { signInWithGoogle } from '../lib/googleAuth';

type AuthModalProps = {
  open: boolean;
  onClose: () => void;
};

export default function AuthModal({ open, onClose }: AuthModalProps) {
  const [mode, setMode] = useState<'signin' | 'signup' | 'reset'>('signin');
  const [email, setEmail] = useState('demo@amroussia.com');
  const [password, setPassword] = useState('password123');
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    setLoading(true);
    setMessage('');
    try {
      if (mode === 'reset') {
        const { error } = await supabase.auth.resetPasswordForEmail(email, { redirectTo: window.location.origin });
        if (error) throw error;
        setMessage('Lien de réinitialisation envoyé. Vérifiez votre e-mail.');
      } else if (mode === 'signup') {
        const { error } = await supabase.auth.signUp({ email, password });
        if (error) throw error;
        setMessage('Compte créé. Vous pouvez désormais accéder à votre espace Amroussia.');
        setTimeout(onClose, 700);
      } else {
        const { error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) throw error;
        setMessage('Connexion réussie.');
        setTimeout(onClose, 500);
      }
    } catch (err) {
      setMessage(err instanceof Error ? err.message : 'Échec de l’authentification.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-50 grid place-items-center bg-black/70 p-4 backdrop-blur-xl">
          <motion.div initial={{ opacity: 0, y: 24, scale: 0.97 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 20, scale: 0.97 }} className="w-full max-w-md rounded-[2rem] bg-white p-6 text-black shadow-2xl sm:p-8">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-xs uppercase tracking-[0.28em] text-black/45">Client privé</p>
                <h2 className="mt-2 font-serif text-4xl tracking-[-0.06em]">{mode === 'signup' ? 'Créer un compte' : mode === 'reset' ? 'Mot de passe oublié' : 'Bienvenue'}</h2>
              </div>
              <button onClick={onClose} className="rounded-full border border-black/10 p-2" aria-label="Fermer l’authentification"><X size={20} /></button>
            </div>

            <form onSubmit={submit} className="mt-7 space-y-4">
              <label className="block">
                <span className="mb-2 block text-xs uppercase tracking-[0.2em] text-black/45">E-mail</span>
                <input type="email" value={email} onChange={(event) => setEmail(event.target.value)} className="w-full rounded-2xl border border-black/10 bg-black/[0.03] px-4 py-3 outline-none transition focus:border-black" required />
              </label>
              {mode !== 'reset' && (
                <label className="block">
                  <span className="mb-2 block text-xs uppercase tracking-[0.2em] text-black/45">Mot de passe</span>
                  <input type="password" value={password} onChange={(event) => setPassword(event.target.value)} className="w-full rounded-2xl border border-black/10 bg-black/[0.03] px-4 py-3 outline-none transition focus:border-black" required minLength={6} />
                </label>
              )}
              <button disabled={loading} className="flex w-full items-center justify-center gap-2 rounded-full bg-black px-6 py-4 text-sm font-semibold uppercase tracking-[0.2em] text-white transition hover:bg-neutral-800 disabled:bg-neutral-300">
                <Mail size={17} /> {loading ? 'Veuillez patienter…' : mode === 'signup' ? 'S’inscrire' : mode === 'reset' ? 'Envoyer le lien' : 'Se connecter'}
              </button>
            </form>

            <div className="my-5 flex items-center gap-3 text-xs uppercase tracking-[0.18em] text-black/35"><span className="h-px flex-1 bg-black/10" />ou<span className="h-px flex-1 bg-black/10" /></div>
            <button onClick={() => signInWithGoogle('Amroussia Frangrences')} className="w-full rounded-full border border-black/10 px-6 py-4 text-sm font-semibold uppercase tracking-[0.18em] transition hover:bg-black/5">Continuer avec Google</button>
            {message && <p className="mt-4 rounded-2xl bg-black/[0.04] p-3 text-sm leading-6 text-black/65">{message}</p>}
            <div className="mt-6 flex flex-wrap justify-center gap-x-4 gap-y-2 text-sm text-black/55">
              <button onClick={() => setMode(mode === 'signin' ? 'signup' : 'signin')} className="underline-offset-4 hover:underline">{mode === 'signup' ? 'Déjà un compte ?' : 'Créer un compte'}</button>
              <button onClick={() => setMode('reset')} className="underline-offset-4 hover:underline">Réinitialiser le mot de passe</button>
              {mode === 'reset' && <button onClick={() => setMode('signin')} className="underline-offset-4 hover:underline">Retour à la connexion</button>}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
