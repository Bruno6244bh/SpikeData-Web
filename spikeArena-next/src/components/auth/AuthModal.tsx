import { useEffect, useState, type FormEvent } from "react";
import { isAxiosError } from "axios";
import { CheckCircle2, Eye, EyeOff, LogOut, ShieldCheck, X, XCircle } from "lucide-react";
import {
  checkNicknameAvailability,
  getGoogleOAuthUrl,
  loginWithPassword,
  registerWithPassword,
  submitNickname,
} from "@/api/auth";
import { useAuth, type AuthModalTab } from "@/context/AuthContext";
import { useLanguage } from "@/context/LanguageContext";
import Button from "@/components/ui/Button";

const NICKNAME_REGEX = /^[A-Za-z0-9_.-]{3,24}$/;

function GoogleIcon() {
  return (
    <svg viewBox="0 0 24 24" className="w-4 h-4 flex-shrink-0" aria-hidden="true">
      <path
        fill="#EA4335"
        d="M12 10.2v3.9h5.5c-.2 1.3-1.5 3.9-5.5 3.9-3.3 0-6-2.7-6-6s2.7-6 6-6c1.9 0 3.1.8 3.9 1.5l2.7-2.6C16.9 3.3 14.7 2.4 12 2.4 6.7 2.4 2.4 6.7 2.4 12s4.3 9.6 9.6 9.6c5.5 0 9.2-3.9 9.2-9.4 0-.6-.1-1.1-.2-1.6H12z"
      />
      <path
        fill="#34A853"
        d="M3.5 7.4l3.2 2.3C7.6 7.9 9.6 6.6 12 6.6c1.9 0 3.1.8 3.9 1.5l2.7-2.6C16.9 3.3 14.7 2.4 12 2.4 8.3 2.4 5.1 4.5 3.5 7.4z"
      />
      <path
        fill="#FBBC05"
        d="M12 21.6c2.6 0 4.9-.9 6.5-2.4l-3-2.5c-.8.6-1.9 1-3.5 1-2.7 0-5-1.8-5.8-4.3l-3.3 2.5C4.5 19.3 8 21.6 12 21.6z"
      />
      <path
        fill="#4285F4"
        d="M21.2 12.2c0-.6-.1-1.1-.2-1.6H12v3.9h5.5c-.3 1.3-1 2.4-2 3.1l3 2.5c1.8-1.6 2.7-4.1 2.7-7.9z"
      />
    </svg>
  );
}

function extractApiError(err: unknown, fallback: string): string {
  if (isAxiosError(err)) {
    const detail = (err.response?.data as { detail?: unknown } | undefined)?.detail;
    if (typeof detail === "string" && detail.trim()) return detail;
  }
  return fallback;
}

