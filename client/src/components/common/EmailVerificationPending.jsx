import { useCallback, useEffect, useRef, useState } from 'react';
import { ArrowLeft, MailCheck, RefreshCw } from 'lucide-react';
import { Button, InlineStatus } from '@/components/ui';
import { useAuth } from '@/context/AuthContext';
import { useToast } from '@/context/ToastContext';

export default function EmailVerificationPending({ profile, onVerified }) {
  const { resendVerificationEmail, checkEmailVerified, cancelPendingAuth } = useAuth();
  const toast = useToast();

  const [checking, setChecking] = useState(false);
  const [resending, setResending] = useState(false);
  const [cooldown, setCooldown] = useState(0);
  const [notice, setNotice] = useState('');
  const checkingRef = useRef(false);
  const completedRef = useRef(false);

  const runVerificationCheck = useCallback(
    async ({ manual = false } = {}) => {
      if (checkingRef.current || completedRef.current) return;
      checkingRef.current = true;
      if (manual) {
        setNotice('');
        setChecking(true);
      }

      try {
        const result = await checkEmailVerified();
        if (result?.verified) {
          completedRef.current = true;
          toast.success('Email verified! Your account is now active.');
          onVerified?.(result.user);
          return;
        }
        if (manual) {
          setNotice(
            'Your email is not verified yet. Please click the verification link in your inbox (also check Spam), then wait a moment.'
          );
        }
      } catch (error) {
        if (manual) {
          setNotice(error?.message || 'Could not check verification status right now. Please try again.');
        }
      } finally {
        checkingRef.current = false;
        if (manual) setChecking(false);
      }
    },
    [checkEmailVerified, onVerified, toast]
  );

  // Automatically detect verification when user returns to this tab or clicks the link
  useEffect(() => {
    const interval = setInterval(() => {
      runVerificationCheck({ manual: false });
    }, 3000);

    function handleFocusOrVisibility() {
      if (document.visibilityState === 'visible') {
        runVerificationCheck({ manual: false });
      }
    }

    window.addEventListener('focus', handleFocusOrVisibility);
    document.addEventListener('visibilitychange', handleFocusOrVisibility);

    return () => {
      clearInterval(interval);
      window.removeEventListener('focus', handleFocusOrVisibility);
      document.removeEventListener('visibilitychange', handleFocusOrVisibility);
    };
  }, [runVerificationCheck]);

  useEffect(() => {
    if (cooldown <= 0) return undefined;
    const id = setTimeout(() => setCooldown((c) => c - 1), 1000);
    return () => clearTimeout(id);
  }, [cooldown]);

  async function handleResend() {
    setNotice('');
    setResending(true);
    try {
      await resendVerificationEmail();
      setCooldown(60);
      toast.success(`Verification link re-sent to ${profile?.email ?? 'your email'}.`);
    } catch (error) {
      const code = error?.code || '';
      setNotice(
        code === 'auth/too-many-requests'
          ? 'Too many verification emails requested. Please wait a minute before trying again.'
          : error?.message || 'Could not resend verification email.'
      );
    } finally {
      setResending(false);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-primary-100 text-primary-700">
        <MailCheck className="h-7 w-7" aria-hidden="true" />
      </div>

      <div>
        <h1 className="text-3xl font-bold tracking-tight text-slate-900">Verify your email</h1>
        <p className="mt-2 text-slate-600">
          We sent a verification link to{' '}
          <span className="font-semibold text-slate-900">{profile?.email || 'your email'}</span>.
          Open the email and click the link to activate your ILovePets account.
        </p>
      </div>

      <InlineStatus
        title={checking ? 'Checking verification status…' : 'Waiting for verification…'}
        subtitle="Once you click the link in your email, we will detect it automatically and sign you in."
      />

      <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 text-sm text-slate-600">
        <p className="font-medium text-slate-900">Didn&apos;t see it right away?</p>
        <p className="mt-1">
          Check your Spam or Promotions folder. If you open the link on another device, click{' '}
          <span className="font-medium text-slate-800">Check status now</span> below after verifying.
        </p>
      </div>

      {notice && (
        <p role="alert" className="rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900">
          {notice}
        </p>
      )}

      <div className="space-y-3">
        <Button
          type="button"
          size="lg"
          className="w-full"
          loading={checking}
          loadingText="Checking…"
          disabled={resending}
          onClick={() => runVerificationCheck({ manual: true })}
        >
          Check status now
        </Button>

        <Button
          type="button"
          variant="outline"
          size="lg"
          className="w-full"
          loading={resending}
          loadingText="Sending verification link…"
          disabled={checking || cooldown > 0}
          onClick={handleResend}
        >
          {!resending && <RefreshCw className="h-4 w-4" aria-hidden="true" />}
          <span>{cooldown > 0 ? `Resend link in ${cooldown}s` : 'Resend verification link'}</span>
        </Button>
      </div>

      <button
        type="button"
        onClick={cancelPendingAuth}
        disabled={checking || resending}
        className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-primary-700"
      >
        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        Use another account
      </button>
    </div>
  );
}
