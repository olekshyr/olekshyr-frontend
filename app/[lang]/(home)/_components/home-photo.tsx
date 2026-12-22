import Image from "next/image"

import { SplitPane } from "@/components/site/split-pane"

import { PHOTO } from "./home-photo.constants"

/** The split pane of the home page, from lg up; see AuthorCard for the rest. */
export function HomePhoto() {
  return (
    <SplitPane fileName="photo.jpg" caption="photo.jpg | image/jpeg">
      <Image
        {...PHOTO}
        alt={PHOTO.alt}
        sizes="30vw"
        className="block h-auto max-h-[calc(100dvh-17rem)] w-auto max-w-full border border-frame object-contain"
      />
    </SplitPane>
  )
}
