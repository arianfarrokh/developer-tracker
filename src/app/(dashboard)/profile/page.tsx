"use client";

import { MainLoading } from "@/components/shared/main-loading";
import { useQuery } from "@tanstack/react-query";
import { UserIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { useTranslation } from "@/hooks/use-translation";
import { signOut } from "@/lib/session";

type Profile = { firstName: string; lastName: string; email: string };

async function getProfile(signal: AbortSignal): Promise<Profile> {
  const response = await fetch(new URL("/auth/me", process.env.API_URI), {
    headers: { Authorization: `Bearer ${localStorage.getItem("token") ?? ""}` },
    cache: "no-store",
    signal,
  });
  if (response.status === 401 || response.status === 403) signOut();
  if (!response.ok) throw new Error("Unable to load account profile");
  return response.json();
}

export default function ProfilePage() {
  const { t } = useTranslation();
  const { data: profile, isPending, isError, isFetching, refetch } = useQuery({
    queryKey: ["account-profile"],
    queryFn: ({ signal }) => getProfile(signal),
    retry: false,
  });

  return (
    <section aria-labelledby="profile-title" className="w-full max-w-xl space-y-4">
      <h1 id="profile-title" className="text-xl font-semibold">{t("accountProfile")}</h1>
      <Card>
        <CardContent>
          {isPending && <MainLoading className="min-h-48" />}
          {isError && (
            <div className="flex flex-wrap items-center gap-3">
              <p role="alert">{t("accountProfileError")}</p>
              <Button variant="outline" size="sm" disabled={isFetching} onClick={() => void refetch()}>
                {t("tryAgain")}
              </Button>
            </div>
          )}
          {profile && (
            <>
              <div className="flex items-center gap-3">
                <span className="grid size-11 cursor-pointer shrink-0 place-items-center rounded-full bg-accent text-accent-foreground">
                  <UserIcon className="size-5 " aria-hidden="true" />
                </span>
                <p className="min-w-0 break-words text-base font-semibold" dir="auto">
                  {profile.firstName} {profile.lastName}
                </p>
              </div>
              <dl className="mt-4 border-t pt-4">
                <dt className="text-muted-foreground">{t("authEmail")}</dt>
                <dd className="mt-1 break-all"><bdi>{profile.email}</bdi></dd>
              </dl>
            </>
          )}
        </CardContent>
      </Card>
    </section>
  );
}
