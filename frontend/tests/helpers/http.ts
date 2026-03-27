export function jsonResponse(
  payload: unknown,
  status: number,
  headersInit?: HeadersInit,
) {
  const headers = new Headers(headersInit);

  if (!headers.has("content-type")) {
    headers.set("content-type", "application/json");
  }

  return new Response(JSON.stringify(payload), {
    status,
    headers,
  });
}

export function textResponse(
  body: string,
  status: number,
  headersInit?: HeadersInit,
) {
  return new Response(body, {
    status,
    headers: headersInit,
  });
}

export function jsonRequest(
  url: string,
  body: unknown,
  init: RequestInit = {},
) {
  return new Request(url, {
    ...init,
    method: init.method ?? "POST",
    headers: {
      "content-type": "application/json",
      ...(init.headers ?? {}),
    },
    body: JSON.stringify(body),
  });
}

export function getSetCookies(response: Response) {
  const headers = response.headers as Headers & {
    getSetCookie?: () => string[];
  };

  if (typeof headers.getSetCookie === "function") {
    return headers.getSetCookie();
  }

  const setCookie = headers.get("set-cookie");

  return setCookie ? [setCookie] : [];
}
