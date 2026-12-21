"use client"

import { missingFileOf } from "@/lib/site-paths"

import { useMissingPath } from "./use-missing-path"

/** The requested path as a file: `~/blgo/helo-world.md`. */
export function MissingPath() {
  return missingFileOf(useMissingPath())
}
