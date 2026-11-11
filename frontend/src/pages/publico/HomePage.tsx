import { Link } from "react-router-dom";
import { Map, ShieldCheck, Sparkles, ArrowRight } from "lucide-react";
import quebradaImg from "../../assets/quebrada.jpg";

export function HomePage() {
  return (
    <main className="bg-gray-50">
      {/* Hero Section */}
      <section className="relative flex h-[85vh] min-h-[600px] items-center justify-center overflow-hidden">
        <img
          src={quebradaImg}
          alt="Paisaje de la Quebrada de Humahuaca"
          className="absolute inset-0 h-full w-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-black/70 via-black/40 to-black/80" />
        
        <div className="relative z-10 flex w-full max-w-5xl flex-col items-center px-6 text-center sm:px-10">
          <span className="mb-4 rounded-full border border-white/30 bg-white/10 px-4 py-1.5 text-sm font-medium tracking-wide text-white backdrop-blur-md">
            Descubrí el Norte Argentino
          </span>
          <h1 className="font-volkhov text-5xl font-bold tracking-tight text-white drop-shadow-lg sm:text-6xl xl:text-7xl">
            Viví Jujuy a tu <span className="text-orange-400">propio ritmo</span>
          </h1>
          <p className="mt-6 max-w-2xl text-lg font-light leading-relaxed text-white/90 drop-shadow sm:text-xl">
            Desde los colores de Purmamarca hasta la inmensidad de las Salinas Grandes. 
            Te ofrecemos excursiones inolvidables y traslados privados con el máximo confort y seguridad.
          </p>
          
          <div className="mt-10 flex w-full flex-col items-center gap-4 sm:w-auto sm:flex-row sm:justify-center">
            <Link 
              to="/excursiones" 
              className="group flex h-14 w-full items-center justify-center gap-2 rounded-xl bg-orange-500 px-8 text-base font-semibold text-white shadow-lg shadow-orange-500/30 transition-all hover:-translate-y-1 hover:bg-orange-600 sm:w-auto"
            >
              Explorar Excursiones
              <ArrowRight size={18} className="transition-transform group-hover:translate-x-1" />
            </Link>
            <Link 
              to="/traslados" 
              className="flex h-14 w-full items-center justify-center rounded-xl border-2 border-white bg-white/10 px-8 text-base font-semibold text-white backdrop-blur-sm transition-all hover:bg-white hover:text-gray-900 sm:w-auto"
            >
              Reservar Traslado
            </Link>
          </div>
        </div>
      </section>

      {/* Sección de Beneficios (Trust Signals) */}
      <section className="mx-auto max-w-6xl px-6 py-20 sm:px-10">
        <div className="mb-12 text-center">
          <h2 className="font-volkhov text-3xl font-bold text-gray-900 sm:text-4xl">¿Por qué viajar con Gestour?</h2>
          <p className="mt-4 text-gray-600">Nos encargamos de la logística para que vos solo te dediques a disfrutar.</p>
        </div>

        <div className="grid grid-cols-1 gap-10 sm:grid-cols-3">
          <div className="flex flex-col items-center rounded-2xl bg-white p-8 text-center shadow-sm border border-gray-100 transition-shadow hover:shadow-md">
            <div className="flex h-16 w-16 items-center justify-center rounded-full bg-orange-100 text-orange-600">
              <Map size={32} />
            </div>
            <h3 className="mt-6 font-volkhov text-xl font-bold text-gray-900">Expertos Locales</h3>
            <p className="mt-3 leading-relaxed text-gray-600">
              Conocemos cada rincón, ruta y secreto de nuestra provincia para ofrecerte itinerarios optimizados y auténticos.
            </p>
          </div>

          <div className="flex flex-col items-center rounded-2xl bg-white p-8 text-center shadow-sm border border-gray-100 transition-shadow hover:shadow-md">
            <div className="flex h-16 w-16 items-center justify-center rounded-full bg-emerald-100 text-emerald-600">
              <ShieldCheck size={32} />
            </div>
            <h3 className="mt-6 font-volkhov text-xl font-bold text-gray-900">Viajá Seguro</h3>
            <p className="mt-3 leading-relaxed text-gray-600">
              Conductores profesionales, vehículos habilitados y confortables. Tu seguridad y la de tu familia es nuestra prioridad.
            </p>
          </div>

          <div className="flex flex-col items-center rounded-2xl bg-white p-8 text-center shadow-sm border border-gray-100 transition-shadow hover:shadow-md">
            <div className="flex h-16 w-16 items-center justify-center rounded-full bg-blue-100 text-blue-600">
              <Sparkles size={32} />
            </div>
            <h3 className="mt-6 font-volkhov text-xl font-bold text-gray-900">Atención a Medida</h3>
            <p className="mt-3 leading-relaxed text-gray-600">
              Servicio privado y personalizado. Sin apuros, sin grupos multitudinarios, diseñamos el viaje según tus preferencias.
            </p>
          </div>
        </div>
      </section>
    </main>
  );
}