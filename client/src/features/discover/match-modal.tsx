import { type MatchDto } from '@skillder/shared';
import { MessageCircle, Sparkles, X } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { useNavigate } from 'react-router';
import { Avatar, gradientFor } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { useAuthStore } from '@/stores/auth-store';

const initialsOf = (name: string): string =>
  name
    .split(' ')
    .map((part) => part[0] ?? '')
    .join('')
    .slice(0, 2)
    .toUpperCase();

interface MatchModalProps {
  match: MatchDto | null;
  onClose: () => void;
}

/** Full-screen "It's a Match!" celebration on a mutual like. */
const MatchModal = ({ match, onClose }: MatchModalProps) => {
  const me = useAuthStore((s) => s.user);
  const navigate = useNavigate();

  return (
    <AnimatePresence>
      {match && (
        <motion.div
          className="fixed inset-0 z-[300] flex items-center justify-center overflow-hidden bg-[#14132B]/80 p-6 backdrop-blur-sm"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          role="dialog"
          aria-modal="true"
          aria-label="It's a match"
        >
          {/* Mesh glow behind the content */}
          <div
            className="pointer-events-none absolute inset-0 bg-gradient-mesh opacity-40"
            aria-hidden
          />

          <motion.div
            className="relative flex w-full max-w-[420px] flex-col items-center text-center"
            initial={{ scale: 0.8, y: 20 }}
            animate={{ scale: 1, y: 0 }}
            exit={{ scale: 0.9, opacity: 0 }}
            transition={{ type: 'spring', stiffness: 260, damping: 22 }}
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              aria-label="Close"
              onClick={onClose}
              className="absolute -top-2 right-0 inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border-none bg-white/10 text-white/80 hover:bg-white/20"
            >
              <X size={18} aria-hidden />
            </button>

            <motion.div
              initial={{ scale: 0, rotate: -20 }}
              animate={{ scale: 1, rotate: 0 }}
              transition={{ delay: 0.15, type: 'spring', stiffness: 300, damping: 15 }}
              className="mb-5 inline-flex items-center gap-2 text-white/90"
            >
              <Sparkles size={20} aria-hidden />
              <span className="font-display text-sm font-bold tracking-[0.2em] uppercase">
                A new match
              </span>
              <Sparkles size={20} aria-hidden />
            </motion.div>

            <h2 className="text-gradient m-0 mb-8 font-display text-[52px] leading-none font-extrabold tracking-[-0.03em]">
              It's a Match!
            </h2>

            {/* The two avatars leaning in */}
            <div className="mb-6 flex items-center justify-center">
              {me && (
                <motion.div
                  initial={{ x: 40, opacity: 0 }}
                  animate={{ x: 12, opacity: 1 }}
                  transition={{ delay: 0.2, type: 'spring', stiffness: 200, damping: 18 }}
                >
                  <Avatar
                    name={me.name}
                    initials={initialsOf(me.name)}
                    gradient={gradientFor(me.name)}
                    imageUrl={me.avatarUrl}
                    size={104}
                    ring
                  />
                </motion.div>
              )}
              <motion.div
                initial={{ x: -40, opacity: 0 }}
                animate={{ x: -12, opacity: 1 }}
                transition={{ delay: 0.2, type: 'spring', stiffness: 200, damping: 18 }}
              >
                <Avatar
                  name={match.user.name}
                  initials={initialsOf(match.user.name)}
                  gradient={gradientFor(match.user.name)}
                  imageUrl={match.user.avatarUrl}
                  size={104}
                  ring
                />
              </motion.div>
            </div>

            <p className="m-0 mb-8 max-w-[320px] text-[15px] leading-relaxed text-white/75">
              You and <strong className="text-white">{match.user.name.split(' ')[0]}</strong> both
              want to trade. Say hello and set up your first session.
            </p>

            <div className="flex w-full flex-col gap-2.5">
              <Button
                size="lg"
                className="w-full"
                onClick={() => {
                  onClose();
                  void navigate('/matches');
                }}
              >
                <MessageCircle size={16} aria-hidden />
                See your matches
              </Button>
              <Button
                variant="ghost"
                className="w-full text-white hover:bg-white/10"
                onClick={onClose}
              >
                Keep swiping
              </Button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export { MatchModal };
