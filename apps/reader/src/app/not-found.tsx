import Link from 'next/link';

export default function NotFound() {
  return (
    <div className="mx-auto max-w-[680px] py-24 text-center">
      <h1 className="hl hl-xl">Page not found</h1>
      <p lang="ml" className="dek mt-3">
        ഈ പേജ് കണ്ടെത്താനായില്ല
      </p>
      <p className="mt-8 font-sans text-sm">
        <Link href="/" className="underline">
          Go to the home page
        </Link>
      </p>
    </div>
  );
}
