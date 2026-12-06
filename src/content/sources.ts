import type { Source } from "../game/types";
export const privateDataLaw: Source = {
  title:
    "Ley Federal de Protección de Datos Personales en Posesión de los Particulares",
  publisher: "Cámara de Diputados del H. Congreso de la Unión",
  jurisdiction: "México",
  locator:
    "Arts. 18 y 20, p. 6. Texto con reforma del 14 de noviembre de 2025.",
  url: "https://www.diputados.gob.mx/LeyesBiblio/pdf/LFPDPPP.pdf#page=6",
  consulted: "2026-12-06",
};

function reference(
  title: string,
  publisher: string,
  jurisdiction: string,
  url: string,
) {
  return (locator: string): Source => ({
    title,
    publisher,
    jurisdiction,
    url,
    locator,
    consulted: "2026-12-06",
  });
}
const chamber = "Cámara de Diputados del H. Congreso de la Unión";
export const federalPenal = reference(
  "Código Penal Federal",
  chamber,
  "México · fuero federal",
  "https://www.diputados.gob.mx/LeyesBiblio/pdf/CPF.pdf",
);
export const spanishPenal = reference(
  "Código Penal, Ley Orgánica 10/1995",
  "Boletín Oficial del Estado",
  "España",
  "https://www.boe.es/buscar/act.php?id=BOE-A-1995-25444#a264",
);
export const wasteLaw = reference(
  "Ley General para la Prevención y Gestión Integral de los Residuos",
  chamber,
  "México",
  "https://www.ordenjuridico.gob.mx/Documentos/Federal/html/wo83193.html",
);
export const basel = reference(
  "Enmiendas sobre residuos electrónicos. Preguntas frecuentes",
  "Secretaría del Convenio de Basilea",
  "Internacional · movimientos transfronterizos",
  "https://www.basel.int/Implementation/Ewaste/EwasteAmendments/EwasteAmendmentsFAQs/tabid/10107/Default.aspx",
);
export const euAI = reference(
  "Reglamento (UE) 2024/1689 de Inteligencia Artificial",
  "Parlamento Europeo y Consejo de la Unión Europea",
  "Unión Europea",
  "https://eur-lex.europa.eu/eli/reg/2024/1689/spa",
);
export const consumer = reference(
  "Ley Federal de Protección al Consumidor",
  chamber,
  "México",
  "https://www.diputados.gob.mx/LeyesBiblio/pdf/LFPC.pdf",
);
export const gpl = reference(
  "GNU General Public License, versión 3",
  "Free Software Foundation",
  "Condiciones de licencia del componente del caso",
  "https://www.gnu.org/licenses/gpl-3.0.en.html",
);
export const privacyRuling = reference(
  "Autodeterminación informativa y protección de datos personales",
  "Suprema Corte de Justicia de la Nación",
  "México",
  "https://sjf2.scjn.gob.mx/detalle/ejecutoria/32370",
)("Ejecutoria 32370, párrafos 101 a 104");
export const acm = reference(
  "Código de Ética y Conducta Profesional (2018)",
  "Association for Computing Machinery",
  "Código profesional internacional",
  "https://www.acm.org/binaries/content/assets/about/acm-code-of-ethics-booklet.pdf",
);
export const constitution = reference(
  "Constitución Política de los Estados Unidos Mexicanos",
  chamber,
  "México",
  "https://www.diputados.gob.mx/LeyesBiblio/pdf/CPEUM.pdf",
);
export const industrial = reference(
  "Ley Federal de Protección a la Propiedad Industrial",
  chamber,
  "México",
  "https://www.diputados.gob.mx/LeyesBiblio/pdf/LFPPI.pdf",
);
export const copyright = reference(
  "Ley Federal del Derecho de Autor",
  chamber,
  "México",
  "https://www.diputados.gob.mx/LeyesBiblio/pdf/LFDA.pdf",
);
export const dataLaw = reference(
  privateDataLaw.title,
  chamber,
  "México",
  privateDataLaw.url.split("#")[0],
);
export const informationRuling = reference(
  "Acceso a la información. Su naturaleza como garantías individual y social",
  "SCJN, Pleno",
  "México",
  "https://sjf2.scjn.gob.mx/detalle/tesis/169574",
)("Registro 169574 · P./J. 54/2008");
export const petitionRuling = reference(
  "Derecho de petición y ponderación del breve término",
  "Semanario Judicial de la Federación, Pleno Regional en Materias Administrativa y Civil de la Región Centro-Sur",
  "México",
  "https://sjf2.scjn.gob.mx/detalle/tesis/2031160",
)("Registro 2031160 · jurisprudencia");
