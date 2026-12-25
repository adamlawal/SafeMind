import { Link } from 'react-router-dom';

const steps = [
  {
    title: 'Talk first, if you want',
    text: 'The AI companion can help you find the words. It is not a counsellor, your messages go to Google’s AI, and you can skip it.',
  },
  {
    title: 'Write and sign',
    text: 'No email or phone number. Your wallet signs the text and a fingerprint of your evidence, so later changes show.',
  },
  {
    title: 'Keep the file',
    text: 'The signed record downloads to your device. Give it to a lawyer, an NGO or the police when you are ready.',
  },
];

export default function Landing() {
  return (
    <div className="w-full bg-white text-brand-900">
      <section className="bg-brand-900 text-white">
        <div className="mx-auto grid max-w-7xl items-center gap-14 px-5 py-16 sm:px-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,27rem)] lg:py-28">
          <div>
            <h1 className="text-balance text-5xl font-extrabold leading-[0.98] tracking-tight sm:text-7xl">
              Put it on record. In your own time.
            </h1>
            <p className="mt-7 max-w-lg text-xl leading-relaxed text-brand-100">
              Write down what happened, sign it, and keep it on your own device. Nobody sees it until you choose.
            </p>
            <div className="mt-10 flex flex-wrap items-center gap-x-8 gap-y-5 text-lg font-bold">
              <Link to="/report" className="rounded-full bg-blush px-8 py-4 text-brand-900 hover:bg-white">
                Start a report
              </Link>
              <Link to="/chat" className="underline decoration-2 underline-offset-8 hover:decoration-blush">
                Talk it through first
              </Link>
            </div>
          </div>

          <figure className="rounded-3xl bg-blush p-7 text-brand-900 sm:p-9">
            <figcaption className="font-semibold">Example record</figcaption>
            <p className="mt-6 text-2xl font-bold leading-snug sm:text-3xl">
              “He asked for money before he would stamp the form. I said no and he kept my ID.”
            </p>
            <dl className="mt-8 divide-y divide-brand-900/20 border-t border-brand-900/20">
              {[
                ['Category', 'Corruption'],
                ['Place', 'Ikeja, Lagos'],
                ['Evidence', '1 photo'],
                ['Saved to', 'This device only'],
              ].map(([term, detail]) => (
                <div key={term} className="flex justify-between py-3">
                  <dt>{term}</dt>
                  <dd className="font-bold">{detail}</dd>
                </div>
              ))}
            </dl>
          </figure>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-5 py-20 sm:px-8 lg:py-28">
        <h2 className="max-w-2xl text-balance text-4xl font-extrabold leading-tight tracking-tight sm:text-5xl">
          Your words stay in your hands.
        </h2>
        <ol className="mt-14 grid gap-10 md:grid-cols-3">
          {steps.map((step) => (
            <li key={step.title}>
              <h3 className="text-2xl font-bold">{step.title}</h3>
              <p className="mt-3 text-lg leading-relaxed text-slate-600">{step.text}</p>
            </li>
          ))}
        </ol>
        <p className="mt-16 max-w-3xl rounded-3xl bg-brand-50 p-7 text-lg leading-relaxed">
          <strong>One caution about wallets.</strong> Your wallet address appears on the record. If yours can be linked to
          you and that worries you, sign with a new one.
        </p>
        <p className="mt-10 text-lg">
          Working with survivors?{' '}
          <Link to="/dashboard" className="font-bold underline underline-offset-4">
            See the agency view
          </Link>
        </p>
      </section>
    </div>
  );
}
