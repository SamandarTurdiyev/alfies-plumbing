export default function (eleventyConfig) {
  // Escape all content coming from the admin panel by default.
  eleventyConfig.setNunjucksEnvironmentOptions({ autoescape: true });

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
