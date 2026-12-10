// Fotografías de la sección VISUALS.
// Origen de los archivos: D:\MARIOCOLLADO-WEB\WEB_ASSETS\photos
// Copiar a: public/images/photography/
// Color dominante: generado con `pnpm colors` en src/data/photo-colors.json.
// Los campos date y place se rellenan a mano; si están vacíos, la tarjeta los oculta.
import colors from "./photo-colors.json";

export interface Photo {
  src: string;
  alt: string;
  color: string;
  date: string;
  place: string;
}

const base = "/images/photography";

const photo = (file: string, alt: string, date = "", place = ""): Photo => ({
  src: `${base}/${file}`,
  alt,
  color: colors[file as keyof typeof colors] ?? "#191a18",
  date,
  place,
});

export const photos: Photo[] = [
  photo("bisabuelos.webp", "Bisabuelos"),
  photo("burgos.webp", "Burgos"),
  photo("caldoveiro_1.webp", "Caldoveiro 1"),
  photo("caldoveiro_2.webp", "Caldoveiro 2"),
  photo("caldoveiro_3.webp", "Caldoveiro 3"),
  photo("caldoveiro_4.webp", "Caldoveiro 4"),
  photo("dedal.webp", "Dedal"),
  photo("dragon.webp", "Nubes nocturnas iluminadas en tonos verdes"),
  photo("flor-y.webp", "Flor y"),
  photo("nalon.webp", "Nalón"),
];
