import type { ReactNode, SVGProps } from "react";

type IconProps = SVGProps<SVGSVGElement>;

function Icon({ children, ...props }: IconProps & { children: ReactNode }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.7}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
      {...props}
    >
      {children}
    </svg>
  );
}

/** Open book mark used in the wordmark and footer. */
export function LogoMark(props: IconProps) {
  return (
    <svg
      viewBox="0 0 32 32"
      fill="none"
      aria-hidden="true"
      focusable="false"
      {...props}
    >
      <path
        d="M16 9.4C13.3 7.3 9.4 6.4 4.6 6.9v16.8c4.8-.5 8.7.4 11.4 2.4 2.7-2 6.6-2.9 11.4-2.4V6.9c-4.8-.5-8.7.4-11.4 2.5Z"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
      <path d="M16 9.4v16.7" stroke="currentColor" strokeWidth="1.6" />
      <path
        d="M8.8 11.8c1.6 0 3 .3 4.2.9M8.8 15.4c1.6 0 3 .3 4.2.9M23.2 11.8c-1.6 0-3 .3-4.2.9M23.2 15.4c-1.6 0-3 .3-4.2.9"
        stroke="currentColor"
        strokeWidth="1.2"
        strokeLinecap="round"
        opacity=".55"
      />
    </svg>
  );
}

export function SearchIcon(props: IconProps) {
  return (
    <Icon {...props}>
      <circle cx="11" cy="11" r="6.5" />
      <path d="m16 16 4.5 4.5" />
    </Icon>
  );
}

export function SunIcon(props: IconProps) {
  return (
    <Icon {...props}>
      <circle cx="12" cy="12" r="4" />
      <path d="M12 2.5v2.2M12 19.3v2.2M4.9 4.9l1.6 1.6M17.5 17.5l1.6 1.6M2.5 12h2.2M19.3 12h2.2M4.9 19.1l1.6-1.6M17.5 6.5l1.6-1.6" />
    </Icon>
  );
}

export function SunsetIcon(props: IconProps) {
  return (
    <Icon {...props}>
      <path d="M3 18h18M6.5 21h11" />
      <path d="M7.5 18a4.5 4.5 0 0 1 9 0" />
      <path d="M12 5v3M5.2 8.2l2 2M18.8 8.2l-2 2M2.5 14H4M20 14h1.5" />
    </Icon>
  );
}

export function MoonIcon(props: IconProps) {
  return (
    <Icon {...props}>
      <path d="M20.2 14.2A8.3 8.3 0 0 1 9.8 3.8a8.5 8.5 0 1 0 10.4 10.4Z" />
    </Icon>
  );
}

export function ArrowRightIcon(props: IconProps) {
  return (
    <Icon {...props}>
      <path d="M4.5 12h15M13.5 6l6 6-6 6" />
    </Icon>
  );
}

export function ArrowLeftIcon(props: IconProps) {
  return (
    <Icon {...props}>
      <path d="M19.5 12h-15M10.5 6l-6 6 6 6" />
    </Icon>
  );
}

export function ChevronDownIcon(props: IconProps) {
  return (
    <Icon {...props}>
      <path d="m6 9.5 6 6 6-6" />
    </Icon>
  );
}

export function BooksIcon(props: IconProps) {
  return (
    <Icon {...props}>
      <path d="M4.5 5.5h5v14h-5zM10.5 4h5v15.5h-5z" />
      <path d="m16.6 5.4 2.9 13.9M4.5 19.5h5" />
    </Icon>
  );
}

export function CloseIcon(props: IconProps) {
  return (
    <Icon {...props}>
      <path d="M6 6l12 12M18 6 6 18" />
    </Icon>
  );
}

export function BookOpenIcon(props: IconProps) {
  return (
    <Icon {...props}>
      <path d="M12 7.2C9.8 5.5 6.6 4.8 3.5 5.2v13.2c3.1-.4 6.3.3 8.5 2 2.2-1.7 5.4-2.4 8.5-2V5.2c-3.1-.4-6.3.3-8.5 2Z" />
      <path d="M12 7.2v13.2" />
    </Icon>
  );
}

export function OrnamentIcon(props: IconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.4}
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
      {...props}
    >
      <path d="M12 2.5c.7 4.9 2.6 7.6 9.5 9.5-6.9 1.9-8.8 4.6-9.5 9.5-.7-4.9-2.6-7.6-9.5-9.5 6.9-1.9 8.8-4.6 9.5-9.5Z" />
    </svg>
  );
}
