import { DATA_AGGIORNAMENTO } from "@/lib/azienda"

export function PaginaLegale({ titolo, children }: { titolo: string; children: React.ReactNode }) {
  return (
    <>
      <section className="bg-green-700 text-white py-12">
        <div className="container">
          <h1 className="text-3xl md:text-4xl font-bold text-center">{titolo}</h1>
        </div>
      </section>
      <section className="py-12">
        <div className="container">
          <div className="max-w-3xl mx-auto space-y-4 text-gray-700 leading-relaxed [&_h2]:text-xl [&_h2]:font-bold [&_h2]:text-gray-900 [&_h2]:pt-6 [&_ul]:list-disc [&_ul]:pl-6 [&_ul]:space-y-2 [&_a]:text-green-700 [&_a]:underline">
            {children}
            <p className="pt-6 text-sm text-gray-600">Ultimo aggiornamento: {DATA_AGGIORNAMENTO}</p>
          </div>
        </div>
      </section>
    </>
  )
}
