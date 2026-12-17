// biome-ignore lint/correctness/noUndeclaredDependencies: Vinext provides this Next.js-compatible module.
import Link from "next/link";
import type { FC, ReactNode } from "react";
import { cn } from "@/lib/cn/index.ts";

type ListItemProps = {
  title: string;
  href: string;
  decoration: string | ReactNode | null;
  tags: readonly string[];
};

type ListProps = {
  children: ReactNode;
  className?: string;
};

const dividerColor =
  "border-zinc-100 group-hover:border-zinc-800 dark:border-zinc-700 dark:group-hover:border-zinc-200";

export const ListItem: FC<ListItemProps> = ({ title, href, decoration, tags }) => (
  <li className="w-full">
    <Link
      className={cn(
        "group flex w-full items-end pb-4",
        tags.length > 0 && "max-sm:flex-wrap max-sm:pb-5",
      )}
      href={href}
    >
      <span className="relative min-w-0 flex-1 overflow-hidden pe-1 wrap-anywhere decoration-1 underline-offset-2 group-hover:underline">
        {title}
        {/* The line starts after the last word and clips at the edge of the title area. */}
        <span
          aria-hidden="true"
          className={cn("absolute bottom-0 w-full border-b", dividerColor)}
        />
      </span>
      {tags.length > 0 && (
        <span
          className={cn(
            "flex min-w-0 flex-wrap gap-1 text-xs text-fuchsia-900/80 dark:text-fuchsia-200/80",
            "max-sm:order-last max-sm:mt-1 max-sm:basis-full max-sm:gap-x-2",
            "sm:max-w-1/3 sm:justify-end sm:border-b sm:leading-5",
            dividerColor,
          )}
        >
          {tags.map((tag) => (
            <span
              className="wrap-anywhere sm:bg-fuchsia-50 sm:px-1.5 sm:pt-0.5 dark:sm:bg-fuchsia-300/10"
              key={tag}
            >
              {tag}
            </span>
          ))}
        </span>
      )}
      {decoration ? (
        <span className="flex shrink-0 justify-end whitespace-nowrap border-b border-zinc-200 bg-zinc-200 px-2 pt-0.5 group-hover:border-black group-hover:bg-black group-hover:text-white dark:border-zinc-700 dark:bg-zinc-700 dark:group-hover:border-zinc-100 dark:group-hover:bg-zinc-100 dark:group-hover:text-zinc-900">
          <span className="text-sm">{decoration}</span>
        </span>
      ) : null}
    </Link>
  </li>
);

export const List: FC<ListProps> = ({ children, className }) => (
  <ul className={cn("flex flex-col items-start gap-0 w-full", className)}>{children}</ul>
);
