# planAsado (Asadómetro)

Aplicación web interactiva desarrollada en **HTML, CSS y JavaScript** para planificar las compras antes de un asado y rendir o redistribuir los gastos reales entre los participantes después de comer.

## Descripción

**planAsado** resuelve dos momentos clave al organizar un asado:

1. **Antes del asado, que comprar?**
   - Estima los kilos de carne necesarios en base a la cantidad de adultos (`0,50 kg` por adulto) y niños (`0,25 kg` por niño), mostrando los kilos con coma decimal (`,`).
   - Permite cargar el precio promedio por kilo de carne en pesos (`$`) con separador de miles automático (`.`).
   - Incluye opcionales base (`chorizos/morcillas`, `leña`, `bebidas/hielo`, `pan/vegetales`) y permite agregar nuevos ítems de forma dinámica (`previa`, `postre`, `otros`) mediante `insertAdjacentHTML()`.
   - Calcula el presupuesto total estimado y el aporte teórico por adulto.

2. **Después del asado, rendición gastos!**
   - Permite indicar si **una sola persona compró todo** o detallar quién compró cada ítem de la sección anterior.
   - Si un ítem queda sin nombre asignado, se contabiliza automáticamente como **gasto común**.
   - Valida con expresiones regulares que los nombres de los adultos aportantes sean no numéricos.
   - Permite modificar valores y recalcular sin necesidad de limpiar la pantalla, manteniendo también el botón **Limpiar pantalla**.

## Vista en vivo (GitHub Pages)

Podés probar la aplicación directamente desde el navegador en:

- `https://tu-usuario.github.io/nombre-del-repositorio/` *(reemplazá por el enlace real una vez activado GitHub Pages)*

## Autor y fecha

- **Autor:** Tu Nombre
- **Materia:** Práctica Profesionalizante I — IES 9-008 Manuel Belgrano
- **Fecha:** Diciembre de 2026

## Estructura del proyecto

```text
planAsado/
├── index.html      # Estructura semántica, guía y formularios
├── styles.css      # Estilos, paleta cálida, diseño adaptable y clase .hide
├── script.js       # Lógica de cálculos, miles automáticos, DOM y validaciones
├── asado.jpg       # Imagen ilustrativa utilizada en la sección "A tener en cuenta"
└── README.md       # Documentación del proyecto
```

## Tecnologías utilizadas

- **HTML5:** estructura semántica (`<header>`, `<main>`, `<section>`, `<figure>`, `<ul>`, `<form>`, `<footer>`), campos con `<label>` asociado y atributos de validación (`required`).
- **CSS3:** hoja de estilos externa con variables en `:root`, selectores de etiqueta, clase e `id`, alineación tabular para importes y diseño adaptable para dispositivos móviles.
- **JavaScript (ES6+):** manipulación del DOM (`getElementById`, `querySelectorAll`, `insertAdjacentHTML`, `innerHTML`, `classList`), eventos con `addEventListener`, bucles `for...of`, expresiones regulares para validación y formateo automático de miles (`.`).

## Instrucciones de uso

1. Descargá o cloná este repositorio:
   ```bash
   git clone https://github.com/tu-usuario/nombre-del-repositorio.git
   ```
2. Asegurate de tener `index.html`, `styles.css`, `script.js` y `asado.jpg` en la misma carpeta.
3. Abrí el archivo `index.html` con doble clic en tu navegador favorito (o desde GitHub Pages).
4. En **Antes del asado, que comprar?**:
   - Ingresá la cantidad entera de **adultos** y **niños**.
   - Cargá el **precio por kilo de carne** (se formatea solo con punto de miles).
   - Tildá los opcionales que correspondan e ingresá sus montos, o agregá ítems extra con **Agregar ítem**.
   - Presioná **Calcular compras**.
5. En **Después del asado, rendición gastos!**:
   - Marcá si una sola persona compró todo o escribí el nombre de quien pagó cada ítem (sin números).
   - Dejá vacío el nombre en los ítems que quieras contar como **gasto común**.
   - Presioná **Calcular rendición** para ver cuánto recibe o debe poner cada participante.

## Contribuciones

Este es un proyecto académico individual. Si querés sugerir mejoras o reportar algún error, podés abrir un *issue* o enviar un *pull request* en este repositorio.