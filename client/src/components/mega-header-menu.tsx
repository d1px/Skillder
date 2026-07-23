import {
  ArrowRight,
  Check,
  ChevronDown,
  Crown,
  Heart,
  MessageCircle,
  Sparkles,
  Star,
  Zap,
} from 'lucide-react';
import { useState } from 'react';
import { Link } from 'react-router';
import { AnimatedGradient } from '@/components/animated-gradient';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';

const TIERS = [
  {
    name: 'Skillder Free',
    badge: 'Standard',
    price: '$0 / mo',
    color: 'from-slate-500/20 to-zinc-500/10 border-slate-500/30 text-slate-300',
    barColor: 'bg-slate-400',
    matchScore: 65,
    perks: ['Unlimited Local Swipes', 'Basic Compatibility Scoring', 'Standard Chat Queue'],
  },
  {
    name: 'Skillder Gold',
    badge: 'Most Popular',
    price: '$12 / mo',
    color: 'from-amber-500/20 to-yellow-500/10 border-amber-500/30 text-amber-300',
    barColor: 'bg-amber-400',
    matchScore: 88,
    perks: [
      '5x Super Likes / 48 hrs',
      '1x Free Monthly Boost',
      'Global Location Switcher',
      'See Who Liked You',
    ],
  },
  {
    name: 'Skillder Platinum',
    badge: 'Ultimate Tier',
    price: '$24 / mo',
    color: 'from-violet-500/20 to-indigo-500/10 border-violet-500/30 text-violet-300',
    barColor: 'bg-violet-400',
    matchScore: 98,
    perks: [
      'Priority DM Previews',
      'Unlimited Boosts',
      'Verified Blue Checkmark',
      'Custom AI Match Digest',
    ],
  },
];

