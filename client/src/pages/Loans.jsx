import {
  ArrowRight,
  ArrowUpRight,
  Building2,
  Car,
  Check,
  ChevronDown,
  Headphones,
  Heart,
  Home,
  Users,
  Wallet,
} from "lucide-react";
import { useState } from "react";
import { Link } from "react-router-dom";

const APPLICATION_PATH = "/loan-application";
const SUPPORT_PATH = "/support";

const documents = [
  { title: "Valid identification", detail: "A current ID document" },
  { title: "Proof of income", detail: "Shows what you earn" },
  { title: "ATM Verification", detail: "Confirm your credit score" },
];

const loanTypes = [
  {
    title: "Personal Home Loans",
    description: "Buy, renovate or improve a property.",
    icon: Home,
  },
  {
    title: "Automobile Loans",
    description: "Finance the purchase of your next vehicle.",
    icon: Car,
  },
  {
    title: "Business Loans",
    description: "Support your business development and expansion.",
    icon: Building2,
  },
  {
    title: "Joint Mortgage",
    description:
      "Finance a property with a co-borrower and share responsibility.",
    icon: Users,
  },
  {
    title: "Secured Overdraft",
    description: "Short-term financing backed by eligible assets.",
    icon: Wallet,
  },
  {
    title: "Health Finance",
    description: "Support for eligible healthcare expenses.",
    icon: Heart,
  },
];

const faqs = [
  {
    question: "What documents do I need to apply?",
    answer:
      "You may need a valid identification document, proof of income and address verification. Additional documents may be required depending on the loan.",
  },
  {
    question: "How long does the application process take?",
    answer:
      "It depends on the loan type, how complete your application is and verification requirements. You can follow your application status in your account.",
  },
  {
    question: "Can I apply for more than one loan?",
    answer:
      "This depends on your existing obligations, your application details and the institution's lending criteria.",
  },
  {
    question: "How will I know if my loan is approved?",
    answer:
      "You will receive an update through your registered account once your application has been reviewed and a decision made.",
  },
];

const focusRing =
  "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-500";

const container = "mx-auto max-w-6xl px-5 sm:px-8";

export default function Loans() {
  return (
    <main className="min-h-screen pb-24 text-stone-600 selection:bg-[#1e3a8a] selection:text-stone-900">
      <Hero />
      <LoanOptions />
      <Faq />
      <ClosingCta />
    </main>
  );
}

function Hero() {
  return (
    <section
      aria-labelledby="loans-title"
      className={`${container} pt-16 sm:pt-24`}
    >
      <div className="grid items-end gap-10 lg:grid-cols-[1.4fr_1fr]">
        <div>

          <h1
            id="loans-title"
            className="mt-4 max-w-2xl text-4xl font-semibold tracking-tight text-stone-900 sm:text-5xl lg:text-6xl"
          >
            Find the right loan
            <span className="block text-stone-400">for your plans.</span>
          </h1>
          <p className="mt-6 max-w-xl text-base leading-7 text-stone-600">
            Pick a loan, submit your application, and follow the outcome from
            your account all in one place.
          </p>
        </div>

        <div className="rounded-2xl bg-white p-6 ">
          <p className="text-xs font-semibold uppercase tracking-[0.15em] text-stone-400">
            What you'll need
          </p>
          <ul className="mt-4 space-y-4">
            {documents.map(({ title, detail }, i) => (
              <li key={title} className="flex gap-3">
                <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-emerald-50 text-emerald-600">
                  <Check size={12} strokeWidth={3} aria-hidden="true" />
                </span>
                <div>
                  <p className="text-sm font-medium text-stone-900">{title}</p>
                  <p className="text-sm text-stone-500">{detail}</p>
                </div>
              </li>
            ))}
          </ul>
          <p className="mt-5 border-t border-stone-100 pt-4 text-xs text-stone-500">
            Some loans may require additional documents.
          </p>
        </div>
      </div>
    </section>
  );
}

