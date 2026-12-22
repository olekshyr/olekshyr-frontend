import Image from "next/image"

import { SplitPane } from "@/components/site/split-pane"

/** The split pane of the home page. */
export function HomePhoto() {
  return (
    <SplitPane fileName="photo.jpg" caption="photo.jpg | image/jpeg" tabbed>
      <Image
        src="/photo.png"
        alt="Oleksandr outdoors, with pine trees behind him"
        width={953}
        height={1271}
        sizes="(min-width: 1024px) 30vw, 100vw"
        className="block h-auto max-h-[80dvh] w-auto lg:max-h-[calc(100dvh-17rem)] max-w-full border border-frame object-contain"
      />
    </SplitPane>
  )
}
