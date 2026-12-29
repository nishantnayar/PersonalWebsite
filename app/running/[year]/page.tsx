import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import RunningStory from "@/components/RunningStory";
import { profile } from "@/content/profile";
import { runningYears, runs } from "@/content/running";
import { label, toDay } from "@/lib/running";

type Props = { params: Promise<{ year: string }> };

export const dynamicParams = false;
export const generateStaticParams = () => runningYears.map((y) => ({ year: String(y.year) }));

const find = async (params: Props["params"]) => {
  const { year } = await params;
  return runningYears.find((y) => String(y.year) === year);
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const y = await find(params);
  if (!y) return {};
  const title = `Running in ${y.year}: ${y.headline}`;
  const url = `/running/${y.year}`;
  return {
    title,
    description: y.summary,
    alternates: { canonical: url },
    openGraph: {
      title: `${title} | ${profile.name}`,
      description: y.summary,
      url,
      type: "article",
      ...(y.photo && { images: [{ url: y.photo.src, width: y.photo.width, height: y.photo.height, alt: y.photo.alt }] }),
    },
  };
}

export default async function RunningYearPage({ params }: Props) {
  const y = await find(params);
  if (!y) notFound();
  return (
    <div className="ind-page">
      <div className="run-wrap">
        <header className={`run-head${y.photo ? " run-head-photo" : ""}`}>
          <div className="run-head-text">
            <Link href="/running" className="run-back">All years</Link>
            <h1 className="ind-heading">{y.year}: {y.headline}</h1>
            <p>{y.summary}</p>
          </div>
          {y.photo && (
            <figure>
              <Image
                src={y.photo.src}
                width={y.photo.width}
                height={y.photo.height}
                alt={y.photo.alt}
                sizes="(max-width: 859px) 100vw, 400px"
                priority
              />
              <figcaption className="run-small">{y.photo.caption}</figcaption>
            </figure>
          )}
        </header>

        <RunningStory year={y.year} chapters={y.chapters} races={y.races} runs={runs[y.year]} lastYear={runs[y.year - 1] ?? []} />

        <div className="run-foot">
          {y.medals && (
            <figure className="run-medals">
              <Image
                src={y.medals.src}
                width={y.medals.width}
                height={y.medals.height}
                alt={y.medals.alt}
                sizes="(max-width: 924px) 100vw, 860px"
              />
              {y.medals.caption && <figcaption className="run-small">{y.medals.caption}</figcaption>}
            </figure>
          )}
          <section>
            <h2 className="ind-heading">Race days</h2>
            <table>
              <thead>
                <tr><th>Race</th><th>Date</th><th>Miles</th><th>Time</th></tr>
              </thead>
              <tbody>
                {y.races.map((r) => (
                  <tr key={r.date}><td>{r.name}</td><td>{label(toDay(r.date))}</td><td>{r.miles}</td><td>{r.time}</td></tr>
                ))}
              </tbody>
            </table>
            {y.racesNote && <p className="run-small">{y.racesNote}</p>}
          </section>
          <section>
            <h2 className="ind-heading">Also worth remembering</h2>
            <dl>
              {y.facts.map((f) => (
                <div key={f.label}><dt>{f.label}</dt><dd>{f.value}</dd></div>
              ))}
            </dl>
            <p className="run-small">From Strava{y.through ? `, through ${y.through}` : ""}.</p>
          </section>
        </div>
      </div>
    </div>
  );
}
