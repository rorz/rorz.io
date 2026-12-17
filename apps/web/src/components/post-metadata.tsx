import { format } from "date-fns/fp";

interface PostMetadataProps {
  readonly date: Date;
  readonly tags: readonly string[];
}

const PostMetadata = ({ date, tags }: PostMetadataProps) => (
  <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
    <time dateTime={format("yyyy-MM-dd", date)}>{format("do MMMM y", date)}</time>
    {tags.length > 0 && (
      <ul aria-label="Tags" className="flex flex-wrap gap-1.5">
        {tags.map((tag) => (
          <li
            className="wrap-anywhere bg-fuchsia-100 px-2 py-0.5 text-sm font-medium text-fuchsia-900 dark:bg-fuchsia-400/20 dark:text-fuchsia-200"
            key={tag}
          >
            {tag}
          </li>
        ))}
      </ul>
    )}
  </div>
);

export { PostMetadata };
