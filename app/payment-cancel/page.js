import Link from "next/link";

export default function PaymentCancelPage() {
  return (
    <section className="max-w-2xl mx-auto px-6 py-16">
      <div className="card bg-base-100 shadow-xl border-t-4 border-warning">
        <div className="card-body items-center text-center gap-3">
          <span className="text-6xl">🛒</span>
          <h1 className="text-3xl font-extrabold">Checkout canceled</h1>
          <p className="opacity-85">
            You canceled the Stripe checkout, so you have <b>not been charged</b> and Premium was not activated.
            You can try again any time from the Premium page.
          </p>
          <div className="flex gap-3 flex-wrap justify-center mt-3">
            <Link href="/dashboard/premium" className="btn btn-primary">Try Premium again</Link>
            <Link href="/browse" className="btn btn-outline">Browse Pizza &amp; Pitha</Link>
          </div>
        </div>
      </div>
    </section>
  );
}
