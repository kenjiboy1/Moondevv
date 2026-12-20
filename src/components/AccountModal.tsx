import { useEffect, useRef, useState } from 'react';
import { Copy, Check, Crown, ExternalLink, LogOut, Wrench, X } from 'lucide-react';
import { DiscordUserProfile } from '../types/moondev';

const DISCORD_BOT_INVITE_URL =
  'https://discord.com/oauth2/authorize?client_id=1546620903151116348&permissions=8&integration_type=0&scope=bot';

interface AccountModalProps {
  open: boolean;
  user: DiscordUserProfile | null;
  configured: boolean;
  redirectUri: string;
  onClose: () => void;
  onAuthChanged: () => Promise<void>;
  onOpenOwnerPanel: () => void;
}

export function AccountModal({
  open,
  user,
  configured,
  redirectUri,
  onClose,
  onAuthChanged,
  onOpenOwnerPanel,
}: AccountModalProps) {
  const [connecting, setConnecting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [copiedUri, setCopiedUri] = useState(false);
  const popupRef = useRef<Window | null>(null);
  const pollTimerRef = useRef<number | null>(null);

  const stopPolling = () => {
    if (pollTimerRef.current !== null) {
      window.clearInterval(pollTimerRef.current);
      pollTimerRef.current = null;
    }
  };

  useEffect(() => {
    const handleMessage = (event: MessageEvent) => {
      if (event.origin !== window.location.origin) return;
      if (!popupRef.current || event.source !== popupRef.current) return;
      if (event.data?.type === 'OAUTH_AUTH_SUCCESS') {
        stopPolling();
        popupRef.current = null;
        setConnecting(false);
        setError(null);
        void onAuthChanged();
      } else if (event.data?.type === 'OAUTH_AUTH_ERROR') {
        stopPolling();
        popupRef.current = null;
        setConnecting(false);
        setError(typeof event.data.error === 'string' ? event.data.error : 'Inloggen mislukt');
      }
    };
    window.addEventListener('message', handleMessage);
    return () => {
      window.removeEventListener('message', handleMessage);
      stopPolling();
    };
  }, [onAuthChanged]);

  if (!open) return null;

  const displayRedirect = redirectUri || `${window.location.origin}/auth/callback`;

  const handleLogin = async () => {
    setError(null);
    setConnecting(true);
    try {
      const resp = await fetch('/api/auth/url', { credentials: 'include' });
      const contentType = resp.headers.get('content-type') || '';
      if (!contentType.includes('application/json')) {
        throw new Error(
          'Discord login backend is niet actief op deze deployment. Koppel je GitHub-repo in Cloudflare Workers en stel DISCORD_CLIENT_SECRET in als Secret.'
        );
      }
      const data = (await resp.json()) as { url?: string; error?: string };
      if (!resp.ok || !data.url) {
        throw new Error(data.error || 'Kon Discord login-URL niet ophalen.');
      }

      const popup = window.open(data.url, 'discord_oauth_popup', 'width=520,height=720');
      if (!popup) {
        setConnecting(false);
        setError('Sta pop-ups toe in je browser om in te loggen met Discord.');
        return;
      }

      popupRef.current = popup;
      stopPolling();
      pollTimerRef.current = window.setInterval(() => {
        if (!popup.closed) return;
        stopPolling();
        popupRef.current = null;
        setConnecting(false);
        void onAuthChanged();
      }, 500);
    } catch (err) {
      setConnecting(false);
      setError(err instanceof Error ? err.message : 'Fout tijdens verbinden met Discord.');
    }
  };

  const handleLogout = async () => {
    setError(null);
    try {
      const resp = await fetch('/api/auth/logout', {
        method: 'POST',
        credentials: 'include',
      });
      if (!resp.ok) throw new Error('Uitloggen mislukt.');
      await onAuthChanged();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Uitloggen mislukt.');
    }
  };

  const handleCopyUri = async () => {
    try {
      await navigator.clipboard.writeText(displayRedirect);
      setCopiedUri(true);
      window.setTimeout(() => setCopiedUri(false), 1800);
    } catch {
      setCopiedUri(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="Discord account"
    >
      <div
        className="relative w-full max-w-md rounded-2xl border border-[#2a2a36] bg-[#111114] p-6 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-[#232329] pb-4">
          <h2 className="text-base font-semibold text-[#F4F4F5]">
            {user ? 'Jouw Discord profiel' : 'Inloggen met Discord'}
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[#232329] text-[#A1A1AA] transition-colors hover:bg-[#1a1a22] hover:text-[#F4F4F5]"
            aria-label="Sluit venster"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {user ? (
          <div className="mt-5">
            <div className="flex items-center gap-4">
              <img
                src={user.avatarUrl}
                alt={user.globalName}
                referrerPolicy="no-referrer"
                className="h-14 w-14 rounded-full border border-[#32323e] object-cover bg-[#18181f]"
              />
              <div className="min-w-0 flex-1">
                <p className="truncate text-base font-semibold text-[#F4F4F5]">
                  {user.globalName}
                </p>
                <p className="truncate font-mono text-xs text-[#A1A1AA]">
                  @{user.username}
                </p>
                <p className="mt-1 font-mono text-[11px] text-[#71717A] tabular-nums">
                  ID {user.id} · {user.isOwner ? 'Owner' : 'Lid'}
                </p>
              </div>
            </div>

            {user.isOwner && (
              <div className="mt-5 rounded-xl border border-[#8B5CF6]/35 bg-[#8B5CF6]/10 p-4">
                <div className="flex items-center gap-2.5 text-xs font-semibold text-[#FDE68A]">
                  <span className="inline-flex h-6 w-6 items-center justify-center rounded-md border border-[#F59E0B]/40 bg-[#F59E0B]/15 text-[#FBBF24]">
                    <Crown className="h-3.5 w-3.5" strokeWidth={2.2} />
                  </span>
                  <span>Owner toegang actief</span>
                </div>
                <p className="mt-1 text-xs leading-relaxed text-[#D4D4D8]">
                  Je kunt nieuwe Scripts en Remakes toevoegen met eigen foto, beschrijving en prijzen.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onOpenOwnerPanel();
                  }}
                  className="mt-3 inline-flex h-9 w-full items-center justify-center gap-2 rounded-lg bg-[#8B5CF6] px-4 text-xs font-semibold text-white transition-colors hover:bg-[#7C3AED]"
                >
                  <Wrench className="h-3.5 w-3.5" />
                  <span>Producten beheren</span>
                </button>
              </div>
            )}

            <div className="mt-5 flex items-center justify-between border-t border-[#232329] pt-4">
              {user.isOwner ? (
                <a
                  href={DISCORD_BOT_INVITE_URL}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 text-xs text-[#A1A1AA] transition-colors hover:text-[#F4F4F5]"
                >
                  <span>Discord bot koppelen</span>
                  <ExternalLink className="h-3.5 w-3.5" />
                </a>
              ) : (
                <span className="text-xs text-[#71717A]">Verbonden via Discord</span>
              )}
              <button
                type="button"
                onClick={handleLogout}
                className="inline-flex items-center gap-1.5 rounded-lg border border-[#2c2c38] bg-[#16161d] px-3 py-1.5 text-xs font-medium text-[#E4E4E7] transition-colors hover:bg-[#20202a]"
              >
                <LogOut className="h-3.5 w-3.5" />
                <span>Uitloggen</span>
              </button>
            </div>
          </div>
        ) : (
          <div className="mt-5">
            <p className="text-sm leading-relaxed text-[#B4B4BE]">
              Log in met je Discord account om je profiel te bekijken. Website owners
              krijgen automatisch toegang om producten toe te voegen aan Scripts en Remakes.
            </p>

            <button
              type="button"
              onClick={handleLogin}
              disabled={connecting}
              className="mt-5 inline-flex h-11 w-full items-center justify-center gap-2.5 rounded-lg bg-[#5865F2] px-4 text-sm font-semibold text-white transition-colors hover:bg-[#4752C4] disabled:opacity-60"
            >
              <svg className="h-4 w-4" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                <path d="M20.317 4.37a19.791 19.791 0 0 0-4.885-1.515.074.074 0 0 0-.079.037c-.21.375-.444.864-.608 1.25a18.27 18.27 0 0 0-5.487 0 12.64 12.64 0 0 0-.617-1.25.077.077 0 0 0-.079-.037A19.736 19.736 0 0 0 3.677 4.37a.07.07 0 0 0-.032.027C.533 9.046-.32 13.58.099 18.057a.082.082 0 0 0 .031.057 19.9 19.9 0 0 0 5.993 3.03.078.078 0 0 0 .084-.028c.462-.63.874-1.295 1.226-1.994.021-.041.001-.09-.041-.106a13.107 13.107 0 0 1-1.872-.892.077.077 0 0 1-.008-.128 10.2 10.2 0 0 0 .372-.292.074.074 0 0 1 .077-.01c3.928 1.793 8.18 1.793 12.062 0a.074.074 0 0 1 .078.01c.12.098.246.198.373.292a.077.077 0 0 1-.006.127 12.299 12.299 0 0 1-1.873.892.077.077 0 0 0-.041.107c.36.698.772 1.362 1.225 1.993a.076.076 0 0 0 .084.028 19.839 19.839 0 0 0 6.002-3.03.077.077 0 0 0 .032-.054c.5-5.177-.838-9.674-3.549-13.66a.061.061 0 0 0-.031-.028z" />
              </svg>
              <span>{connecting ? 'Verbinden met Discord...' : 'Inloggen met Discord'}</span>
            </button>

            {!configured && (
              <div className="mt-4 rounded-lg border border-[#2c2c38] bg-[#0D0D10] p-3.5 text-xs text-[#A1A1AA]">
                <p className="font-medium text-[#E4E4E7]">Discord OAuth instellen</p>
                <p className="mt-1 leading-relaxed">
                  Stel <span className="font-mono text-[#D4D4D8]">DISCORD_CLIENT_SECRET</span> in
                  als Secret bij <span className="text-[#D4D4D8]">Cloudflare Pages &gt; Settings &gt; Variables and Secrets</span> (of je host) en registreer deze callback URL in het Discord Developer Portal:
                </p>
                <div className="mt-2 flex items-center justify-between gap-2 rounded-md border border-[#232329] bg-[#141418] px-2.5 py-1.5 font-mono text-[11px] text-[#E4E4E7]">
                  <span className="truncate">{displayRedirect}</span>
                  <button
                    type="button"
                    onClick={handleCopyUri}
                    className="shrink-0 text-[#A1A1AA] hover:text-[#F4F4F5]"
                    aria-label="Kopieer callback URL"
                  >
                    {copiedUri ? <Check className="h-3.5 w-3.5 text-[#22C55E]" /> : <Copy className="h-3.5 w-3.5" />}
                  </button>
                </div>
              </div>
            )}

            {error && (
              <p className="mt-3 text-xs font-medium text-[#F87171]" role="alert">
                {error}
              </p>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
