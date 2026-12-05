/** @type {import('tailwindcss').Config} */
export default {
    content: [
        "./resources/**/*.blade.php",
        "./resources/**/*.js",
        "./resources/**/*.jsx", // <--- Pastikan ini ada untuk React
    ],
    theme: {
        extend: {
            colors: {
                shell: "var(--color-shell)",
                "shell-deep": "var(--color-shell-deep)",
                canvas: "var(--color-canvas)",
                brand: "var(--color-brand)",
                "brand-deep": "var(--color-brand-deep)",
            },
            fontFamily: {
                sans: ['Inter', 'sans-serif'],
                inter: ['Inter', 'sans-serif'],
            },
        },
    },
    plugins: [],
};
