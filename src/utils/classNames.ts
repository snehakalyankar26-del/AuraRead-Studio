/**
 * Joins optional CSS module class names into a single normalized class string.
 */
export function joinClasses(...names: ReadonlyArray<string | undefined | false>): string {
  return names.filter((name): name is string => Boolean(name)).join(' ');
}
