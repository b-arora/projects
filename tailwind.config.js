/** @type {import('tailwindcss').Config} */
export default {
    content: [
        "./index.html",
        "./src/**/*.{js,ts,jsx,tsx}",
    ],
    theme: {
        extend: {
            colors: {
                // Custom colors if needed, adhering to "fresh greens, oranges"
                primary: '#4ade80', // green-400
                secondary: '#fb923c', // orange-400
            }
        },
    },
    plugins: [],
}
