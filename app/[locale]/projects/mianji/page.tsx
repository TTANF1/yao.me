import type { Metadata } from 'next'
import Image from 'next/image'
import Link from 'next/link'
import { MianjiPipeline } from '@/components/mianji-pipeline'
import styles from '@/components/mianji-project.module.css'
import { isLocale, localizedAlternates, type Locale } from '@/lib/locale'
import { getMianjiCopy } from '@/lib/mianji-data'
import { site } from '@/lib/site'

type Props = { params: Promise<{ locale: string }> }
const anchors = ['workflow', 'features', 'film', 'faq']

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale: raw } = await params
  const locale: Locale = isLocale(raw) ? raw : 'zh'
  const t = getMianjiCopy(locale)
  return {
    title: t.title,
    description: t.description,
    alternates: localizedAlternates(locale, '/projects/mianji'),
    openGraph: {
      title: t.title,
      description: t.description,
      url: `${site.url}/${locale}/projects/mianji`,
      type: 'website',
      locale: locale === 'zh' ? 'zh_CN' : 'en_US',
      images: [{ url: '/projects/mianji/poster.jpg', width: 1440, height: 810, alt: t.videoLabel }],
    },
    twitter: { card: 'summary_large_image', title: t.title, description: t.description, images: ['/projects/mianji/poster.jpg'] },
  }
}

