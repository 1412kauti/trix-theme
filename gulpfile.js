const { src, dest, watch, series, parallel } = require("gulp");
const cssnano = require("gulp-cssnano");
const terser = require("gulp-terser");
const zip = require("gulp-zip");
const pkg = require("./package.json");

function styles() {
  return src("assets/css/theme.css").pipe(cssnano()).pipe(dest("assets/built"));
}

function fonts() {
  return src("assets/css/fonts.css").pipe(dest("assets/built"));
}

function scripts() {
  return src("assets/js/*.js").pipe(terser()).pipe(dest("assets/built"));
}

function watchFiles() {
  watch("assets/css/*.css", parallel(styles, fonts));
  watch("assets/js/*.js", scripts);
}

const build = parallel(styles, fonts, scripts);

function bundle() {
  return src(
    [
      "**/*",
      "!node_modules/**",
      "!design/**",
      "!screenshots/**",
      "!dist/**",
      "!*.zip",
      "!.git/**",
      "!.github/**",
      "!.vscode/**",
      "!.idea/**",
      "!.gitignore",
      "!.gitattributes",
      "!.editorconfig",
      "!AGENTS.md",
      "!gulpfile.js",
      "!yarn.lock",
      "!package-lock.json"
    ],
    { base: "." }
  )
    .pipe(zip(pkg.name + "-" + pkg.version + ".zip"))
    .pipe(dest("dist"));
}

exports.styles = styles;
exports.fonts = fonts;
exports.scripts = scripts;
exports.build = build;
exports.dev = series(build, watchFiles);
exports.zip = series(build, bundle);
exports.default = build;
