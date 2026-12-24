import { Feed } from "@/components/Feed";

export default async function Home({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  const { q } = await searchParams;
  return <Feed key={q} q={q} />;
}
