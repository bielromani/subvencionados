# Informe del nicho: subvenciones públicas para música en España

Generado el 2026-12-07 con `npm run informe` a partir de `datos/bdns/`. Fuente: Base de
Datos Nacional de Subvenciones (BDNS). Las convocatorias se clasifican por reglas (ver
`server/src/clasificacion/musica.ts`); la precisión medida está en `docs/evaluacion-clasificador.md`.

## Resumen

- Periodo cubierto: 2014-01-15 a 2026-12-07.
- Convocatorias de música: **16.769**; compatibles con jazz, clásica u ópera: **12.102**
  (2.602 concursos y 9.500 concesiones directas o nominativas).
- Importe concedido registrado en las compatibles: **874.980.172 €**
  (526.180.668 € en concursos y 348.799.505 € en concesiones directas). Concesiones registradas desde 2022-01-01: la BDNS solo publica las de los últimos cuatro años.
- Sin contar formación (escuelas de música, conservatorios, becas), que no es para el promotor: 10.218 convocatorias y 656.720.976 € concedidos.
- Mencionan expresamente el estilo: jazz 434, clásica 3.318, ópera y lírica 437. El resto son ayudas de música en general.
- Concursos con el plazo abierto hoy: **9**; por abrir: **10**.
- Convocatorias que se repiten año tras año (series): 1.939; previstas en los próximos 3 meses según su
  historial (estimación): 337.
- Concursos generales de cultura (desde 2023) en los que un concierto puede encajar: 1.362.

## Por año (compatibles con jazz, clásica u ópera)

| Año | Convocatorias | Concursos | Directas | Presupuesto declarado | Concedido registrado |
|---|---:|---:|---:|---:|---:|
| 2014 | 5 | 0 | 5 | 153.999 € | 0 € |
| 2015 | 5 | 0 | 5 | 111.200 € | 0 € |
| 2016 | 530 | 122 | 408 | 52.746.106 € | 0 € |
| 2017 | 840 | 176 | 664 | 103.475.150 € | 385 € |
| 2018 | 983 | 170 | 813 | 112.241.500 € | 678.437 € |
| 2019 | 1.079 | 179 | 900 | 135.719.698 € | 155.000 € |
| 2020 | 874 | 194 | 680 | 201.428.082 € | 54.487 € |
| 2021 | 1.063 | 235 | 828 | 197.276.470 € | 46.123.412 € |
| 2022 | 1.156 | 267 | 889 | 187.813.713 € | 163.103.625 € |
| 2023 | 1.337 | 308 | 1.029 | 194.535.516 € | 164.137.166 € |
| 2024 | 1.405 | 329 | 1.076 | 219.492.455 € | 191.026.791 € |
| 2025 | 1.469 | 316 | 1.153 | 258.694.941 € | 216.539.310 € |
| 2026 (en curso) | 1.356 | 306 | 1.050 | 198.997.991 € | 93.161.559 € |

El concedido de los años recientes crece con el tiempo: las concesiones se registran meses después de la convocatoria.

## Qué financian (compatibles)

| Actividad | Convocatorias | Concursos | Concedido registrado |
|---|---:|---:|---:|
| Sin especificar | 7.791 | 714 | 369.225.577 € |
| Formación (escuelas, conservatorios, becas) | 1.884 | 1.028 | 218.259.196 € |
| Festivales, ciclos y programación | 1.792 | 589 | 200.285.063 € |
| Producción y creación | 613 | 522 | 144.012.190 € |
| Internacionalización | 500 | 218 | 64.534.039 € |
| Equipamiento e inversiones | 408 | 197 | 65.975.615 € |
| Giras y circulación | 268 | 224 | 80.828.558 € |
| Grabación | 192 | 170 | 21.039.748 € |
| Composición y encargos | 102 | 88 | 47.226.891 € |

Una convocatoria puede financiar varias actividades. La formación (escuelas de música y conservatorios) concentra
importes altos pero no es una oportunidad para el promotor.

## Por comunidad autónoma

| Ámbito | Convocatorias | Concursos | Concedido registrado |
|---|---:|---:|---:|
| Cataluña | 2.658 | 524 | 292.051.240 € |
| Comunitat Valenciana | 2.342 | 492 | 146.764.469 € |
| Canarias | 937 | 85 | 79.442.644 € |
| Andalucía | 836 | 125 | 35.360.722 € |
| Galicia | 779 | 210 | 32.840.485 € |
| Castilla y León | 566 | 110 | 9.444.100 € |
| Castilla-La Mancha | 563 | 67 | 9.835.494 € |
| País Vasco | 535 | 132 | 35.518.280 € |
| Aragón | 467 | 124 | 7.826.711 € |
| Sin restricción territorial | 382 | 128 | 94.476.855 € |
| Región de Murcia | 358 | 38 | 14.327.870 € |
| Illes Balears | 326 | 97 | 18.951.084 € |
| Principado de Asturias | 292 | 76 | 30.221.590 € |
| Extremadura | 290 | 73 | 15.949.244 € |
| Comunidad de Madrid | 262 | 109 | 20.935.822 € |
| Comunidad Foral de Navarra | 240 | 118 | 26.613.853 € |
| La Rioja | 130 | 23 | 1.381.199 € |
| Cantabria | 125 | 59 | 1.915.318 € |
| Ceuta | 44 | 12 | 354.792 € |
| Melilla | 13 | 4 | 768.400 € |

