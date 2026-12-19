/** @type {import('tailwindcss').Config} */
export default {
    content: [
        "./index.html",
        "./src/**/*.{js,ts,jsx,tsx}",
    ],
    theme: {
        extend: {
            colors: {
                background: '#121224',
                grid: {
                    line: '#00f2ff', // Cyan
                },
                cell: {
                    healthy: '#00f2ff', // Cyan/Greenish
                    virus: '#ff0055',   // Spiky Red/Purple
                    wbc: '#ffffff',     // White/Gold
                }
            },
            boxShadow: {
                'neon-blue': '0 0 5px #00f2ff, 0 0 10px #00f2ff',
                'neon-red': '0 0 5px #ff0055, 0 0 10px #ff0055',
                'neon-white': '0 0 5px #ffffff, 0 0 10px #ffffff, 0 0 20px #ffd700',
            }
        },
    },
    plugins: [],
}