export default function AuthModal() {
  const {
    isAuthModalOpen,
    authModalTab,
    needsNickname,
    oauthError,
    closeAuthModal,
    clearOAuthError,
    refreshAuth,
    logout,
  } = useAuth();
  const { t } = useLanguage();

  const [tab, setTab] = useState<AuthModalTab>(authModalTab);
  const [email, setEmail] = useState("");
  const [nickname, setNickname] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [verificationMsg, setVerificationMsg] = useState<string | null>(null);
  const [nickStatus, setNickStatus] = useState<"idle" | "checking" | "available" | "taken" | "invalid">("idle");

  const visible = needsNickname || isAuthModalOpen;

  useEffect(() => {
    setTab(authModalTab);
  }, [authModalTab]);

  useEffect(() => {
    if (!visible) return;
    if (oauthError) {
      setErrorMsg(t.auth.oauthFailedError);
    } else {
      setErrorMsg(null);
    }
    setVerificationMsg(null);
  }, [visible, oauthError, t.auth.oauthFailedError]);

  useEffect(() => {
    if (!visible || needsNickname) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeAuthModal();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [visible, needsNickname, closeAuthModal]);

  useEffect(() => {
    const shouldCheckNick = visible && (needsNickname || tab === "register");
    if (!shouldCheckNick) {
      setNickStatus("idle");
      return;
    }

    const trimmed = nickname.trim();
    if (!trimmed) {
      setNickStatus("idle");
      return;
    }
    if (!NICKNAME_REGEX.test(trimmed)) {
      setNickStatus("invalid");
      return;
    }

    setNickStatus("checking");
    let cancelled = false;
    const timer = window.setTimeout(async () => {
      try {
        const res = await checkNicknameAvailability(trimmed);
        if (!cancelled) {
          setNickStatus(res.available ? "available" : "taken");
        }
      } catch {
        if (!cancelled) setNickStatus("idle");
      }
    }, 320);

    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [nickname, tab, needsNickname, visible]);

  if (!visible) return null;

  const switchTab = (next: AuthModalTab) => {
    setTab(next);
    setErrorMsg(null);
    setVerificationMsg(null);
    clearOAuthError();
  };

  const handleLoginSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSubmitting(true);
    try {
      await loginWithPassword({ email: email.trim(), password });
      await refreshAuth();
      setPassword("");
      closeAuthModal();
    } catch (err) {
      setErrorMsg(extractApiError(err, t.auth.genericError));
    } finally {
      setSubmitting(false);
    }
  };

  const handleRegisterSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    const trimmedNick = nickname.trim();
    if (!NICKNAME_REGEX.test(trimmedNick)) {
      setErrorMsg(t.auth.nicknameInvalid);
      return;
    }
    if (nickStatus === "taken") {
      setErrorMsg(t.auth.nicknameTaken);
      return;
    }
    if (password.length < 10) {
      setErrorMsg(t.auth.passwordTooShort);
      return;
    }
    if (password !== confirmPassword) {
      setErrorMsg(t.auth.passwordMismatch);
      return;
    }

    setSubmitting(true);
    try {
      const res = await registerWithPassword({
        email: email.trim(),
        nickname: trimmedNick,
        password,
      });
      await refreshAuth();
      setPassword("");
      setConfirmPassword("");
      if (res.authenticated) {
        closeAuthModal();
      } else {
        setVerificationMsg(res.message);
      }
    } catch (err) {
      setErrorMsg(extractApiError(err, t.auth.genericError));
    } finally {
      setSubmitting(false);
    }
  };

  const handleNicknameSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    const trimmedNick = nickname.trim();
    if (!NICKNAME_REGEX.test(trimmedNick)) {
      setErrorMsg(t.auth.nicknameInvalid);
      return;
    }
    if (nickStatus === "taken") {
      setErrorMsg(t.auth.nicknameTaken);
      return;
    }

    setSubmitting(true);
    try {
      await submitNickname(trimmedNick);
      await refreshAuth();
      setNickname("");
    } catch (err) {
      setErrorMsg(extractApiError(err, t.auth.genericError));
    } finally {
      setSubmitting(false);
    }
  };

  const renderNicknameFeedback = () => {
    if (nickStatus === "available") {
      return (
        <span className="inline-flex items-center gap-1 font-mono text-[11px] text-accent">
          <CheckCircle2 className="w-3 h-3" /> {t.auth.nicknameAvailable}
        </span>
      );
    }
    if (nickStatus === "taken") {
      return (
        <span className="inline-flex items-center gap-1 font-mono text-[11px] text-primary">
          <XCircle className="w-3 h-3" /> {t.auth.nicknameTaken}
        </span>
      );
    }
    if (nickStatus === "invalid") {
      return <span className="font-mono text-[11px] text-primary">{t.auth.nicknameInvalid}</span>;
    }
    return <span className="font-mono text-[11px] text-muted-fg">{t.auth.nicknameHint}</span>;
  };

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center bg-black/80 backdrop-blur-sm p-2.5 sm:p-4 fade-in"
      onClick={() => {
        if (!needsNickname) closeAuthModal();
      }}
      role="dialog"
      aria-modal="true"
      aria-labelledby="auth-modal-title"
    >
      <div
        className="clip-card relative w-full max-w-md max-h-[92dvh] overflow-y-auto bg-card border border-border-red shadow-[0_24px_64px_rgba(0,0,0,0.9)] p-4 sm:p-6 space-y-4 sm:space-y-5"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3 border-b border-border pb-3">
          <div>
            <h2
              id="auth-modal-title"
              className="font-display text-2xl font-black uppercase tracking-wider text-white flex items-center gap-2"
            >
              <ShieldCheck className="w-5 h-5 text-primary" />
              {needsNickname
                ? t.auth.modalTitleNickname
                : tab === "login"
                  ? t.auth.modalTitleLogin
                  : t.auth.modalTitleRegister}
            </h2>
            <p className="font-mono text-xs text-muted-fg mt-1">
              {needsNickname ? t.auth.nicknameRequiredDesc : t.auth.modalSubtitle}
            </p>
          </div>
          {!needsNickname && (
            <button
              type="button"
              onClick={closeAuthModal}
              aria-label={t.auth.closeModalAria}
              className="p-1.5 text-muted-fg hover:text-white border border-transparent hover:border-border transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        {errorMsg && (
          <div
            role="alert"
            className="border border-primary/60 bg-primary/15 px-3 py-2 font-mono text-xs text-white"
          >
            {errorMsg}
          </div>
        )}

        {needsNickname ? (
          <form onSubmit={handleNicknameSubmit} className="space-y-4">
            <div className="space-y-1.5">
              <label
                htmlFor="auth-setup-nickname"
                className="block font-mono text-xs uppercase tracking-wider text-fg-dim"
              >
                {t.auth.nicknameLabel}
              </label>
              <input
                id="auth-setup-nickname"
                type="text"
                required
                minLength={3}
                maxLength={24}
                autoFocus
                value={nickname}
                onChange={(e) => setNickname(e.target.value)}
                placeholder={t.auth.nicknamePlaceholder}
                className="w-full border border-border bg-background px-3 py-2 font-mono text-base sm:text-sm text-white placeholder:text-muted-fg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
              />
              {renderNicknameFeedback()}
            </div>

            <div className="flex items-center justify-between gap-3 pt-1">
              <Button variant="ghost" size="sm" onClick={() => void logout()}>
                <LogOut className="w-3.5 h-3.5" /> {t.auth.logoutButton}
              </Button>
              <Button
                type="submit"
                variant="primary"
                size="md"
                disabled={submitting || nickStatus === "taken" || nickStatus === "invalid"}
              >
                {submitting ? t.auth.submitting : t.auth.submitNickname}
              </Button>
            </div>
          </form>
        ) : verificationMsg ? (
          <div className="space-y-4">
            <div className="border border-accent/50 bg-accent-dim px-4 py-3 space-y-1">
              <div className="font-display text-sm font-bold uppercase text-accent">
                {t.auth.verificationSentTitle}
              </div>
              <p className="font-mono text-xs text-fg">{verificationMsg}</p>
            </div>
            <div className="flex justify-end">
              <Button variant="primary" size="md" onClick={() => switchTab("login")}>
                {t.auth.tabLogin}
              </Button>
            </div>
          </div>
        ) : (
          <>
            {/* Tabs Login / Cadastro */}
            <div className="grid grid-cols-2 gap-1 bg-background/80 p-1 border border-border">
              <button
                type="button"
                onClick={() => switchTab("login")}
                className={`py-2 font-display text-xs font-bold uppercase tracking-wider transition-colors cursor-pointer ${
                  tab === "login"
                    ? "bg-[var(--color-primary-btn)] text-white"
                    : "text-muted-fg hover:text-white"
                }`}
              >
                {t.auth.tabLogin}
              </button>
              <button
                type="button"
                onClick={() => switchTab("register")}
                className={`py-2 font-display text-xs font-bold uppercase tracking-wider transition-colors cursor-pointer ${
                  tab === "register"
                    ? "bg-[var(--color-primary-btn)] text-white"
                    : "text-muted-fg hover:text-white"
                }`}
              >
                {t.auth.tabRegister}
              </button>
            </div>

            {/* Google OAuth Button */}
            <a
              href={getGoogleOAuthUrl()}
              className="w-full flex items-center justify-center gap-2.5 border border-border bg-card-alt hover:bg-white/10 hover:border-white/30 px-4 py-2.5 font-display text-xs font-bold uppercase tracking-wider text-white no-underline transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
            >
              <GoogleIcon />
              <span>{t.auth.continueWithGoogle}</span>
            </a>

            <div className="flex items-center gap-3">
              <div className="h-px flex-1 bg-border" />
              <span className="font-mono text-[11px] uppercase tracking-wider text-muted-fg">
                {t.auth.orDivider}
              </span>
              <div className="h-px flex-1 bg-border" />
            </div>

            {tab === "login" ? (
              <form onSubmit={handleLoginSubmit} className="space-y-3.5">
                <div className="space-y-1">
                  <label
                    htmlFor="auth-login-email"
                    className="block font-mono text-xs uppercase tracking-wider text-fg-dim"
                  >
                    {t.auth.emailLabel}
                  </label>
                  <input
                    id="auth-login-email"
                    type="email"
                    required
                    autoComplete="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder={t.auth.emailPlaceholder}
                    className="w-full border border-border bg-background px-3 py-2 font-mono text-base sm:text-sm text-white placeholder:text-muted-fg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                  />
                </div>

                <div className="space-y-1">
                  <label
                    htmlFor="auth-login-password"
                    className="block font-mono text-xs uppercase tracking-wider text-fg-dim"
                  >
                    {t.auth.passwordLabel}
                  </label>
                  <div className="relative">
                    <input
                      id="auth-login-password"
                      type={showPassword ? "text" : "password"}
                      required
                      autoComplete="current-password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      className="w-full border border-border bg-background px-3 py-2 pr-10 font-mono text-base sm:text-sm text-white placeholder:text-muted-fg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((prev) => !prev)}
                      aria-label={showPassword ? t.auth.hidePassword : t.auth.showPassword}
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 text-muted-fg hover:text-white cursor-pointer"
                    >
                      {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                <Button type="submit" variant="primary" size="lg" disabled={submitting} className="w-full">
                  {submitting ? t.auth.submitting : t.auth.submitLogin}
                </Button>
              </form>
            ) : (
              <form onSubmit={handleRegisterSubmit} className="space-y-3.5">
                <div className="space-y-1">
                  <label
                    htmlFor="auth-reg-nickname"
                    className="block font-mono text-xs uppercase tracking-wider text-fg-dim"
                  >
                    {t.auth.nicknameLabel}
                  </label>
                  <input
                    id="auth-reg-nickname"
                    type="text"
                    required
                    minLength={3}
                    maxLength={24}
                    autoComplete="username"
                    value={nickname}
                    onChange={(e) => setNickname(e.target.value)}
                    placeholder={t.auth.nicknamePlaceholder}
                    className="w-full border border-border bg-background px-3 py-2 font-mono text-base sm:text-sm text-white placeholder:text-muted-fg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                  />
                  {renderNicknameFeedback()}
                </div>

                <div className="space-y-1">
                  <label
                    htmlFor="auth-reg-email"
                    className="block font-mono text-xs uppercase tracking-wider text-fg-dim"
                  >
                    {t.auth.emailLabel}
                  </label>
                  <input
                    id="auth-reg-email"
                    type="email"
                    required
                    autoComplete="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder={t.auth.emailPlaceholder}
                    className="w-full border border-border bg-background px-3 py-2 font-mono text-base sm:text-sm text-white placeholder:text-muted-fg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                  />
                </div>

                <div className="space-y-1">
                  <label
                    htmlFor="auth-reg-password"
                    className="block font-mono text-xs uppercase tracking-wider text-fg-dim"
                  >
                    {t.auth.passwordLabel}
                  </label>
                  <div className="relative">
                    <input
                      id="auth-reg-password"
                      type={showPassword ? "text" : "password"}
                      required
                      minLength={10}
                      autoComplete="new-password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder={t.auth.passwordPlaceholder}
                      className="w-full border border-border bg-background px-3 py-2 pr-10 font-mono text-base sm:text-sm text-white placeholder:text-muted-fg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((prev) => !prev)}
                      aria-label={showPassword ? t.auth.hidePassword : t.auth.showPassword}
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 text-muted-fg hover:text-white cursor-pointer"
                    >
                      {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                <div className="space-y-1">
                  <label
                    htmlFor="auth-reg-confirm"
                    className="block font-mono text-xs uppercase tracking-wider text-fg-dim"
                  >
                    {t.auth.confirmPasswordLabel}
                  </label>
                  <input
                    id="auth-reg-confirm"
                    type={showPassword ? "text" : "password"}
                    required
                    minLength={10}
                    autoComplete="new-password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder={t.auth.confirmPasswordPlaceholder}
                    className="w-full border border-border bg-background px-3 py-2 font-mono text-base sm:text-sm text-white placeholder:text-muted-fg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                  />
                </div>

                <Button
                  type="submit"
                  variant="primary"
                  size="lg"
                  disabled={submitting || nickStatus === "taken" || nickStatus === "invalid"}
                  className="w-full"
                >
                  {submitting ? t.auth.submitting : t.auth.submitRegister}
                </Button>
              </form>
            )}
          </>
        )}
      </div>
    </div>
  );
}