function LoanOptions() {
  return (
    <section
      id="loan-types"
      aria-labelledby="loan-types-title"
      className={`${container} scroll-mt-6 pt-20 sm:pt-28`}
    >
      <div className="flex items-end justify-between gap-6">
        <div>
          <h2
            id="loan-types-title"
            className="mt-2 text-2xl font-semibold tracking-tight text-stone-900 sm:text-3xl"
          >
            Choose a loan
          </h2>
        </div>
        <p className="hidden max-w-xs text-sm text-stone-500 sm:block">
          Six ways to finance what matters next.
        </p>
      </div>

      <ul className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {loanTypes.map(({ title, description, icon: Icon }) => (
          <li key={title}>
            <Link
              to={APPLICATION_PATH}
              state={{ loanType: title }}
              className={`group relative flex h-full flex-col justify-between rounded-2xl border border-stone-200 bg-white p-6 transition-all duration-200 hover:-translate-y-0.5 hover:border-stone-300 hover:shadow-md ${focusRing}`}
            >
              <div>
                <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-[#1e3a8a] text-white transition-colors group-hover:bg-[#1e3a8a] group-hover:text-stone-900">
                  <Icon size={18} aria-hidden="true" />
                </span>
                <h3 className="mt-4 text-base font-semibold text-stone-900">
                  {title}
                </h3>
                <p className="mt-1.5 text-sm leading-6 text-stone-500">
                  {description}
                </p>
              </div>
              <span className="mt-6 inline-flex items-center gap-1 text-sm font-medium text-stone-400 transition-colors group-hover:text-amber-700">
                Apply
                <ArrowUpRight
                  size={14}
                  aria-hidden="true"
                  className="transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                />
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}

function Faq() {
  const [openIndex, setOpenIndex] = useState(0);

  return (
    <section
      id="faqs"
      aria-labelledby="faq-title"
      className={`${container} pt-20 sm:pt-28`}
    >
      <div className="grid gap-10 lg:grid-cols-[1fr_1.6fr]">
        <div>
          <h2
            id="faq-title"
            className="mt-2 text-2xl font-semibold tracking-tight text-stone-900 sm:text-3xl"
          >
            Common questions
          </h2>
          <div className="mt-8 rounded-2xl border border-stone-200 bg-white p-5">
            <div className="flex items-start gap-3">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#1e3a8a] text-white">
                <Headphones size={16} aria-hidden="true" />
              </span>
              <div className="text-sm leading-6">
                <p className="font-medium text-stone-900">Still need help?</p>
                <p className="text-stone-500">
                  Our customer support team can assist you.
                </p>
                <Link
                  to={SUPPORT_PATH}
                  className={`mt-2 inline-flex items-center gap-1 font-medium text-[#1e3a8a] hover:underline ${focusRing}`}
                >
                  Contact support
                  <ArrowRight size={12} aria-hidden="true" />
                </Link>
              </div>
            </div>
          </div>
        </div>

        <div className="divide-y divide-stone-200 rounded-2xl border border-stone-200 bg-white">
          {faqs.map(({ question, answer }, index) => {
            const isOpen = openIndex === index;
            return (
              <div key={question} className="px-5 sm:px-6">
                <h3>
                  <button
                    type="button"
                    id={`faq-button-${index}`}
                    aria-expanded={isOpen}
                    aria-controls={`faq-panel-${index}`}
                    onClick={() => setOpenIndex(isOpen ? null : index)}
                    className={`flex w-full items-center justify-between gap-4 py-5 text-left text-base font-medium text-stone-900 transition-colors hover:text-amber-700 ${focusRing}`}
                  >
                    {question}
                    <ChevronDown
                      size={18}
                      aria-hidden="true"
                      className={`shrink-0 text-stone-400 transition-transform motion-reduce:transition-none ${
                        isOpen ? "rotate-180" : ""
                      }`}
                    />
                  </button>
                </h3>
                <div
                  id={`faq-panel-${index}`}
                  role="region"
                  aria-labelledby={`faq-button-${index}`}
                  hidden={!isOpen}
                >
                  <p className="pb-5 text-sm leading-7 text-stone-500">
                    {answer}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

function ClosingCta() {
  return (
    <section
      aria-labelledby="cta-title"
      className={`${container} pt-20 sm:pt-28`}
    >
      <div className="overflow-hidden rounded-3xl bg-stone-900 px-6 py-12 sm:px-12 sm:py-16">
        <div className="flex flex-col gap-8 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-slate-100">
              Get started
            </p>
            <h2
              id="cta-title"
              className="mt-3 max-w-lg text-3xl font-semibold tracking-tight text-white sm:text-4xl"
            >
              Ready to apply?
            </h2>
            <p className="mt-3 max-w-md text-sm leading-6 text-stone-400">
              It takes just a few minutes to begin. You can save and return to
              your application anytime.
            </p>
          </div>
          <Link
            to={APPLICATION_PATH}
            className={`inline-flex min-h-11 shrink-0 items-center gap-2 rounded-full bg-slate-100 px-6 text-sm font-semibold text-black transition-colors hover:bg-slate-200 ${focusRing}`}
          >
            Start an application
            <ArrowRight size={16} aria-hidden="true" />
          </Link>
        </div>
      </div>
    </section>
  );
}
