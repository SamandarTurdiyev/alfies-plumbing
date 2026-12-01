// JSON for <script type="application/ld+json">: escape "<" so text can never close the tag.
const toJsonLd = (obj) => JSON.stringify(obj).replace(/</g, "\\u003c");
const trimSlash = (url) => String(url || "").replace(/\/+$/, "");

export default function (eleventyConfig) {
  // Escape all content coming from the admin panel by default.
  eleventyConfig.setNunjucksEnvironmentOptions({ autoescape: true });

  eleventyConfig.addFilter("trimSlash", trimSlash);

  // schema.org/Plumber data built from the admin "Business details" and "SEO" sections.
  eleventyConfig.addFilter("businessSchema", (settings, seo) => {
    const base = trimSlash(seo.siteUrl);
    const data = {
      "@context": "https://schema.org",
      "@type": "Plumber",
      "@id": `${base}/#business`,
      name: settings.businessName,
      url: `${base}/`,
      telephone: settings.phoneDisplay,
      email: settings.email,
      description: settings.metaDescription,
      priceRange: seo.priceRange || undefined,
      image: seo.ogImage ? base + seo.ogImage : undefined
    };
    if (seo.open24h) {
      data.openingHoursSpecification = [{
        "@type": "OpeningHoursSpecification",
        dayOfWeek: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"],
        opens: "00:00",
        closes: "23:59"
      }];
    }
    const areas = (seo.areaServed || []).filter(Boolean);
    if (areas.length) data.areaServed = areas.map((name) => ({ "@type": "Place", name }));
    if (seo.streetAddress || seo.addressLocality || seo.postalCode) {
      data.address = {
        "@type": "PostalAddress",
        streetAddress: seo.streetAddress || undefined,
        addressLocality: seo.addressLocality || undefined,
        postalCode: seo.postalCode || undefined,
        addressCountry: "GB"
      };
    }
    return toJsonLd(data);
  });

  eleventyConfig.addFilter("faqSchema", (faq) => toJsonLd({
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: (faq.items || []).map((q) => ({
      "@type": "Question",
      name: q.question,
      acceptedAnswer: { "@type": "Answer", text: q.answer }
    }))
  }));

  // Copy static files to the built site as they are.
  eleventyConfig.addPassthroughCopy("src/images");
  eleventyConfig.addPassthroughCopy("src/assets");
  eleventyConfig.addPassthroughCopy("src/favicon.svg");
  eleventyConfig.addPassthroughCopy("src/admin");

  // Rebuild when data files change during local development.
  eleventyConfig.addWatchTarget("src/_data/");

  return {
    dir: { input: "src", includes: "_includes", data: "_data", output: "_site" },
    templateFormats: ["njk"],
    htmlTemplateEngine: "njk"
  };
}
