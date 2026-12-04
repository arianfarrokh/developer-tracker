import { ApolloLink } from "@apollo/client";
import { ServerError } from "@apollo/client/errors";
import { tap } from "rxjs/operators";

/** GraphQL extensions.code when token is missing or invalid */
const AUTH_NOT_AUTHENTICATED = "AUTH_NOT_AUTHENTICATED";
const AUTH_NOT_AUTHORIZED = "AUTH_NOT_AUTHORIZED";

function isAuthFailure(status: number | undefined) {
  return status === 401 || status === 403;
}

const isAuthExemptPath = (pathname: string) => {
  if (pathname === "/login" || pathname.startsWith("/login/")) return true;
  if (pathname === "/admin-login" || pathname.startsWith("/admin-login/"))
    return true;
  return false;
};

const getLoginPathForCurrentApp = (pathname: string) => {
  if (pathname.startsWith("/admin")) return "/admin-login";
  return "/login";
};

function redirectToLogin() {
  if (typeof window === "undefined") return;
  const { pathname } = window.location;
  if (isAuthExemptPath(pathname)) return;

  localStorage.removeItem("token");
  window.location.replace(getLoginPathForCurrentApp(pathname));
}

export const createAuthExpiryRedirectLink = () =>
  new ApolloLink((operation, forward) =>
    forward(operation).pipe(
      tap({
        next(result) {
          const hitsAuth = result.errors?.some(
            (error) => error.extensions?.code === AUTH_NOT_AUTHENTICATED
              || error.extensions?.code === AUTH_NOT_AUTHORIZED,
          );
          if (hitsAuth || isAuthFailure(operation.getContext().response?.status)) {
            redirectToLogin();
          }
        },
        error(error) {
          const status = ServerError.is(error)
            ? error.statusCode
            : operation.getContext().response?.status;
          if (isAuthFailure(status)) redirectToLogin();
        },
      }),
    ),
  );
