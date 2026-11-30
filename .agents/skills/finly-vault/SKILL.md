---
name: finly-vault
description: "Use when starting or finishing work in the Finly mobile app, or looking up its architecture, financial rules, decisions, risks, or backlog in the Obsidian vault."
---

# Finly Vault

La carpeta privada de Finly en Obsidian guarda la documentación viva del proyecto. No se publica en la web. Las convenciones y plantillas compartidas están en `_system/agents/CONVENTIONS.md` y `_system/templates/`, relativas a la raíz del vault.

**Ruta de Finly:** `%USERPROFILE%\Desktop\Repositorios\instancias\Legalmente_documentation\vault\private\finly`.
Antes de escribir, resuelve y verifica esa ruta. Si no existe o no tienes permiso de escritura, informa del bloqueo y no uses otra carpeta del vault como alternativa. Solo inicializa la carpeta si el usuario lo ha pedido y tienes autorización de escritura. Empieza por `00-home/finly-home.md` si existe.

## 1. Al empezar una tarea: LEER

1. Busca la nota de área del tema (`01-areas/`) y lee su «Estado actual», decisiones, pendientes y riesgos enlazados.
2. Si la tarea toca dinero, tasas, bloqueo local, persistencia, respaldos o borrado de datos, lee también los riesgos relacionados que existan.
3. Si una nota dice `verified: false`, trátala como una pista, no como un hecho: compruébala en el código antes de apoyarte en ella.
4. Si el código contradice una nota, no la ignores: sigue el código y registra la discrepancia (punto 3).

## 2. Mientras trabajas: DETECTAR

Identifica lo que quedó **sin hacer, pospuesto o descubierto**: errores colaterales, controles o validaciones faltantes, migraciones pendientes y decisiones del usuario.

## 3. Al terminar una tarea de código: REGISTRAR

### Se escribe sin preguntar (seguimiento)

- **Pendientes que quedaron:** una nota en `04-backlog/` (plantilla `_system/templates/backlog.md`), con `kind: pending`, `status: active`, `origin: ai`, `verified: false`, `priority` vacía, `source` con la ruta del código y `related` hacia el área. Antes de crearla, busca si ya existe una nota del mismo tema: actualízala en vez de duplicarla.
- **Estado del área:** añade una línea fechada (`AAAA-MM-DD: …`) en «Estado actual» de la nota de área afectada, con lo que cambió y dónde está en el código.
- **Pendiente completado:** en su nota pon `status: deprecated` y agrega «Hecho el AAAA-MM-DD» con la ruta del cambio. No la borres.
- **Rutas o integraciones que cambiaron:** actualiza el mapa en `05-system-map/` o la referencia en `06-reference/`, según corresponda. Una pantalla de Expo Router no es un endpoint HTTP.
- **Inventario inicial:** documenta el estado observable del código en `01-areas/`, el mapa en `05-system-map/` y las referencias en `06-reference/`. No conviertas observaciones en decisiones aprobadas ni inventes pendientes.

### Se propone antes de escribir (decisiones y riesgos)

- Una **decisión** nueva (`02-decisions/`) o un **riesgo** nuevo (`03-risks/`): muestra al usuario el texto y espera su «sí».
- Cambiar prioridades, o pasar una nota a `deprecated` por una decisión del usuario.

### Reglas al escribir

- Nombres de archivo y de propiedades en inglés `kebab-case`; contenido en español.
- Nunca secretos, valores de `.env`, claves, movimientos reales, saldos, respaldos ni otros datos personales. Los nombres de variables sí.
- `origin: ai` o `mixed` y `verified: false` para lo que no haya revisado una persona. No pongas `verified: true`.
- No rellenes `created`, `updated` ni `*_by`: lo hace el hook al hacer commit.
- `inbox/` es inmutable: no lo toques.
- Usa el prefijo `finly-` en los nombres nuevos; un enlace `[[nombre]]` debe apuntar a un nombre único del vault.
- Si el código contradice una decisión vigente, propón el reemplazo. Solo después de su aprobación, marca la decisión anterior como `deprecated` y enlaza a la nueva.

## 4. No hagas commit en el vault

Escribe solo las notas autorizadas. Deja el commit al usuario y no agregues atribución de IA.

## 5. Al cerrar, dilo en una línea

Cierra tu respuesta con una línea que diga qué notas del vault tocaste (rutas) y cuáles propones crear.
