import type { Component } from 'vue'

import type {
  EpCommandContext as CommandContext,
  EpCommandFilter as CommandFilter,
  EpCommandGroupBase,
  EpCommandItemBase,
  EpCommandResultItem as CommandResultItem,
} from '../utils/command-core'

export type {
  EpCommandItemKind,
  EpCommandRange,
  EpCommandRecentsOptions,
  EpCommandScope,
  EpCommandSearchOptions,
  EpCommandSegment,
  EpCommandViewAction,
} from '../utils/command-core'

/** A row in EpCommand. Selecting it opens `children`, a `view`, runs `onSelect`, navigates to `to`, or opens `href`, in that order. */
export type EpCommandItem = EpCommandItemBase<Component>

/** A titled set of rows, optionally tied to a scope or hidden until searched */
export type EpCommandGroup = EpCommandGroupBase<Component>

/** Handed to `onSelect`, the `select` event and custom views */
export type EpCommandContext = CommandContext<Component>

/** Replaces the built-in fuzzy matcher */
export type EpCommandFilter = CommandFilter<Component>

/** A visible row with its highlight ranges and list position */
export type EpCommandResultItem = CommandResultItem<Component>

/** Fetches extra groups for a query; aborted when the query changes */
export type EpCommandSearch = (
  query: string,
  options: { scope: string | null, signal: AbortSignal },
) => Promise<EpCommandGroup[]>
