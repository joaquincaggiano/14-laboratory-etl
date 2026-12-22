# Enunciado

**Objetivo:** construir un pipeline ETL que lea PDFs, páginas HTML y tickets de soporte, los convierta en documentos canónicos en Markdown y los guarde en Postgres, de forma que se pueda ejecutar tantas veces como haga falta sin duplicar nada.

Programa en Python o TypeScript, a mano o con ayuda de una IA: lo importante es que entiendas el concepto y cómo funciona. Las funciones van en inglés (`run_pipeline` en Python, `runPipeline` en TypeScript).

---

## Actividades a realizar

### Preparación

Crear una carpeta `laboratorio-etl` con este `compose.yaml` y levantarlo con `docker compose up -d`:

```yaml
services:
  db:
    image: pgvector/pgvector:pg16
    environment:
      POSTGRES_USER: rag
      POSTGRES_PASSWORD: rag
      POSTGRES_DB: rag
    ports:
      - "5433:5432"
```

Crear un `.env` con la conexión:

```env
DATABASE_URL=postgresql://rag:rag@localhost:5433/rag
```

Instalar un cliente de Postgres (`psycopg` en Python, `pg` en TypeScript) y una librería para leer PDFs: Docling o PyPDF en Python; unpdf o pdf-parse en TypeScript.

### Las fuentes

Inventa una empresa (una tienda de bicis, una academia, una clínica...) y crea una carpeta `fuentes/` con:

- 3 PDFs con políticas o manuales, con títulos y secciones. Puedes escribirlos en un editor y exportarlos a PDF.
- 3 páginas HTML con artículos de ayuda, con `<h1>`, `<h2>`, párrafos y alguna lista.
- Un `tickets.json` con 5 tickets, cada uno con `id`, `product`, `status`, `updatedAt` y una lista de `messages` con `author` y `text`. En los mensajes, los clientes escriben su nombre y su teléfono.
- Un fichero trampa: un `.txt` renombrado a `.pdf`.

Junto a la carpeta, un `fuentes.json` que liste cada fuente con un `id` estable, su tipo (`pdf`, `web` o `ticket`), su ruta y sus `allowedGroups` (por ejemplo `["empleados"]` o `["directivos"]`). Es el inventario de fuentes: el `id` sale de aquí, no del nombre del fichero.

### Lo que tiene que hacer tu código

- **El documento canónico:** un tipo `CanonicalDocument` con `id`, `source`, `title`, `text` (en Markdown), `updatedAt` y `allowedGroups`.
- **Un conector por tipo de fuente:** `pdfConnector`, `webConnector` y `ticketConnector`, todos con la misma interfaz: `extract()` lee la fuente y `transform()` devuelve un `CanonicalDocument`. El pipeline principal no sabe de qué tipo es cada fuente.
- **Validación del formato:** el conector de PDF comprueba que el fichero empieza por `%PDF-` antes de pasarlo al parser.
- **Tickets:** un ticket completo, con todos sus mensajes, es un único documento canónico. En `transform()` se sustituyen el nombre del cliente por `[cliente]` y los teléfonos por `[teléfono]`.
- **Bronce y plata:** antes de transformar, se guarda una copia en bruto en `bronze/` con la fecha de lectura. Los documentos canónicos se guardan en una tabla `canonical_documents` de Postgres (`esquema.sql`, con `IF NOT EXISTS`).
- **Idempotencia:** la carga hace un upsert por `id` (`INSERT ... ON CONFLICT (id) DO UPDATE`). Ejecutar el pipeline dos veces deja los mismos documentos.
- **El pipeline:** `runPipeline(fuentes)` procesa cada fuente y devuelve un informe con los documentos cargados y los errores, cada error con el `id` de la fuente, la fase en la que falló (`extract`, `transform` o `load`) y el mensaje. Un fallo no detiene las demás fuentes.

### Las pruebas

Documenta en el README el resultado de estas tres pruebas:

1. **Dos ejecuciones seguidas:** cuántos documentos hay en `canonical_documents` después de cada una.
2. **El fichero trampa:** en qué fase falla, y que las demás fuentes se cargan igualmente.
3. **Renombrar un PDF:** cambia el nombre de un fichero y su ruta en `fuentes.json`, vuelve a ejecutar y comprueba que no aparece un documento nuevo.

#### Tres pistas:

> - Si el Markdown de un PDF sale con las palabras pegadas o las columnas mezcladas, no es un fallo tuyo: el PDF guarda posiciones, no estructura. Prueba otra librería antes de pelearte con regex.
> - El HTML es más fácil: cada etiqueta tiene su equivalente en Markdown (`<h1>` → `#`, `<li>` → `-`).
> - Para enmascarar el nombre, lo tienes en el campo `author` del mensaje: no hace falta un modelo para encontrarlo.

---

## 📦 Entregable

El estudiante deberá enviar un archivo `.zip` que contenga:

- 💻 El código fuente, la carpeta `fuentes/`, `fuentes.json`, `esquema.sql`, `compose.yaml` y un README breve con cómo ejecutar el pipeline y el resultado de las tres pruebas.
- 📊 El informe de una ejecución (`informe.json`) y un documento canónico de cada tipo exportado en Markdown.

## 🔒 Buenas prácticas

- No incluir el `.env` ni las carpetas de dependencias (`.venv`, `node_modules`) en el `.zip`.
- Los datos de los tickets tienen que ser inventados: no uses correos ni tickets reales.
- Apagar el contenedor al terminar con `docker compose down`.
