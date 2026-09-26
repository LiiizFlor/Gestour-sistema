/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      fontFamily: {
        // Exclusivas del ámbito público: catálogo, ficha de excursión y
        // formulario de reserva. El panel administrativo y el login usan
        // la fuente por defecto (font-sans) sin cambios.
        volkhov: ["Volkhov", "Georgia", "serif"],
        mulish: ["Mulish", "ui-sans-serif", "system-ui", "sans-serif"],
      },
    },
  },
  plugins: [],
};
