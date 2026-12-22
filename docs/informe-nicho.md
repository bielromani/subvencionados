# Informe del nicho: subvenciones públicas para música en España

Generado el 2026-12-22 con `npm run informe` a partir de `datos/bdns/`. Fuente: Base de
Datos Nacional de Subvenciones (BDNS). Las convocatorias se clasifican por reglas (ver
`server/src/clasificacion/musica.ts`); la precisión medida está en `docs/evaluacion-clasificador.md`.

## Resumen

- Periodo cubierto: 2014-01-15 a 2026-12-21.
- Convocatorias de música: **16.846**; compatibles con jazz, clásica u ópera: **12.158**
  (2.609 concursos y 9.549 concesiones directas o nominativas).
- Importe concedido registrado en las compatibles: **887.379.236 €**
  (526.244.460 € en concursos y 361.134.776 € en concesiones directas). Concesiones registradas desde 2022-01-01: la BDNS solo publica las de los últimos cuatro años.
- Sin contar formación (escuelas de música, conservatorios, becas), que no es para el promotor: 10.264 convocatorias y 660.002.608 € concedidos.
- Mencionan expresamente el estilo: jazz 436, clásica 3.336, ópera y lírica 438. El resto son ayudas de música en general.
- Concursos con el plazo abierto hoy: **5**; por abrir: **14**.
- Convocatorias que se repiten año tras año (series): 1.944; previstas en los próximos 3 meses según su
  historial (estimación): 345.
- Concursos generales de cultura (desde 2023) en los que un concierto puede encajar: 1.370.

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
| 2026 (en curso) | 1.412 | 313 | 1.099 | 212.694.666 € | 105.560.623 € |

El concedido de los años recientes crece con el tiempo: las concesiones se registran meses después de la convocatoria.

## Qué financian (compatibles)

| Actividad | Convocatorias | Concursos | Concedido registrado |
|---|---:|---:|---:|
| Sin especificar | 7.831 | 714 | 369.599.412 € |
| Formación (escuelas, conservatorios, becas) | 1.894 | 1.033 | 227.376.628 € |
| Festivales, ciclos y programación | 1.799 | 592 | 203.192.859 € |
| Producción y creación | 615 | 524 | 144.066.982 € |
| Internacionalización | 502 | 220 | 64.534.039 € |
| Equipamiento e inversiones | 409 | 198 | 66.030.407 € |
| Giras y circulación | 269 | 225 | 80.828.558 € |
| Grabación | 193 | 171 | 21.039.748 € |
| Composición y encargos | 103 | 89 | 47.226.891 € |

Una convocatoria puede financiar varias actividades. La formación (escuelas de música y conservatorios) concentra
importes altos pero no es una oportunidad para el promotor.

## Por comunidad autónoma

| Ámbito | Convocatorias | Concursos | Concedido registrado |
|---|---:|---:|---:|
| Cataluña | 2.670 | 527 | 292.174.581 € |
| Comunitat Valenciana | 2.353 | 492 | 155.805.343 € |
| Canarias | 938 | 85 | 79.497.436 € |
| Andalucía | 843 | 125 | 35.524.253 € |
| Galicia | 781 | 210 | 32.856.485 € |
| Castilla y León | 568 | 110 | 9.449.100 € |
| Castilla-La Mancha | 566 | 67 | 9.845.195 € |
| País Vasco | 539 | 133 | 35.665.632 € |
| Aragón | 468 | 124 | 7.836.711 € |
| Sin restricción territorial | 385 | 128 | 94.535.855 € |
| Región de Murcia | 362 | 39 | 17.083.345 € |
| Illes Balears | 326 | 97 | 18.960.084 € |
| Principado de Asturias | 295 | 78 | 30.221.590 € |
| Extremadura | 290 | 73 | 15.949.244 € |
| Comunidad de Madrid | 262 | 109 | 20.935.822 € |
| Comunidad Foral de Navarra | 241 | 118 | 26.613.853 € |
| La Rioja | 131 | 23 | 1.386.197 € |
| Cantabria | 125 | 59 | 1.915.318 € |
| Ceuta | 45 | 12 | 354.792 € |
| Melilla | 13 | 4 | 768.400 € |

## Por administración

| Administración | Convocatorias | Concursos | Concedido registrado |
|---|---:|---:|---:|
| local | 10.174 | 1.765 | 296.177.283 € |
| autonomica | 1.700 | 754 | 499.497.873 € |
| estatal | 200 | 36 | 91.373.440 € |
| otra | 84 | 54 | 330.639 € |

## Quién puede pedir los concursos

| Beneficiarios admitidos | Concursos |
|---|---:|
| Autónomos y empresas | 673 |
| Asociaciones y fundaciones | 1.155 |
| Personas físicas (músicos: premios, concursos, becas) | 999 |
| Ayuntamientos y entidades locales | 248 |

Un concurso puede admitir varios tipos de beneficiario.

## Importes típicos

- Mediana del presupuesto declarado de los concursos: 50.000 €.
- Mediana de lo concedido a una entidad en una convocatoria: 5.893 €.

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
| CABILDO INSULAR DE TENERIFE | CABILDO INSULAR DE TENERIFE | 72 | 2016-2026 | 13.359.509 € |
| DIPUTACIÓN PROVINCIAL DE ALACANT/ALICANTE | DIPUTACIÓN PROV. DE ALICANTE | 98 | 2016-2026 | 12.785.901 € |
| SECRETARÍA GENERAL DE CULTURA | EXTREMADURA | 74 | 2020-2026 | 11.878.296 € |
| ÁREA DE GOBIERNO DE CULTURA, TURISMO Y DEPORTE | MADRID | 4 | 2021-2025 | 9.507.976 € |
| CONSEJERÍA DE CULTURA, TURISMO Y DEPORTE | COMUNIDAD DE MADRID | 34 | 2016-2026 | 9.266.967 € |
| SECRETARÍA AUTONÓMICA DE POLÍTICA INSTITUCIONAL Y COHESIÓN TERRITORIAL | COMUNITAT VALENCIANA | 1 | 2026 | 8.933.005 € |
