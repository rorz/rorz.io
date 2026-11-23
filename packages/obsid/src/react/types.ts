import type { Components, Options } from "react-markdown";
import type { ObsidRenderedSchemaShape, ObsidResolvedNoteForSchema } from "../config/schema.ts";
import type { VaultLink } from "../vault/types.ts";

type ResolveWikiLink = (link: VaultLink) => string;
type ResolveWikiImage = (target: string) => string | null;
type ResolveWikiVideo = (target: string) => string | null;

interface ObsidianMarkdownProps {
  readonly children: string;
  readonly components?: Components;
  readonly links?: readonly VaultLink[];
  readonly remarkRehypeOptions?: Options["remarkRehypeOptions"];
  readonly resolveWikiImage?: ResolveWikiImage;
  readonly resolveWikiLink?: ResolveWikiLink;
  readonly resolveWikiVideo?: ResolveWikiVideo;
}

interface ObsidProps<Schema extends ObsidRenderedSchemaShape> {
  readonly note: ObsidResolvedNoteForSchema<Schema>;
  readonly schema: Schema;
}

export type {
  ObsidianMarkdownProps,
  ObsidProps,
  ResolveWikiImage,
  ResolveWikiLink,
  ResolveWikiVideo,
};
