# 0005: La IA propone, una persona decide

**Estado:** vigente.

**Contexto.** El asistente del panel (`src/lib/ai.ts`, API de Anthropic) ahorra trabajo al moderar: lee el sitio de un proyecto y arma la ficha, y traduce las descripciones al inglés. Pero se equivoca, y lo que publica el sitio tiene que estar chequeado.

**Decisión.** La IA solo propone. Nada se publica sin que lo apruebe quien modera. Al modelo no se le manda el mail ni el nombre de quien sumó el proyecto: solo lo que está en el panel. Si la traducción falla, el proyecto se publica igual, sin ella.

**Consecuencias.** Si algún día se le mandan datos nuevos al modelo, hay que actualizar el texto legal (es y en). Antes de cambiar el modelo o las opciones, consultar la documentación vigente: no copiar lo que se usó en otro proyecto.
