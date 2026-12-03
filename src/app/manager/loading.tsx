import { Shimmer } from "@/components/ui";

export default function ManagerLoading() {
  return (
    <div role="status" aria-busy="true" className="mx-auto w-full max-w-6xl px-4 py-8 sm:px-6">
      <span className="sr-only">Loading manager dashboard</span>
      <Shimmer tone="lav" className="h-6 w-36 rounded-pill" />
      <Shimmer tone="lav" className="mt-3 h-12 w-72 rounded-xl" />
      <div className="mt-6 grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Shimmer tone="sky" className="h-28 rounded-card" />
        <Shimmer tone="lime" className="h-28 rounded-card" />
        <Shimmer tone="peach" className="h-28 rounded-card" />
        <Shimmer tone="lav" className="h-28 rounded-card" />
      </div>
      <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-12">
        <Shimmer tone="peach" className="h-80 rounded-card lg:col-span-5" />
        <Shimmer tone="sky" className="h-80 rounded-card lg:col-span-7" />
      </div>
    </div>
  );
}
