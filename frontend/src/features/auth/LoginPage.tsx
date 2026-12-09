import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import {
  Building2, Lock, Mail, AlertCircle, Loader2, Eye, EyeOff,
  Shield, Users, ClipboardCheck, ChevronRight,
} from 'lucide-react';
import { useAuthStore } from '../../store/authStore';

const loginSchema = z.object({
  email: z.string().min(1, 'Email is required').email('Please enter a valid email address'),
  password: z.string().min(1, 'Password is required'),
});

type LoginFormData = z.infer<typeof loginSchema>;

const features = [
  { icon: Building2, text: 'Multi-building society management' },
  { icon: Users, text: 'Resident & household registry' },
  { icon: Shield, text: 'Visitor tracking & security desk' },
  { icon: ClipboardCheck, text: 'Maintenance & complaint workflows' },
];

export const LoginPage = () => {
  const { login, error, clearError } = useAuthStore();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors },
  } = useForm<LoginFormData>({
    resolver: zodResolver(loginSchema),
  });

  const onSubmit = async (data: LoginFormData) => {
    setIsSubmitting(true);
    clearError();
    try {
      await login(data.email, data.password);
    } catch {
      // Error handled by store
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen flex">
      {/* ─── LEFT PANEL — Branding ─── */}
      <div
        className="hidden lg:flex lg:w-[55%] flex-col justify-between p-12 relative overflow-hidden"
        style={{ background: 'linear-gradient(135deg, #1a1f36 0%, #0f1424 60%, #0d1b2a 100%)' }}
      >
        {/* Background decorative elements */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          {/* Large circle top-right */}
          <div
            className="absolute -top-24 -right-24 w-96 h-96 rounded-full opacity-10"
            style={{ background: 'radial-gradient(circle, #06c48d 0%, transparent 70%)' }}
          />
          {/* Medium circle bottom-left */}
          <div
            className="absolute -bottom-32 -left-20 w-80 h-80 rounded-full opacity-8"
            style={{ background: 'radial-gradient(circle, #4c6ef5 0%, transparent 70%)' }}
          />
          {/* Grid pattern */}
          <div
            className="absolute inset-0 opacity-[0.03]"
            style={{
              backgroundImage: `
                linear-gradient(rgba(255,255,255,0.3) 1px, transparent 1px),
                linear-gradient(90deg, rgba(255,255,255,0.3) 1px, transparent 1px)
              `,
              backgroundSize: '48px 48px',
            }}
          />
          {/* Floating orbs */}
          <div className="absolute top-1/4 right-1/3 w-3 h-3 rounded-full bg-accent-500 opacity-60 animate-pulse" />
          <div className="absolute top-2/3 right-1/4 w-2 h-2 rounded-full bg-blue-400 opacity-40 animate-pulse" style={{ animationDelay: '0.8s' }} />
          <div className="absolute top-1/2 left-1/4 w-2 h-2 rounded-full bg-accent-400 opacity-50 animate-pulse" style={{ animationDelay: '1.6s' }} />
        </div>

        {/* Logo */}
        <div className="relative animate-slide-in-left">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-accent-500 flex items-center justify-center shadow-lg">
              <Building2 className="w-5 h-5 text-white" />
            </div>
            <div>
              <span className="font-bold text-white text-base tracking-tight block leading-tight">RADHE WINDSON</span>
              <span className="text-[11px] text-white/50 font-medium tracking-widest uppercase">Society ERP</span>
            </div>
          </div>
        </div>

        {/* Main content */}
        <div className="relative space-y-8 animate-fade-in" style={{ animationDelay: '0.15s' }}>
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full border border-accent-500/30 bg-accent-500/10 mb-6">
              <span className="w-1.5 h-1.5 rounded-full bg-accent-400 animate-pulse" />
              <span className="text-[11px] font-semibold text-accent-400 tracking-wide uppercase">Residential Society Platform</span>
            </div>
            <h1 className="text-4xl font-bold text-white leading-tight mb-4" style={{ letterSpacing: '-0.02em' }}>
              One community.<br />
              One platform.<br />
              <span className="text-accent-400">Complete control.</span>
            </h1>
            <p className="text-white/60 text-sm leading-relaxed max-w-sm">
              Manage every aspect of your residential society — from gate security to maintenance billing — from a single, intuitive platform.
            </p>
          </div>

          {/* Feature list */}
          <div className="space-y-3">
            {features.map(({ icon: Icon, text }, i) => (
              <div
                key={text}
                className="flex items-center gap-3 animate-slide-in-left"
                style={{ animationDelay: `${0.2 + i * 0.08}s` }}
              >
                <div className="w-8 h-8 rounded-lg bg-white/8 border border-white/10 flex items-center justify-center flex-shrink-0">
                  <Icon className="w-4 h-4 text-accent-400" />
                </div>
                <span className="text-sm text-white/70">{text}</span>
                <ChevronRight className="w-3.5 h-3.5 text-white/25 ml-auto" />
              </div>
            ))}
          </div>
        </div>

        {/* Footer */}
        <div className="relative flex items-center justify-between animate-fade-in" style={{ animationDelay: '0.5s' }}>
          <div className="text-[11px] text-white/35">
            <span className="font-semibold text-white/50">Shree RevaTech LLP</span>
            <span className="mx-1.5">·</span>
            <span>v1.0.0</span>
          </div>
          <div className="flex items-center gap-1.5 text-[11px] text-white/35">
            <Shield className="w-3 h-3" />
            <span>Encrypted · Secure</span>
          </div>
        </div>
      </div>

      {/* ─── RIGHT PANEL — Auth Form ─── */}
      <div className="flex-1 flex flex-col items-center justify-center px-6 py-12 bg-surface-50">
        {/* Mobile logo */}
        <div className="lg:hidden mb-8 flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-navy-900 flex items-center justify-center">
            <Building2 className="w-5 h-5 text-accent-400" />
          </div>
          <div>
            <span className="font-bold text-slate-900 text-base tracking-tight block">RADHE WINDSON</span>
            <span className="text-[11px] text-slate-400 font-medium">Society ERP</span>
          </div>
        </div>

        <div className="w-full max-w-sm animate-slide-in-right">
          {/* Form header */}
          <div className="mb-8">
            <h2 className="text-2xl font-bold text-slate-900 mb-1" style={{ letterSpacing: '-0.02em' }}>
              Welcome back
            </h2>
            <p className="text-sm text-slate-500">
              Sign in to access the society management portal.
            </p>
          </div>

          {/* Error banner */}
          {error && (
            <div className="mb-5 p-3.5 rounded-xl bg-red-50 border border-red-200 flex items-start gap-3">
              <AlertCircle className="w-4 h-4 text-red-500 flex-shrink-0 mt-0.5" />
              <span className="text-xs text-red-700 leading-relaxed">{error}</span>
            </div>
          )}

          <form className="space-y-5" onSubmit={handleSubmit(onSubmit)}>
            {/* Email field */}
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Email Address
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
                  <Mail className="h-4 w-4 text-slate-400" />
                </div>
                <input
                  type="email"
                  autoComplete="email"
                  disabled={isSubmitting}
                  placeholder="admin@radhewindson.local"
                  {...register('email')}
                  className={`w-full pl-10 pr-4 py-2.5 text-sm bg-white border rounded-xl
                    focus:outline-none focus:ring-2 focus:ring-accent-500 focus:border-transparent
                    disabled:opacity-60 disabled:bg-slate-50 transition-all
                    ${errors.email ? 'border-red-300 ring-1 ring-red-300' : 'border-slate-200 hover:border-slate-300'}`}
                />
              </div>
              {errors.email && (
                <p className="mt-1.5 text-xs text-red-600 font-medium flex items-center gap-1">
                  <AlertCircle className="w-3 h-3" />
                  {errors.email.message}
                </p>
              )}
            </div>

            {/* Password field */}
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Password
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
                  <Lock className="h-4 w-4 text-slate-400" />
                </div>
                <input
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  disabled={isSubmitting}
                  placeholder="••••••••••••"
                  {...register('password')}
                  className={`w-full pl-10 pr-11 py-2.5 text-sm bg-white border rounded-xl
                    focus:outline-none focus:ring-2 focus:ring-accent-500 focus:border-transparent
                    disabled:opacity-60 disabled:bg-slate-50 transition-all
                    ${errors.password ? 'border-red-300 ring-1 ring-red-300' : 'border-slate-200 hover:border-slate-300'}`}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute inset-y-0 right-0 pr-3.5 flex items-center text-slate-400 hover:text-slate-600 transition-colors"
                  tabIndex={-1}
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
              {errors.password && (
                <p className="mt-1.5 text-xs text-red-600 font-medium flex items-center gap-1">
                  <AlertCircle className="w-3 h-3" />
                  {errors.password.message}
                </p>
              )}
            </div>

            {/* Submit button */}
            <button
              type="submit"
              disabled={isSubmitting}
              className={`w-full flex justify-center items-center gap-2.5 py-2.5 px-4 rounded-xl
                text-sm font-semibold text-white shadow-sm transition-all
                focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-accent-500
                disabled:opacity-60 disabled:cursor-not-allowed
                ${isSubmitting
                  ? 'bg-accent-600'
                  : 'bg-accent-600 hover:bg-accent-700 active:scale-[0.99]'
                }`}
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Signing in...</span>
                </>
              ) : (
                <span>Sign in to ERP</span>
              )}
            </button>

            {/* Quick Test Role Credentials */}
            <div className="pt-2">
              <div className="flex items-center justify-between mb-2">
                <span className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider">Quick Fill Test Role</span>
                <span className="text-[10px] text-accent-600 bg-accent-50 px-2 py-0.5 rounded-full font-medium">1-Click Test</span>
              </div>
              <div className="grid grid-cols-2 gap-2 text-xs">
                <button
                  type="button"
                  onClick={() => {
                    setValue('email', 'admin@radhewindson.local');
                    setValue('password', 'Admin@RadheWindson2026!');
                  }}
                  className="p-2 border border-slate-200 rounded-lg hover:border-accent-500 hover:bg-accent-50/50 transition-all text-left group"
                >
                  <div className="font-semibold text-slate-800 group-hover:text-accent-700">👑 Admin</div>
                  <div className="text-[10px] text-slate-400 truncate">admin@radhewindson.local</div>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setValue('email', 'committee@radhewindson.local');
                    setValue('password', 'Committee@RadheWindson2026!');
                  }}
                  className="p-2 border border-slate-200 rounded-lg hover:border-blue-500 hover:bg-blue-50/50 transition-all text-left group"
                >
                  <div className="font-semibold text-slate-800 group-hover:text-blue-700">🏛️ Committee</div>
                  <div className="text-[10px] text-slate-400 truncate">committee@radhewindson.local</div>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setValue('email', 'security@radhewindson.local');
                    setValue('password', 'Security@RadheWindson2026!');
                  }}
                  className="p-2 border border-slate-200 rounded-lg hover:border-amber-500 hover:bg-amber-50/50 transition-all text-left group"
                >
                  <div className="font-semibold text-slate-800 group-hover:text-amber-700">🛡️ Security</div>
                  <div className="text-[10px] text-slate-400 truncate">security@radhewindson.local</div>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setValue('email', 'resident@radhewindson.local');
                    setValue('password', 'Resident@RadheWindson2026!');
                  }}
                  className="p-2 border border-slate-200 rounded-lg hover:border-emerald-500 hover:bg-emerald-50/50 transition-all text-left group"
                >
                  <div className="font-semibold text-slate-800 group-hover:text-emerald-700">🏡 Resident</div>
                  <div className="text-[10px] text-slate-400 truncate">resident@radhewindson.local</div>
                </button>
              </div>
            </div>
          </form>

          {/* Footer */}
          <div className="mt-8 pt-6 border-t border-slate-100">
            <div className="flex items-center justify-center gap-2 text-xs text-slate-400">
              <Shield className="w-3.5 h-3.5 text-accent-500" />
              <span>Session secured via encrypted HttpOnly credentials</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