export const MegaHeaderNav = () => {
  const [activeMenu, setActiveMenu] = useState<'tiers' | 'features' | 'location' | 'safety' | null>(
    null,
  );

  return (
    <div
      className="relative flex items-center gap-7 text-sm font-medium text-muted"
      onMouseLeave={() => setActiveMenu(null)}
    >
      {/* Subscriptions Tier Comparison Dropdown */}
      <div
        className="relative py-2"
        onMouseEnter={() => setActiveMenu('tiers')}
        onMouseLeave={() => setActiveMenu(null)}
      >
        <button
          onClick={() => setActiveMenu(activeMenu === 'tiers' ? null : 'tiers')}
          className={`flex items-center gap-1.5 font-semibold transition-colors ${
            activeMenu === 'tiers' ? 'text-primary-500' : 'hover:text-ink'
          }`}
        >
          <Crown size={15} className="text-amber-400" />
          Subscription
          <ChevronDown
            size={14}
            className={`transition-transform duration-200 ${activeMenu === 'tiers' ? 'rotate-180 text-primary-500' : ''}`}
          />
        </button>

        {activeMenu === 'tiers' && (
          <div className="absolute left-1/2 top-full z-50 mt-2 w-[720px] -translate-x-1/2 rounded-2xl border border-white/10 bg-black/90 p-6 shadow-2xl backdrop-blur-2xl transition-all">
            <AnimatedGradient
              colors={['#6E45F2', '#B65EE3', '#FB5E40']}
              speed={0.05}
              blur="heavy"
            />
            <div className="relative z-10 backdrop-blur-sm">
              <div className="mb-4 flex items-center justify-between border-b border-white/10 pb-3">
                <div>
                  <h4 className="m-0 font-display text-lg font-extrabold text-white">
                    Tier Comparison & Match Power Matrix
                  </h4>
                  <p className="m-0 text-xs text-slate-400">
                    Compare features and match speed across membership levels.
                  </p>
                </div>
                <Badge className="bg-amber-500/20 text-amber-300 border border-amber-500/30">
                  <Sparkles size={11} className="mr-1 inline" /> Real-time Comparison Chart
                </Badge>
              </div>

              {/* Interactive Comparison Chart Bars */}
              <div className="grid grid-cols-3 gap-4">
                {TIERS.map((tier) => (
                  <div
                    key={tier.name}
                    className={`relative rounded-xl border bg-gradient-to-b p-4 backdrop-blur-md ${tier.color}`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-white">{tier.name}</span>
                      <Badge className="bg-black/40 text-[10px] text-white border border-white/10">
                        {tier.badge}
                      </Badge>
                    </div>
                    <div className="mt-2 font-display text-xl font-extrabold text-white">
                      {tier.price}
                    </div>

                    {/* Chart Meter */}
                    <div className="mt-3">
                      <div className="flex justify-between text-[11px] font-bold text-slate-300 mb-1">
                        <span>Match Velocity</span>
                        <span>{tier.matchScore}%</span>
                      </div>
                      <div className="h-2 w-full overflow-hidden rounded-full bg-black/50">
                        <div
                          className={`h-full rounded-full transition-all duration-500 ${tier.barColor}`}
                          style={{ width: `${tier.matchScore}%` }}
                        />
                      </div>
                    </div>

                    <ul className="mt-4 flex flex-col gap-2 p-0 list-none text-xs text-slate-300">
                      {tier.perks.map((p) => (
                        <li key={p} className="flex items-center gap-1.5">
                          <Check size={12} className="text-emerald-400 shrink-0" />
                          <span className="truncate">{p}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>

              <div className="mt-5 flex items-center justify-between border-t border-white/10 pt-4">
                <span className="text-xs text-slate-400">
                  All memberships include double blind safety guarantees & verified support.
                </span>
                <Button
                  asChild
                  size="sm"
                  className="bg-gradient-primary text-white shadow-glow"
                  onClick={() => setActiveMenu(null)}
                >
                  <Link to="/app/premium">
                    Upgrade Subscription
                    <ArrowRight size={14} className="ml-1" />
                  </Link>
                </Button>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Features Dropdown */}
      <div
        className="relative py-2"
        onMouseEnter={() => setActiveMenu('features')}
        onMouseLeave={() => setActiveMenu(null)}
      >
        <button
          onClick={() => setActiveMenu(activeMenu === 'features' ? null : 'features')}
          className={`flex items-center gap-1.5 font-semibold transition-colors ${
            activeMenu === 'features' ? 'text-primary-500' : 'hover:text-ink'
          }`}
        >
          Features
          <ChevronDown
            size={14}
            className={`transition-transform duration-200 ${activeMenu === 'features' ? 'rotate-180 text-primary-500' : ''}`}
          />
        </button>

        {activeMenu === 'features' && (
          <div className="absolute left-1/2 top-full z-50 mt-2 w-[420px] -translate-x-1/2 rounded-2xl border border-white/10 bg-black/90 p-5 shadow-2xl backdrop-blur-2xl transition-all">
            <AnimatedGradient
              colors={['#6E45F2', '#B65EE3', '#34D7A8']}
              speed={0.05}
              blur="heavy"
            />
            <div className="relative z-10 backdrop-blur-sm">
              <div className="mb-3 border-b border-white/10 pb-2">
                <h4 className="m-0 font-display text-xs font-bold text-white uppercase tracking-wider">
                  Platform Core Features
                </h4>
              </div>
              <div className="grid grid-cols-2 gap-3 text-xs">
                <div className="rounded-xl border border-white/10 bg-white/5 p-3 hover:bg-white/10 transition-colors">
                  <Zap className="text-amber-400 mb-1" size={18} />
                  <div className="font-bold text-white">Discover Deck</div>
                  <div className="text-[11px] text-slate-400 mt-0.5">
                    Swipe card ranking by skill fit.
                  </div>
                </div>
                <div className="rounded-xl border border-white/10 bg-white/5 p-3 hover:bg-white/10 transition-colors">
                  <Heart className="text-pink-400 mb-1" size={18} />
                  <div className="font-bold text-white">Smart Match</div>
                  <div className="text-[11px] text-slate-400 mt-0.5">
                    Instant dual compatibility scoring.
                  </div>
                </div>
                <div className="rounded-xl border border-white/10 bg-white/5 p-3 hover:bg-white/10 transition-colors">
                  <MessageCircle className="text-cyan-400 mb-1" size={18} />
                  <div className="font-bold text-white">Live Chat</div>
                  <div className="text-[11px] text-slate-400 mt-0.5">
                    Real time socket messaging.
                  </div>
                </div>
                <div className="rounded-xl border border-white/10 bg-white/5 p-3 hover:bg-white/10 transition-colors">
                  <Star className="text-emerald-400 mb-1" size={18} />
                  <div className="font-bold text-white">Reviews</div>
                  <div className="text-[11px] text-slate-400 mt-0.5">
                    Earn peer verified reputation.
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Safety Link */}
      <a
        href="#safety"
        onMouseEnter={() => setActiveMenu(null)}
        onClick={() => setActiveMenu(null)}
        className="transition-colors hover:text-ink font-semibold"
      >
        Safety
      </a>

      {/* About Us Link */}
      <a
        href="#about"
        onMouseEnter={() => setActiveMenu(null)}
        onClick={() => setActiveMenu(null)}
        className="transition-colors hover:text-ink font-semibold"
      >
        About Us
      </a>
    </div>
  );
};
