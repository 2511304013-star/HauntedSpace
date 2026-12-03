import { motion } from 'framer-motion';
import { Ghost, Home } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function NotFoundPage() {
  return (
    <div className="min-h-[82vh] flex flex-col items-center justify-center px-4 text-center pt-20">
      <motion.div
        animate={{ y: [0, -10, 0] }}
        transition={{ duration: 3.5, repeat: Infinity, ease: 'easeInOut' }}
        className="w-20 h-20 rounded-2xl bg-gradient-to-br from-blood/30 to-purple-900/40 border border-ghost/30 flex items-center justify-center mb-6 shadow-cyan"
      >
        <Ghost className="w-10 h-10 text-ghost" />
      </motion.div>

      <h1 className="font-display text-6xl sm:text-8xl tracking-widest text-white text-glow-blood">
        404
      </h1>
      <h2 className="font-creepster text-3xl sm:text-4xl text-ghost mt-2 tracking-wider">
        Lost in the Haunted Cosmos
      </h2>
      <p className="text-sm text-slate-400 max-w-md mt-3 leading-relaxed">
        The corridor you stepped into has collapsed into shadow. Turn back before something notices
        you&apos;re here.
      </p>

      <Link
        to="/"
        className="mt-7 inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-blood hover:bg-blood-hover text-white font-semibold shadow-blood transition"
      >
        <Home className="w-4 h-4" />
        Return to Safety
      </Link>
    </div>
  );
}
