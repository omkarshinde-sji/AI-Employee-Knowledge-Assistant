import { CaptureForm } from "@/components/capture-form";

export const instant = false;

export default function CapturePage() {
  return (
    <div>
      <h1 className="text-3xl font-semibold">Capture knowledge</h1>
      <p className="mt-2 max-w-2xl muted">
        Upload handover notes before someone leaves. Helix chunks, embeds, and cites the
        new source on the next question.
      </p>
      <div className="mt-6">
        <CaptureForm />
      </div>
    </div>
  );
}