## Por administración

| Administración | Convocatorias | Concursos | Concedido registrado |
|---|---:|---:|---:|
| local | 10.126 | 1.761 | 295.535.700 € |
| autonomica | 1.693 | 751 | 487.790.393 € |
| estatal | 199 | 36 | 91.323.440 € |
| otra | 84 | 54 | 330.639 € |

## Quién puede pedir los concursos

| Beneficiarios admitidos | Concursos |
|---|---:|
| Autónomos y empresas | 671 |
| Asociaciones y fundaciones | 1.153 |
| Personas físicas (músicos: premios, concursos, becas) | 994 |
| Ayuntamientos y entidades locales | 247 |

Un concurso puede admitir varios tipos de beneficiario.

## Importes típicos

- Mediana del presupuesto declarado de los concursos: 50.000 €.
- Mediana de lo concedido a una entidad en una convocatoria: 5.880 €.

## Mes en que abren los concursos

| Mes | Concursos |
|---|---:|
| enero | 91 |
| febrero | 113 |
| marzo | 199 |
| abril | 155 |
| mayo | 120 |
| junio | 123 |
| julio | 93 |
| agosto | 50 |
| septiembre | 106 |
| octubre | 80 |
| noviembre | 40 |
| diciembre | 42 |

## Organismos que más han concedido

| Organismo | Entidad | Convocatorias | Años | Concedido registrado |
|---|---|---:|---|---:|
| SECRETARÍA AUTONÓMICA DE EDUCACIÓN | COMUNITAT VALENCIANA | 54 | 2016-2026 | 85.056.120 € |
| INSTITUTO NACIONAL DE LAS ARTES ESCÉNICAS Y DE LA MÚSICA | MINISTERIO DE CULTURA | 100 | 2014-2025 | 75.009.017 € |
| INSTITUT CATALÀ DE LES EMPRESES CULTURALS (ICEC) | CATALUÑA | 206 | 2016-2026 | 71.776.994 € |
| OFICINA DE SUPORT A LA INICIATIVA CULTURAL | CATALUÑA | 121 | 2018-2026 | 68.183.771 € |
| DEPARTAMENT D'EDUCACIÓ I FORMACIÓ PROFESSIONAL | CATALUÑA | 34 | 2017-2026 | 66.506.097 € |
| CABILDO INSULAR DE GRAN CANARIA | CABILDO INSULAR DE GRAN CANARIA | 356 | 2016-2026 | 46.688.300 € |
| DEPARTAMENT DE CULTURA | CATALUÑA | 38 | 2017-2026 | 42.119.713 € |
| DEPARTAMENTO DE EDUCACION | COMUNIDAD FORAL DE NAVARRA | 27 | 2016-2026 | 18.869.370 € |
| FUNDACIÓN MUNICIPAL DE CULTURA | OVIEDO | 26 | 2016-2026 | 18.325.000 € |
| DIPUTACIÓN PROVINCIAL DE CORUÑA, A | DIPUTACIÓN PROV. DE A CORUÑA | 77 | 2016-2026 | 17.241.607 € |
| DIPUTACIÓN PROVINCIAL DE VALENCIA | DIPUTACIÓN PROV. DE VALENCIA | 81 | 2016-2026 | 16.997.666 € |
| AYUNTAMIENTO DE BILBAO | BILBAO | 82 | 2017-2026 | 16.557.257 € |
| CONSEJERÍA DE CULTURA Y DEPORTE | ANDALUCÍA | 18 | 2021-2026 | 14.799.875 € |
| DIPUTACIÓN PROVINCIAL DE TARRAGONA | DIPUTACIÓN PROV. DE TARRAGONA | 93 | 2016-2026 | 14.595.216 € |
| CABILDO INSULAR DE TENERIFE | CABILDO INSULAR DE TENERIFE | 72 | 2016-2026 | 13.304.717 € |
| DIPUTACIÓN PROVINCIAL DE ALACANT/ALICANTE | DIPUTACIÓN PROV. DE ALICANTE | 98 | 2016-2026 | 12.785.901 € |
| SECRETARÍA GENERAL DE CULTURA | EXTREMADURA | 74 | 2020-2026 | 11.878.296 € |
| ÁREA DE GOBIERNO DE CULTURA, TURISMO Y DEPORTE | MADRID | 4 | 2021-2025 | 9.507.976 € |
| CONSEJERÍA DE CULTURA, TURISMO Y DEPORTE | COMUNIDAD DE MADRID | 34 | 2016-2026 | 9.266.967 € |
| INSTITUT VALENCIÀ DE CULTURA (IVC) | COMUNITAT VALENCIANA | 46 | 2018-2026 | 7.889.904 € |
