import { notFound } from "next/navigation";
import { groups, ModePreviewGroup } from "../previewContent";

export default async function ModeRangePreview({ params, searchParams }: { params: Promise<{ range: string }>; searchParams: Promise<{ level?: string }> }) {
  const { range } = await params;
  const { level } = await searchParams;
  const group = groups.find(item => item.range === decodeURIComponent(range));
  if (!group) notFound();
  return <ModePreviewGroup group={group} activeLevel={level} />;
}
