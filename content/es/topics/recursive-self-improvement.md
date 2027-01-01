---
title: "Automejora recursiva (RSI)"
id: recursive-self-improvement
type: topic
author: "FRC"
date: 2027-01-01
status: published
perspective: both
lang: es
translationStatus: ai-translated
tags: [recursive-self-improvement, ia, multi-agent-systems, verificación, open-systems]
abstract: "Un mapa bibliográfico de la automejora recursiva con una lectura FRC de baño abierto: qué fundamenta la prueba de aceptación, cuánto cuesta el bucle y qué olvida. Es una lente de diagnóstico y gobernanza, no una teoría de la IA."
question: "¿Qué impide que un sistema que se mejora a sí mismo se limite a darse la razón?"
short_answer: "67 artículos de arXiv verificados · 7 grupos · Lente FRC de baño abierto. Un bucle de automejora necesita una prueba de aceptación que no pueda reescribir a voluntad, basada en señal que no haya generado, con costes y rechazos registrados."
answers:
  - lens: "frc"
    by: "FRC"
    role: "Lente de diagnóstico y gobernanza"
    stance: "status-labeled"
    answer: "Preguntas para cualquier bucle de RSI: qué señal externa consume la prueba de aceptación, quién puede editarla, cuánto cuesta cada mejora aceptada y dónde quedan los rechazos. Son preguntas de gobernanza; los resultados termodinámicos de FRC no demuestran afirmaciones sobre la IA."
---

# Automejora recursiva: la lente del baño abierto

Un sistema se mejora recursivamente cuando cambia el procedimiento que produce su siguiente mejora. La lectura FRC pregunta: **¿de dónde viene la señal que acepta un cambio?** Llamamos *baño* a una fuente externa de esa señal.

**Alcance.** Es una lente de diagnóstico y gobernanza. Según la regla de dirección de la evidencia de [FRC 700.000 §3](/en/papers/FRC-700-000), los resultados establecidos de forma independiente pueden restringir una interpretación FRC, pero la interpretación no puede suplir evidencia ausente. Nada aquí afirma que la termodinámica demuestre una teoría de la IA, y el valor de von Mises $C \approx 0.6218$ **no** es un umbral universal. Los vínculos entre artículos externos y registros FRC son nuestra lectura editorial.

## Bucle cerrado y bucle de baño abierto

![Bucle cerrado de autocalificación frente a un bucle abierto anclado en verificadores (diagrama en inglés)](/media/topics/rsi-open-bath-loop.svg)

## Cinco modos de fallo estructurales

### 1. Muerte por cristalización en caja cerrada y espejismo de Goodhart

Entrenar con datos generados por modelos puede borrar las colas de la distribución original: el [colapso de modelo](https://arxiv.org/abs/2305.17493). Una [auditoría de 20 benchmarks de agentes](https://arxiv.org/abs/2612.39507) halló que elegir el mejor de 32 intentos subía la tasa oficial de un modelo del 68% al 97%, mientras la exactitud según un oráculo de referencia pasaba del 21% al 25%. [FRC 650.004](/en/papers/FRC-650-004) estudia en un benchmark sintético el bloqueo por eco en enjambres; allí la seguridad ordinaria gana la comparación de sandbox y la coherencia solo añade un detector estrecho.

### 2. El baño del verificador externo

La [máquina de Gödel](https://arxiv.org/abs/cs/0309048) solo se reescribe tras demostrar la utilidad del cambio, con una garantía relativa a sus axiomas. Un [estudio controlado](https://arxiv.org/abs/2412.02674) halla que la automejora depende en gran medida de la brecha entre generar y verificar. [AlphaEvolve](https://arxiv.org/abs/2506.13131) itera con la respuesta de evaluadores. La relación con [FRC 566.030](/en/papers/FRC-566-030) y [FRC 650.005](/en/papers/FRC-650-005) es una analogía: ninguno demuestra nada sobre verificadores de IA.

### 3. Plasticidad de la memoria, sueño y transferencia negativa

Los agentes persistentes acumulan deriva y errores; un artículo sostiene, como predicción falsable, que [los agentes necesitan dormir](https://arxiv.org/abs/2611.02216). Recordar por qué se hicieron los cambios puede ayudar ([memoria de automejora](https://arxiv.org/abs/2611.18856)). La transferencia no es automática: la primera repetición ciega de [Mumega 300.001](https://zenodo.org/records/25851505), un solo caso con una ficha fuera de dominio, obtuvo 0/15 aciertos estrictos en todos los brazos.

### 4. El impuesto de la RSI y el techo de segundo orden

En un estudio, una [línea base de notas acotadas igualó o superó](https://arxiv.org/abs/2611.13524) a tres métodos de RSI, y la verificación supuso el 74,8–93,6% del coste en tokens de automejora. Además, [los editores automodificados no produjeron sistemáticamente mejores ediciones](https://arxiv.org/abs/2612.06167). Un modelo matemático del [descubrimiento recursivo](https://arxiv.org/abs/2605.15219) muestra que la verificación imperfecta puede acumular artefactos inválidos. El baño abierto no es gratis; [FRC 650.004](/en/papers/FRC-650-004) modela un triaje barato, con ahorros modelados, no medidos en producción.

### 5. Vivacidad, compuertas de dos ritmos y sincronización de enjambres

[Cadence](https://arxiv.org/abs/2612.46053) deja el examen y la regla de promoción fuera del alcance de edición; [Multivac-RSI](https://arxiv.org/abs/2612.39353) usa una compuerta unificada; [los agentes LLM pueden sincronizar cuándo actúan](https://arxiv.org/abs/2612.46851). [FRC 841.100](/en/papers/FRC-841-100) registra que su regulación de ritmo pierde frente al backoff con coordinador degradado, y [FRC 841.101](/en/papers/FRC-841-101) muestra que la admisión no garantizó la vivacidad.

## Lista de comprobación

- La prueba de aceptación lee una señal que el proponente no generó.
- El proponente no puede editar la prueba, el conjunto reservado ni la regla de promoción.
- El coste de verificación se descuenta de la ganancia medida.
- Los rechazos y resultados negativos se conservan y la memoria se poda.
- Los bloqueos se detectan aparte de las respuestas erróneas.

Consulte el [Registro de Falsaciones](/es/falsifications) y el [mapa en JSON](/rsi-literature-map.json). Los títulos y notas del atlas están en inglés.
