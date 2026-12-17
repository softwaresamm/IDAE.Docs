---
title: "Utilitario Reporte Técnico v4.6.0"
description: "Novedades y correcciones de Utilitario Reporte Técnico versión 4.6.0."
authors: [equipo-idae]
tags: [util-reporte-tecnico, release]
date: 2026-12-16
slug: util-reporte-tecnico-v4-6-0
---

La versión **4.6.0** del Utilitario de Reporte Técnico muestra los repuestos planeados de la OT, agrega observaciones a los repuestos sugeridos y exige recomendaciones, compromisos y repuestos según la configuración del servicio.

<!-- truncate -->

## Novedades
- Se agregó el campo de observaciones y se filtra la clasificación según el tipo de documento en los repuestos sugeridos. ([SO-2222](https://softwaresamm.atlassian.net/browse/SO-2222))
- Se muestran los repuestos planeados de la OT en el utilitario de reporte técnico. ([SO-2178](https://softwaresamm.atlassian.net/browse/SO-2178))
- Se respeta la obligatoriedad de recomendaciones, compromisos y repuestos definida en los servicios de reporte. ([SO-2295](https://softwaresamm.atlassian.net/browse/SO-2295))
- Se exigen recomendaciones, compromisos, repuestos y checklist según la configuración del servicio. ([SO-2296](https://softwaresamm.atlassian.net/browse/SO-2296))

## Correcciones
- Se corrigió la duración enviada al cambiar la fecha cuando no hay actividades habilitadas. ([SO-2244](https://softwaresamm.atlassian.net/browse/SO-2244))

## Versiones requeridas
| Componente | Versión mínima |
| ---------- | -------------- |
| SAMMAPI | 1.2.38.0 |

## Documentación
- [Mostrar Repuestos Planeados de la OT en el Utilitario de Reporte Técnico](/docs/app-tecnicos/preloading-of-spare-parts-from-work-order) (SO-2178)
- [Obligatoriedad de Recomendaciones, Compromisos y Repuestos Ejecutados](/docs/app-tecnicos/required-report-sections) (SO-2295)
- [Obligatoriedad de Recomendaciones, Compromisos, Repuestos y Lista de Chequeo](/docs/util-reportetecnico/required-report-sections) (SO-2295, SO-2296)
- [Agregar Campo de Observaciones y Filtrar Clasificación según Tipo de Documento en Repuestos Sugeridos](/docs/util-reportetecnico/suggested-parts-notes-classification) (SO-2222)

## Referencias
- [SO-2222: Repuestos sugeridos](https://softwaresamm.atlassian.net/browse/SO-2222)
- [SO-2178: Repuestos planeados de la OT](https://softwaresamm.atlassian.net/browse/SO-2178)
- [SO-2295: Obligatoriedad en servicios de reporte](https://softwaresamm.atlassian.net/browse/SO-2295)
- [SO-2296: Exigir campos según configuración](https://softwaresamm.atlassian.net/browse/SO-2296)
- [SO-2244: Duración al cambiar la fecha](https://softwaresamm.atlassian.net/browse/SO-2244)
