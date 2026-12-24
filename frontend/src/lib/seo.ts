/** Head tags for a page: title, description and their social-card twins. */
export function pageHead(title: string, description: string) {
  const full = `${title} | CampusHub`;
  return {
    meta: [
      { title: full },
      { name: "description", content: description },
      { property: "og:title", content: full },
      { property: "og:description", content: description },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  };
}
