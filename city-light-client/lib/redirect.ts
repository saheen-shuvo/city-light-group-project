import { permanentRedirect } from "next/navigation";

type SearchParams = Record<string, string | string[] | undefined>;

export function redirectWithSearchParams(
  destination: string,
  searchParams: SearchParams,
): never {
  const query = new URLSearchParams();

  for (const [key, value] of Object.entries(searchParams)) {
    if (Array.isArray(value)) {
      value.forEach((item) => query.append(key, item));
    } else if (value !== undefined) {
      query.set(key, value);
    }
  }

  const suffix = query.size > 0 ? `?${query.toString()}` : "";
  permanentRedirect(`${destination}${suffix}`);
}
