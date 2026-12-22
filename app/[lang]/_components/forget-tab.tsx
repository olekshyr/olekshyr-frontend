"use client"

import { useLayoutEffect } from "react"

import { getTabs, setTabs } from "@/components/site/open-tabs-store"
import { dropTab, openFileOf } from "@/lib/editor-tabs"

import { useMissingPath } from "./use-missing-path"

/** Drops the tab of the missing page, if it had one from before. */
export function ForgetTab() {
  const path = useMissingPath()
  useLayoutEffect(() => {
    setTabs(dropTab(getTabs(), openFileOf(path)))
  }, [path])
  return null
}
