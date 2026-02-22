const BASIC_AUTH_REALM = "DesignerFinder Staging";

function parsePathname(requestUrl) {
  try {
    return new URL(requestUrl || "/", "http://localhost").pathname;
  } catch {
    return "/";
  }
}

export function isHealthcheckPath(requestUrl) {
  return parsePathname(requestUrl) === "/healthz";
}

export function isStagingAuthEnabled(env = process.env) {
  return Boolean(env.STAGING_BASIC_AUTH_USER && env.STAGING_BASIC_AUTH_PASS);
}

function decodeBasicAuthorization(authorizationHeader) {
  if (!authorizationHeader || !authorizationHeader.startsWith("Basic ")) {
    return null;
  }

  const encoded = authorizationHeader.slice(6).trim();
  if (!encoded) {
    return null;
  }

  try {
    const decoded = Buffer.from(encoded, "base64").toString("utf8");
    const separatorIndex = decoded.indexOf(":");

    if (separatorIndex < 0) {
      return null;
    }

    return {
      user: decoded.slice(0, separatorIndex),
      pass: decoded.slice(separatorIndex + 1),
    };
  } catch {
    return null;
  }
}

export function isAuthorizedRequest(authorizationHeader, env = process.env) {
  if (!isStagingAuthEnabled(env)) {
    return true;
  }

  const credentials = decodeBasicAuthorization(authorizationHeader);
  if (!credentials) {
    return false;
  }

  return (
    credentials.user === env.STAGING_BASIC_AUTH_USER &&
    credentials.pass === env.STAGING_BASIC_AUTH_PASS
  );
}

export function sendUnauthorized(res) {
  res.statusCode = 401;
  res.setHeader("WWW-Authenticate", `Basic realm=\"${BASIC_AUTH_REALM}\", charset=\"UTF-8\"`);
  res.setHeader("Content-Type", "text/plain; charset=utf-8");
  res.end("Authentication required");
}
