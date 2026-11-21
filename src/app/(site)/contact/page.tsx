import type { Metadata } from 'next';
import { ContactForm } from '@/components/contact/ContactForm';
import { Contours } from '@/components/ui/Contours';
import { JsonLd } from '@/components/ui/JsonLd';
import { getSettings } from '@/lib/content';
import { breadcrumbJsonLd, pageMetadata } from '@/lib/seo';

export const metadata: Metadata = pageMetadata({
  title: 'Contact',
  description: 'Get in touch with Hrishikesh Kochale about professional opportunities, project, startup, research or creative collaborations, or just to talk.',
  path: '/contact',
});

export default async function ContactPage() {
  const settings = await getSettings();
  const channels = [
    settings.email ? { label: 'Email', value: settings.email, href: `mailto:${settings.email}` } : null,
    settings.linkedin ? { label: 'LinkedIn', value: settings.linkedin.replace(/^https?:\/\/(www\.)?/, ''), href: settings.linkedin } : null,
    settings.github ? { label: 'GitHub', value: settings.github.replace(/^https?:\/\/(www\.)?/, ''), href: settings.github } : null,
    ...settings.socials.filter((s) => s.url).map((s) => ({ label: s.label, value: s.url!.replace(/^https?:\/\/(www\.)?/, ''), href: s.url! })),
  ].filter(Boolean) as { label: string; value: string; href: string }[];

  return (
    <>
      <JsonLd data={breadcrumbJsonLd([{ name: 'Home', path: '/' }, { name: 'Contact', path: '/contact' }])} />
      <header className="relative overflow-hidden pb-10 pt-[calc(var(--header-h)+clamp(3rem,8vw,7rem))]">
        <Contours seed="contact" width={900} height={600} className="absolute -right-[8%] top-0 h-full w-[60%] text-gold opacity-[0.12]" levels={18} />
        <div className="wrap relative">
          <h1 className="display max-w-[12ch] text-[clamp(3rem,8.5vw,8.5rem)]">
            Good things begin with a <span className="person text-gold">conversation.</span>
          </h1>
        </div>
      </header>

      <section aria-label="Contact" className="pb-[clamp(5rem,10vw,9rem)] pt-10">
        <div className="wrap grid-12 gap-y-16">
          <div className="col-span-12 lg:col-span-7">
            <ContactForm turnstileSiteKey={process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY} email={settings.email} />
          </div>
          <aside className="col-span-12 lg:col-span-4 lg:col-start-9">
            <div className="space-y-10 lg:sticky lg:top-[calc(var(--header-h)+2rem)]">
              <div>
                <h2 className="label mb-4">Pathways</h2>
                <p className="text-[0.9375rem] text-muted">
                  Professional opportunities, project collaborations, startup discussions, research and creative collaborations, or a general
                  conversation. Choose one in the form so the message reaches the right context.
                </p>
              </div>
              {channels.length ? (
                <div>
                  <h2 className="label mb-4">Elsewhere</h2>
                  <ul className="space-y-3">
                    {channels.map((c) => (
                      <li key={c.href}>
                        <span className="meta block">{c.label}</span>
                        <a href={c.href} className="link text-[1.0625rem]" target={c.href.startsWith('http') ? '_blank' : undefined} rel="me noopener">
                          {c.value}
                        </a>
                      </li>
                    ))}
                  </ul>
                </div>
              ) : null}
              {settings.schedulingUrl ? (
                <div>
                  <h2 className="label mb-4">Prefer to talk?</h2>
                  <a href={settings.schedulingUrl} className="btn" target="_blank" rel="noopener">
                    Book a time to meet
                  </a>
                </div>
              ) : null}
              {settings.location ? (
                <div>
                  <h2 className="label mb-2">Based in</h2>
                  <p className="person font-serif text-[1.25rem]">{settings.location}</p>
                </div>
              ) : null}
            </div>
          </aside>
        </div>
      </section>
    </>
  );
}
