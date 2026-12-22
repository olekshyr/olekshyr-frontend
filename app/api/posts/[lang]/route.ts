import { postEntries } from "@/components/site/start/start-entries"
import { getPosts } from "@/lib/api"
import { LOCALES, hasLocale } from "@/lib/i18n"

export function generateStaticParams() {
  return LOCALES.map((lang) => ({ lang }))
}

/** The posts the start view searches, without their texts. */
export async function GET(
  _request: Request,
  { params }: RouteContext<"/api/posts/[lang]">
) {
  const { lang } = await params
  if (!hasLocale(lang)) return new Response(null, { status: 404 })
  return Response.json(postEntries(await getPosts(lang)))
}
