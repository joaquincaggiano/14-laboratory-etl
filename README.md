# Laboratorio 14: Pipeline ETL

Pipeline en TypeScript que lee PDFs, páginas HTML y tickets de soporte de Vitalcore (nutrición deportiva), los convierte en documentos canónicos en Markdown y los guarde en Postgres. Se puede ejecutar tantas veces como haga falta sin duplicar documentos.

## Cómo ejecutarlo

Requisitos: Node.js y Docker.

Crea un archivo `.env` en la raíz:

```env
DATABASE_URL=postgresql://rag:rag@localhost:5433/rag
```

```bash
npm ci
docker compose up -d    # Postgres en el puerto 5433
npm run pipeline        # crea la tabla, procesa fuentes.json y genera informe.json y exportados/
npm run typecheck       # comprobación de tipos
docker compose down     # al terminar
```

Para ver los documentos cargados:

```bash
docker compose exec db psql -U rag -d rag -c "SELECT id, source, title FROM canonical_documents ORDER BY id"
```

## Cómo está organizado

```
fuentes/          3 PDFs, 3 páginas HTML, tickets.json y el fichero trampa
fuentes.json      inventario de fuentes (id, tipo, ruta, allowedGroups)
src/
├── app.ts        runPipeline: extract → bronze → transform → load
├── types/        CanonicalDocument, Source, Connector e informe
├── connectors/   un conector por tipo de fuente (patrón Strategy)
├── helpers/      validación de PDF, enmascarado, conversión a Markdown y bronze
└── db/           esquema.sql, cliente pg y upsert
bronze/           copias en bruto con la fecha de lectura (se crea al ejecutar)
informe.json      informe de la última ejecución
exportados/       un documento canónico de cada tipo en Markdown (se genera al ejecutar)
```

## Decisiones

- **Strategy:** `pdfConnector`, `webConnector` y `ticketConnector` comparten la interfaz `extract()` / `transform()`. El pipeline elige el conector en un mapa y no sabe cómo se procesa cada tipo.
- **Tickets:** cada ticket tiene su propia entrada en `fuentes.json`, con su `id`, aunque todos estén en el mismo fichero.
- **Enmascarado:** son clientes los autores que no pertenecen a "Soporte Vitalcore". Se sustituye el nombre completo y también el nombre o el apellido sueltos por `[cliente]`, y los teléfonos por `[teléfono]`.
- **PDF a Markdown:** el texto se extrae con `unpdf`. Los títulos, listas y párrafos se deducen del tamaño de letra y la posición, por lo que no cubre tablas ni columnas.
- **HTML a Markdown:** se usa `turndown`.
- `updatedAt`**:** en los tickets sale del propio ticket; en PDF y HTML, de la fecha de modificación del fichero.
- **Datos personales:** `bronze/` guarda los tickets sin enmascarar, así que no se sube al repositorio ni se incluye en el zip.

## Resultado de las pruebas

`fuentes.json` tiene 12 fuentes: 11 válidas y el fichero trampa.

### 1. Dos ejecuciones seguidas

| Ejecución | Documentos en `canonical_documents` |
|---|---|
| Primera | 11 |
| Segunda | 11 |

El upsert por `id` actualiza los documentos existentes en lugar de insertar otros.

### 2. El fichero trampa

`catalogo-2026.pdf` es un `.txt` renombrado. Falla en la fase `extract` y las otras 11 fuentes se cargan igualmente:

```json
{
  "id": "pdf-catalogo-2026",
  "phase": "extract",
  "message": "El fichero no es un PDF: no empieza por %PDF-"
}
```

### 3. Renombrar un PDF

Se renombró `fuentes/politica-devoluciones.pdf` a `fuentes/renombrado.pdf`, se cambió la ruta en `fuentes.json` y se volvió a ejecutar.

| | Documentos | `source` de `pdf-devoluciones` |
|---|---|---|
| Antes | 11 | `fuentes/politica-devoluciones.pdf` |
| Después | 11 | `fuentes/renombrado.pdf` |

No aparece un documento nuevo porque el `id` sale de `fuentes.json`, no del nombre del fichero.
