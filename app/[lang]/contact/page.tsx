import type { Metadata } from "next"
import { notFound } from "next/navigation"

import { EditorPane } from "@/components/site/editor-pane"
import { AUTHOR, JsonLd, absoluteUrl } from "@/components/site/json-ld"
import { LangSwitch } from "@/components/site/lang-switch"
import { ProseP, ProseTitle } from "@/components/site/prose"
import { Shell } from "@/components/site/shell"
import { explorerFiles } from "@/components/site/site-files"
import { getDictionary } from "@/lib/dictionary"
import {
  HTML_LANG,
  LOCALE_LABEL,
  hasLocale,
  localeAlternates,
} from "@/lib/i18n"
import { PROFILE, displayUrl } from "@/lib/profile"

import { ContactDetail } from "./_components/contact-detail"

type Props = PageProps<"/[lang]/contact">

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang } = await params
  if (!hasLocale(lang)) return {}
  const t = getDictionary(lang)
  return {
    title: `${t.contact} | olekshyr.dev`,
    description: t.contactIntro,
    alternates: localeAlternates(lang, "/contact"),
  }
}

export default async function Contact({ params }: Props) {
  const { lang } = await params
  if (!hasLocale(lang)) notFound()
  const t = getDictionary(lang)
  const { email, github, linkedin } = PROFILE

  return (
    <Shell
      lang={lang}
      path="~/contact.md"
      files={explorerFiles(lang, "contact")}
      status={{ branch: "main", type: "markdown", locale: LOCALE_LABEL[lang] }}
      langSwitch={<LangSwitch lang={lang} path="/contact" />}
    >
      <EditorPane lang={lang} path="/contact">
        <div className="flex max-w-170 flex-col gap-5">
          <ProseTitle>{t.contact}</ProseTitle>
          <ProseP>{t.contactIntro}</ProseP>
          <div className="text-[16px] leading-[2.2] break-words">
            <ContactDetail
              name="email"
              href={email && `mailto:${email}`}
              text={email}
              placeholder="[your email]"
            />
            <ContactDetail
              name="github"
              href={github}
              text={github && displayUrl(github)}
              placeholder="github.com/[profile]"
            />
            <ContactDetail
              name="linkedin"
              href={linkedin}
              text={linkedin && displayUrl(linkedin)}
              placeholder="[profile]"
            />
          </div>
        </div>
        <JsonLd
          data={{
            "@context": "https://schema.org",
            "@type": "ContactPage",
            "@id": absoluteUrl(lang, "/contact"),
            url: absoluteUrl(lang, "/contact"),
            name: `${t.contact} | olekshyr.dev`,
            inLanguage: HTML_LANG[lang],
            mainEntity: AUTHOR,
          }}
        />
      </EditorPane>
    </Shell>
  )
}
