import { registry } from "@/lib/registry";

/** Category links for menus, always generated from the registry. */
export function getCategoryNavItems() {
  return registry.getCategories().map((category) => ({
    slug: category.slug,
    label: category.name,
    icon: category.icon,
  }));
}
