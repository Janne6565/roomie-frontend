import { useQuery } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";
import { listAuthProviders } from "@/api/generated/auth/auth";
import { oauthAuthorizeUrl } from "@/lib/session";
import { ProviderIcon } from "./ProviderIcon";

/**
 * One button per provider the server has credentials for. A provider without credentials is
 * simply not offered rather than failing after the click.
 */
export function ProviderButtons() {
  const { t } = useTranslation();
  const providers = useQuery({
    queryKey: ["auth-providers"],
    queryFn: () => listAuthProviders(),
    staleTime: Number.POSITIVE_INFINITY,
  });
  const list = providers.data ?? [];
  if (list.length === 0) return null;
  return (
    <div className="grid gap-2" style={{ gridTemplateColumns: `repeat(${list.length}, minmax(0, 1fr))` }}>
      {list.map((p) => (
        <a
          key={p.id}
          href={oauthAuthorizeUrl(p.id)}
          aria-label={t("welcome.continueWith", { provider: p.displayName })}
          className="flex h-11 items-center justify-center gap-2 rounded-xl border border-line2 bg-surface text-sm font-semibold text-ink no-underline hover:bg-surface2"
        >
          <ProviderIcon id={p.id} />
          {p.displayName}
        </a>
      ))}
    </div>
  );
}
