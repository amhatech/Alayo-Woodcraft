import type { Metadata } from "next";

export const metadata: Metadata = { title: "About Us", description: "Learn about Alayo Woodcraft and our professional approach to structural and architectural woodwork." };

export default function AboutPage() {
  return (
    <div className="mx-auto max-w-[1240px] px-5 py-16 lg:px-8">
      <p className="section-label">About Alayo Woodcraft</p>
      <h1 className="section-title mt-4 max-w-3xl">Professional woodwork, careful structure and lasting workmanship.</h1>
      <div className="mt-12 grid gap-8 md:grid-cols-2">
        <article className="border-t-2 border-[#173F32] bg-white p-8"><h2 className="font-serif text-2xl font-bold text-[#173F32]">Our Mission</h2><p className="mt-4 leading-7 text-[#242824]/65">To be provided by the business administrator through the management dashboard.</p></article>
        <article className="border-t-2 border-[#795238] bg-white p-8"><h2 className="font-serif text-2xl font-bold text-[#173F32]">Our Vision</h2><p className="mt-4 leading-7 text-[#242824]/65">To be provided by the business administrator through the management dashboard.</p></article>
      </div>
    </div>
  );
}
