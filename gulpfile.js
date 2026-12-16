const gulp = require('gulp');
const fileInclude = require('gulp-file-include');
const { src, dest, series, parallel, watch } = require('gulp');
const sass = require('gulp-sass')(require('sass'));
const { rm } = require('node:fs/promises');
const browserSync = require('browser-sync').create();

function clean() { return rm('dist', { recursive: true, force: true }); }

function bootstrapCss() {
  return src('node_modules/bootstrap/dist/css/*.min.css').pipe(dest('dist/css'));
}

function bootstrapJs() {
  return src('node_modules/bootstrap/dist/js/*.min.js').pipe(dest('dist/js'));
}

function styles() {
  return src('src/scss/main.scss')
    .pipe(sass({ style: 'compressed' }))
    .on('data', file => { file.basename = 'index.min.css'; })
    .pipe(dest('dist/css'))
    .pipe(browserSync.stream());
}

function html() { 
  return src('src/*.html')
    .pipe(fileInclude({
      prefix: '@@',
      basepath: '@file'
    }))
    .pipe(dest('dist')); 
}

function scripts() { return src('src/js/**/*.js').pipe(dest('dist/js')); }

function assets() { return src('src/assets/**/*', { encoding: false }).pipe(dest('dist/assets')); }

function data() { return src('src/data.json').pipe(dest('dist')); }

function bootstrapMaps() {
  return src(['node_modules/bootstrap/dist/css/*.min.css.map', 'node_modules/bootstrap/dist/js/*.min.js.map'], { base: 'node_modules/bootstrap/dist' }).pipe(dest('dist'));
}

function reload(done) {
  browserSync.reload();
  done();
}

function observe() {
  browserSync.init({
    server: { baseDir: 'dist' },
    port: 3000,
    notify: false
  });

  watch('src/scss/**/*.scss', styles);
  watch('src/**/*.html', series(html, reload));
  watch('src/js/**/*.js', series(scripts, reload));
  watch('src/assets/**/*', series(assets, reload));
  watch('src/data.json', series(data, reload));
}

const build = series(clean, parallel(bootstrapCss, bootstrapJs, bootstrapMaps, styles, html, scripts, assets, data));

exports['bootstrap:css'] = bootstrapCss;
exports['bootstrap:js'] = bootstrapJs;
exports.styles = styles;
exports.data = data;
exports.build = build;
exports.dev = series(build, observe);
exports.default = build;