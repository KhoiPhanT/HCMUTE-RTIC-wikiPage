// for page navigation & to sort on leftbar

export type EachRoute = {
  title: string;
  href: string;
  noLink?: true; // noLink will create a route segment (section) but cannot be navigated
  items?: EachRoute[];
  tag?: string;
};

export const ROUTES: EachRoute[] = [
  {
    title: "Về CLB RTIC",
    href: "/getting-started",
    noLink: true,
    items: [
      { title: "Giới thiệu về CLB RTIC", href: "/introduction" },
      {
        title: "Cách tham gia CLB",
        href: "/installation",
      },
      { title: "Phương pháp Nghiên cứu", href: "/quick-start-guide" },
      {
        title: "Cấu trúc Tổ chức",
        href: "/project-structure",
      },
      {
        title: "Nhóm Nghiên cứu",
        href: "/components",
        items: [
          { title: "AI Team", href: "/stepper" },
          { title: "Web Development", href: "/tabs" },
          { title: "Mobile Development", href: "/note" },
          { title: "IoT & Hardware", href: "/code-block" },
          { title: "Data Science", href: "/image-link" },
          { title: "Robotics", href: "/file-system", tag: "New" },
          { title: "Cybersecurity", href: "/custom" },
        ],
      },
      { title: "Hoạt động & Sự kiện", href: "/i18n" },
      { title: "Tìm kiếm Nghiên cứu", href: "/algolia-search", tag: "New" },
      { title: "Tài nguyên & Tools", href: "/themes" },
      {
        title: "Liên hệ & Hỗ trợ",
        href: "/customize",
      },
    ],
  },
];

type Page = { title: string; href: string };

function getRecurrsiveAllLinks(node: EachRoute) {
  const ans: Page[] = [];
  if (!node.noLink) {
    ans.push({ title: node.title, href: node.href });
  }
  node.items?.forEach((subNode) => {
    const temp = { ...subNode, href: `${node.href}${subNode.href}` };
    ans.push(...getRecurrsiveAllLinks(temp));
  });
  return ans;
}

export const page_routes = ROUTES.map((it) => getRecurrsiveAllLinks(it)).flat();
