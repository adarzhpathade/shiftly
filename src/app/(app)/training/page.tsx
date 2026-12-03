import TrainingLoading from "./loading";
import Link from "next/link";
import { Suspense } from "react";
import { Card, Chip, GameObject } from "@/components/ui";
import { trainingRepo } from "@/data";
import { CategoryList } from "@/features/training";
import { requireViewer } from "@/server/auth/session";

async function TrainingContent() {
  const viewer = await requireViewer();
  const categories = await trainingRepo.listCategories(viewer.id);
  return (
    <CategoryList
      categories={categories}
      afterCategories={
        <section aria-label="Skill arcade" className="mt-5">
          <Link
            href="/games"
            className="block transition-transform duration-300 ease-spring active:scale-[0.98]"
          >
            <Card tone="lav" padding="md" className="flex items-center gap-3 rounded-card">
              <GameObject name="rocket" size={62} float className="flex-none" />
              <div className="min-w-0 flex-1">
                <Chip tone="paper">5 mini-games</Chip>
                <h2 className="mt-1.5 text-xl leading-none font-extrabold tracking-[-0.02em]">
                  Skill Arcade
                </h2>
                <p className="mt-1 text-xs font-medium text-ink/80">
                  Ticket Blitz, Fix the Reply, Calm the Meter, Tone Match &amp; Streak Chest
                </p>
              </div>
              <span className="inline-flex min-h-10 flex-none items-center rounded-pill bg-ink px-4 text-xs font-extrabold text-cream">
                Play
              </span>
            </Card>
          </Link>
        </section>
      }
    />
  );
}

export default function TrainingPage() {
  return (
    <Suspense fallback={<TrainingLoading />}>
      <TrainingContent />
    </Suspense>
  );
}
