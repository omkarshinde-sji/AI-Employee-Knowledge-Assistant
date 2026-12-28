import Link from "next/link";
import { requireProfile } from "@/lib/auth";

const STEPS = [
  {
    title: "Day 1 setup",
    body: "Collect your laptop, join Slack, and finish the security awareness module.",
    question: "What should I finish in my first week?",
  },
  {
    title: "Local development",
    body: "Engineering hires should clone northstar/platform and run the local stack.",
    question: "How do I set up local development?",
  },
  {
    title: "Production access",
    body: "Production is never granted automatically. Follow the access policy and Jira path.",
    question: "How do I get production access?",
  },
  {
    title: "Know the owners",
    body: "Learn who owns Payments, Billing, and Identity before you escalate.",
    question: "Who owns the billing service?",
  },
];

export const instant = false;

export default async function OnboardingPage() {
  const { profile } = await requireProfile();

  return (
    <div>
      <h1 className="text-3xl font-semibold">Onboarding path</h1>
      <p className="mt-2 max-w-2xl muted">
        {profile.full_name}, use this first-week path instead of pinging senior teammates
        for every process question.
      </p>
      <div className="mt-6 grid gap-4 md:grid-cols-2">
        {STEPS.map((step, index) => (
          <article key={step.title} className="panel p-5">
            <p className="text-xs uppercase tracking-[0.16em] text-[#3ee0c4]">Step {index + 1}</p>
            <h2 className="mt-2 text-lg font-medium">{step.title}</h2>
            <p className="mt-2 text-sm leading-6 muted">{step.body}</p>
            <Link href="/ask" className="mt-4 inline-block text-sm text-[#7aa2ff]">
              Ask Helix: {step.question}
            </Link>
          </article>
        ))}
      </div>
    </div>
  );
}
