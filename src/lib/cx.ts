type ClassValue = string | false | null | undefined;

/** Tiny `classnames` replacement: joins truthy class names with a space. */
export const cx = (...classes: ClassValue[]): string => classes.filter(Boolean).join(' ');