export default async function MianjiProjectPage({ params }: Props) {
  const { locale: raw } = await params
  const locale: Locale = isLocale(raw) ? raw : 'zh'
  const t = getMianjiCopy(locale)
  const url = `${site.url}/${locale}/projects/mianji`
  const email = locale === 'zh' ? site.social.emailZh : site.social.emailEn
  const structuredData = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'SoftwareApplication', '@id': `${url}#app`,
        name: '面叽 Mianji', alternateName: 'Mianji',
        url, description: t.description, operatingSystem: 'Windows', applicationCategory: 'BusinessApplication',
        image: `${site.url}/projects/mianji/poster.jpg`, inLanguage: locale === 'zh' ? 'zh-CN' : 'en',
        author: { '@type': 'Person', name: 'Yao', url: site.url },
        featureList: t.steps.map((step) => `${step.title}: ${step.body}`),
      },
      {
        '@type': 'FAQPage', '@id': `${url}#faq`, inLanguage: locale === 'zh' ? 'zh-CN' : 'en',
        mainEntity: t.faqs.map((faq) => ({ '@type': 'Question', name: faq.question, acceptedAnswer: { '@type': 'Answer', text: faq.answer } })),
      },
      {
        '@type': 'BreadcrumbList', itemListElement: [
          { '@type': 'ListItem', position: 1, name: locale === 'zh' ? '实验室' : 'Projects', item: `${site.url}/${locale}/projects` },
          { '@type': 'ListItem', position: 2, name: '面叽 Mianji', item: url },
        ],
      },
    ],
  }

  return (
    <div className={styles.page} data-mianji-page>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData).replace(/</g, '\\u003c') }} />
      <div className={styles.productNav}>
        <Link href={`/${locale}/projects/mianji`} className={styles.brand} aria-label={t.name}>
          <Image src="/projects/mianji/logo.svg" width={27} height={32} alt="" className={styles.brandMark} />
          <span>{t.name}</span><span className={styles.brandRoman}>MIANJI</span>
        </Link>
        <nav aria-label={locale === 'zh' ? '面叽页面导航' : 'Mianji page navigation'}>
          {anchors.map((anchor, index) => <a key={anchor} href={`#${anchor}`}>{t.nav[index]}</a>)}
        </nav>
        <Link href={`/${locale}/projects`} className={styles.back}>← {t.back}</Link>
      </div>

      <section className={styles.hero}>
        <div className={styles.heroCopy}>
          <p className={styles.eyebrow}><span aria-hidden="true" />{t.eyebrow}</p>
          <h1>{t.headline[0]}<br /><span>{t.headline[1]}</span></h1>
          <p className={styles.heroIntro}>{t.intro}</p>
          <div className={styles.heroActions}>
            <a className={styles.primaryButton} href="#workflow">{t.explore}<span aria-hidden="true">↗</span></a>
            <a className={styles.secondaryButton} href="#film"><span aria-hidden="true">▷</span>{t.watch}</a>
          </div>
          <p className={styles.platform}><svg viewBox="0 0 18 18" aria-hidden="true"><path fill="currentColor" d="M1 3 8 2v6H1Zm8-1 8-1v7H9ZM1 9h7v6l-7-1Zm8 0h8v8l-8-1Z" /></svg>{t.platform}<span>·</span>{t.platformNote}</p>
        </div>

        <div className={styles.heroVisual}>
          <div className={styles.appWindow}>
            <div className={styles.windowBar}>
              <span><Image src="/projects/mianji/logo.svg" width={16} height={19} alt="" />{t.name}</span>
              <span aria-hidden="true">— &nbsp; □ &nbsp; ×</span>
            </div>
            <div className={styles.windowBody}>
              <aside className={styles.windowSidebar} aria-hidden="true"><span>⌕</span><span>▱</span><span>↗</span><span>▤</span><i /><span>⚙</span></aside>
              <div className={styles.windowMain}>
                <div className={styles.windowHeading}><span className={styles.windowWelcome}>WORKSPACE</span><h2>{t.previewTitle}</h2><p>{t.previewSub}</p><span className={styles.mockButton}>{t.previewAction}<span aria-hidden="true">→</span></span></div>
                <div className={styles.miniPipeline} aria-hidden="true">{t.steps.map((step, i) => <div key={step.title}><span>0{i + 1}</span><strong>{step.short}</strong><i /></div>)}</div>
                <div className={styles.queueHeader}><strong>{t.previewQueue}</strong><span>03</span></div>
                <div className={styles.queueList}>{t.previewJobs.map((job, i) => <div key={job}><span className={styles.jobSymbol} aria-hidden="true">{['↗', '⌘', '◇'][i]}</span><strong>{job}</strong><span>{t.previewStatus[i]}</span></div>)}</div>
                <div className={styles.windowFoot}><span aria-hidden="true">✓</span>{t.previewFoot}</div>
              </div>
            </div>
          </div>
          <p className={styles.visualCaption}>{t.demoLabel}</p>
        </div>
      </section>

      <div className={styles.capabilities}>{t.strip.map((item, index) => <span key={item}><span>0{index + 1}</span>{item}{index < 3 && <i aria-hidden="true">→</i>}</span>)}</div>

      <section id="workflow" className={styles.workflowSection}>
        <div className={styles.sectionHeading}><p className={styles.kicker}>{t.workflowKicker}</p><h2>{t.workflowTitle}</h2><p>{t.workflowIntro}</p></div>
        <MianjiPipeline locale={locale} />
      </section>

      <section id="features" className={styles.featureSection}>
        <div className={styles.sectionHeading}><p className={styles.kicker}>{t.featuresKicker}</p><h2>{t.featuresTitle}</h2></div>
        <div className={styles.featureRow}>
          <div className={styles.featureCopy}><p className={styles.kicker}>{t.resumeKicker}</p><h3>{t.resumeTitle}</h3><p>{t.resumeBody}</p><ul className={styles.chips}>{t.resumeChips.map((chip) => <li key={chip}>{chip}</li>)}</ul></div>
          <div className={styles.resumeVisual}>
            <div className={styles.resumeDocument}>
              <div className={styles.documentTop}><span aria-hidden="true">▤</span><strong>{t.resumeFile}</strong><span>PDF</span></div>
              {t.resumeRows.map(([label, text]) => <div className={styles.experienceRow} key={label}><span>{label}</span><p>{text}</p></div>)}
              <div className={styles.confirmed}><span aria-hidden="true">✓</span>{t.resumeState}</div>
            </div>
            <span className={styles.floatingTag}>RESUME → EXPERIENCE</span>
            <p className={styles.sampleCaption}>{t.demoLabel}</p>
          </div>
        </div>
        <div className={`${styles.featureRow} ${styles.reverse}`}>
          <div className={styles.featureCopy}><p className={styles.kicker}>{t.matchKicker}</p><h3>{t.matchTitle}</h3><p>{t.matchBody}</p><ul className={styles.chips}>{t.matchChips.map((chip) => <li key={chip}>{chip}</li>)}</ul></div>
          <div className={styles.matchVisual}>
            <div className={styles.matchTable}>
              <div className={styles.matchTableHead}><span>{t.matchRequirement}</span><span>{t.matchEvidence}</span></div>
              {t.matchPairs.map(([requirement, evidence], index) => <div className={styles.matchPair} key={requirement}><span>{requirement}</span><span><strong>{evidence}</strong><small data-review={index === 2}>{index === 2 ? '○' : '✓'} {index === 2 ? t.review : t.matched}</small></span></div>)}
            </div>
            <p className={styles.sampleCaption}>{t.demoLabel}</p>
          </div>
        </div>
        <div className={styles.featureRow}>
          <div className={styles.featureCopy}><p className={styles.kicker}>{t.greetingKicker}</p><h3>{t.greetingTitle}</h3><p>{t.greetingBody}</p></div>
          <div className={styles.greetingVisual}>
            <div className={styles.messageCard}>
              <div className={styles.messageTop}><span aria-hidden="true">↗</span><strong>{t.greetingTo}</strong><span>01</span></div>
              <p>{t.greetingText}</p>
              <span className={styles.messageEvidence}>⌁ {t.greetingTag}</span>
            </div>
            <div className={styles.receipt}><span aria-hidden="true">✓</span><div><strong>{t.receipt}</strong><p>{t.receiptBody}</p></div></div>
            <p className={styles.sampleCaption}>{t.demoLabel}</p>
          </div>
        </div>
      </section>

      <section id="film" className={styles.filmSection}>
        <div className={styles.filmHeading}><div><p className={styles.kicker}>{t.videoKicker}</p><h2>{t.videoTitle}</h2></div><p>{t.videoIntro}</p></div>
        <div className={styles.videoFrame}>
          <video controls playsInline preload="none" poster="/projects/mianji/poster.jpg" width={1920} height={1080} aria-label={t.videoLabel}>
            <source src="/projects/mianji/promo.mp4" type="video/mp4" />
            <a href="/projects/mianji/promo.mp4">{t.videoFallback}</a>
          </video>
        </div>
        <p className={styles.filmCaption}><span>MIANJI / PRODUCT FILM / 00:30</span>{t.videoNote}</p>
      </section>

      <section id="faq" className={styles.faqSection}>
        <div><p className={styles.kicker}>{t.faqKicker}</p><h2>{t.faqTitle}</h2><span className={styles.faqCount}>Q & A / 05</span></div>
        <div className={styles.faqList}>{t.faqs.map((faq, index) => <details key={faq.question} open={index === 0}><summary><span>0{index + 1}</span>{faq.question}<i aria-hidden="true">+</i></summary><p>{faq.answer}</p></details>)}</div>
      </section>

      <section className={styles.closing}>
        <Image src="/projects/mianji/logo.svg" width={58} height={69} alt="" className={styles.brandMark} />
        <h2>{t.closing}</h2><p>{t.closingBody}</p>
        <a href={`mailto:${email}?subject=${encodeURIComponent('面叽 Mianji')}`} className={styles.primaryButton}>{t.contact}<span aria-hidden="true">↗</span></a>
        <Link href={`/${locale}/projects`} className={styles.closingBack}>← {t.back}</Link>
      </section>
    </div>
  )
}
