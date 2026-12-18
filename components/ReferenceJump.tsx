"use client";

import { useRouter } from "next/navigation";
import { useId, useState, type FormEvent } from "react";
import { parseReference, referenceHref } from "@/lib/reference";
import { SearchIcon } from "./Icons";

type ReferenceJumpProps = {
  className?: string;
  placeholder?: string;
  /** Called after a valid reference has been navigated to (e.g. to close a drawer). */
  onNavigate?: () => void;
};

/**
 * Quick-jump search: type a reference like "John 3:16" or "Psalm 23" and go.
 */
export function ReferenceJump({
  className,
  placeholder = 'Try "John 3:16"',
  onNavigate,
}: ReferenceJumpProps) {
  const router = useRouter();
  const errorId = useId();
  const [value, setValue] = useState("");
  const [error, setError] = useState(false);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const parsed = parseReference(value);

    if (!parsed) {
      setError(true);
      return;
    }

    setError(false);
    onNavigate?.();
    router.push(referenceHref(parsed));
  }

  return (
    <form
      role="search"
      className={`jump${className ? ` ${className}` : ""}`}
      onSubmit={handleSubmit}
    >
      <SearchIcon />
      <input
        type="text"
        name="reference"
        value={value}
        onChange={(event) => {
          setValue(event.target.value);
          if (error) setError(false);
        }}
        onBlur={() => {
          if (error) setError(false);
        }}
        placeholder={placeholder}
        aria-label="Jump to a book, chapter, or verse"
        aria-describedby={error ? errorId : undefined}
        aria-invalid={error || undefined}
        autoComplete="off"
        autoCorrect="off"
        spellCheck={false}
        enterKeyHint="go"
      />
      {error ? (
        <span id={errorId} role="alert" className="jump-error">
          Reference not found. Try &ldquo;John 3:16&rdquo; or &ldquo;Psalm 23&rdquo;.
        </span>
      ) : null}
    </form>
  );
}
