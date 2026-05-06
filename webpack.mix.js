const mix = require('laravel-mix');
const path = require('path');

/*
 |--------------------------------------------------------------------------
 | Mix Asset Management
 |--------------------------------------------------------------------------
 |
 | Mix provides a clean, fluent API for defining some Webpack build steps
 | for your Laravel application. By default, we are compiling the Sass
 | file for the application as well as bundling up all the JS files.
 |
 */

mix.ts('resources/js/app.tsx', 'public/js')
    .react()
    .extract(['react', 'react-dom', 'zustand', '@tanstack/react-router'])
    .alias({
        'lucide-react$': path.join(__dirname, 'node_modules/lucide-react/dist/cjs/lucide-react.js'),
        '@': path.join(__dirname, 'resources/js'),
    })
    .webpackConfig({
        resolve: {
            mainFields: ['main', 'module'],
        },
        module: {
            rules: [
                {
                    test: /\.mjs$/,
                    resolve: {
                        fullySpecified: false
                    }
                }
            ]
        },
        stats: {
            children: false,
        },
    })
    .options({
        stats: {
            children: false,
            warnings: false,
            errors: true,
        },
    })

    .postCss('resources/css/app.css', 'public/css')
    .options({
        postCss: [
            require('@tailwindcss/postcss'),
            require('autoprefixer'),
        ]
    })
    .disableNotifications();
