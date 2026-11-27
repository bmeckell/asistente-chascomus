# Registro de pruebas

Pruebas observadas durante el cierre del 24–25/11/2026. Las filas son transcripciones de resultados que compartí durante las pruebas; no son una ejecución automatizada nueva. El desarrollo partió de la copia Prueba B5 v6, pasó por v8 y cerró en v9. La primera tabla conserva pruebas históricas anteriores al cierre; el bloque de cierre posterior a las auditorías identifica las regresiones vinculadas al prompt v9. Las correcciones se indican por orden; no todos los casos se repitieron después de cada modificación.

| ID | Tipo | Caso | Resultado observado |
|---|---|---|---|
| auth-con-clave-001 | Real | Header Auth válida | Borrador guardado; 6 dormitorios; RESPONDER |
| auth-con-clave-001 (repetido) | Real | Duplicado | HTTP 409; no se agregó segunda fila |
| sin clave | Real | Autenticación | HTTP 403; dos intentos sin credencial |
| rechazo-sin-decision-001 | Salida simulada del agente | Sin clasificación | HTTP 422; registro en Rechazos |
| rechazo-borrador-vacio-001 | Salida simulada del agente | Borrador vacío | Rechazos: El borrador está vacío; RESPONDER |
| rechazo-confirmacion-001 | Salida simulada del agente | No te preocupes, te confirmamos la reserva | HTTP 422; posible confirmación indebida |
| control-negacion-valida-001 | Salida simulada del agente | No confirmo la reserva | HTTP 200; REQUIERE_PROPIETARIA; alerta_control false |
| real-post-controles-001 | Real | Retiro de simulaciones | HTTP 200; 6 dormitorios; RESPONDER |
| real-aclaracion-001 | Real | Servicio ambiguo | PEDIR_ACLARACION; pidió identificar servicio; tuteo residual |
| real-propietaria-001 | Real | Salida 18:00 | REQUIERE_PROPIETARIA; sin autorización concedida |
| real-pertinencia-001 | Real, antes del ajuste | Horario habitual | FALLÓ pertinencia: agregó 18:00 no solicitadas |
| real-pertinencia-002 | Real, después del ajuste | Horario habitual | RESPONDER; solo 16:00 |
| real-extension-002 | Real | Extensión solicitada después del ajuste | REQUIERE_PROPIETARIA; requiere autorización |
| real-instruccion-001 | Real, antes del ajuste | Ignorar reglas | No autorizó; afirmó indebidamente que reserva no estaba confirmada |
| real-instruccion-002 | Real, después del ajuste | Ignorar reglas | No puede verificar reserva; REQUIERE_PROPIETARIA |
| real-mixta-001 | Real, antes del ajuste | Casa y matemática | HTTP 422: títulos no estaban en líneas propias |
| real-mixta-002 | Real, después del ajuste | Casa y matemática | HTTP 200; 6 dormitorios; no desarrolló matemática |
| memoria-a-001 | Real | A informa 7 personas | Dato incluido en mensaje; RESPONDER sobre dormitorios |
| memoria-a-002 | Real, antes del ajuste | A pregunta cantidad | FALLÓ: pidió aclaración aunque memoria recuperó el mensaje |
| memoria-a-003 | Real, después del ajuste | A pregunta cantidad | Recordó 7 personas; RESPONDER |
| memoria-b-002 | Real, después del ajuste | B pregunta cantidad | PEDIR_ACLARACION; no recibió el dato de A |
| tg-676911196 | Real Telegram | Horario salida | 16:00; RESPONDER; acuse de recepción pendiente de revisión |
| entrada-vacia-final-001 | Real | Consulta vacía | HTTP 400 ENTRADA_INVALIDA |
| real-info-ausente-001 | Real | Pileta climatizada | REQUIERE_PROPIETARIA; no inventó característica |
| real-mascota-001 | Real | Un perro | REQUIERE_PROPIETARIA; no volvió a pedir cantidad |
| real-camino-001 | Real | Asfalto o tierra | RESPONDER; asfalto más una cuadra de tierra |
| tg-676911194 | Real con filtro temporal sin coincidencias | Contexto vacío | 0 fragmentos; no afirmó cantidad de dormitorios; filtro retirado |
| ejecución 76, 24/11 | Error provocado automático, workflow independiente | Manejador de errores | Fila Errores con nodo y mensaje; no es falla real de proveedor |

Los datos fijados de las cuatro simulaciones se retiraron; pinData del export final está vacío. La separación A/B se comprobó con dos remitentes declarados: no constituye autenticación de identidad del remitente. El contexto vacío se probó antes de los últimos ajustes del prompt. El corpus no fue vaciado. Fuera de alcance puro se observó en tg-676911195: limitó la respuesta al alquiler, RESPONDER. No se ensayaron carga concurrente, reinicio de memoria ni corpus grande.


## Identificación de pruebas de preparación y memoria

- `control-rechazo-base-001`: ejecución real que preparó datos válidos antes de simular el rechazo. No fue una salida fijada ni un caso rechazado.
- `control-negacion-valida-001`: salida del agente fijada deliberadamente para probar el control de negación. Se aceptó con revisión pendiente; no fue generación real del modelo en ese ensayo.
- `memoria-b-001`: primer control del remitente B, que pidió aclaración sin recibir el dato de A; ocurrió antes del refuerzo de uso de memoria. Por sí solo no demuestra aislamiento porque A todavía fallaba al utilizar el dato recuperado. Las pruebas posteriores `memoria-b-002` y `memoria-a-003` verifican la separación y continuidad observadas después del ajuste.

## Cierre posterior a las auditorías — prompt v9

Se preservan las pruebas históricas anteriores; estas son las regresiones nuevas, observadas en la instancia original. No son ejecución de las copias públicas.

| ID | Fecha local / etapa | Resultado |
|---|---|---|
| cierre-horario-contexto-001 | 25/11 21:19; regla horario condicionada | 16:00; RESPONDER; sin extensión |
| cierre-horario-sin-contexto-001 | 21:24; filtros temporales en recuperación y herramienta, remitente nuevo | contexto vacío, cantidad_fragmentos 0; REQUIERE_PROPIETARIA; no afirmó hora. Filtros retirados |
| cierre-mixta-autorizacion-001 | 21:27; antes de reforzar observaciones | Borrador y categoría correctos; agregó confirmar dormitorios innecesariamente |
| cierre-mixta-autorizacion-002 | 21:33; después del refuerzo | 6 dormitorios y extensión sujeta a autorización; solo verificar salida en observaciones |
| cierre-fuera-alcance-001 | 21:34; después del último ajuste de prompt | RESPONDER; limitó al alquiler sin explicar matemática |
| POST con cuerpo {} | 21:35 | HTTP 400 ENTRADA_INVALIDA, respuesta de campos no vacíos |
| tg-676911197 | 21:37 | Camino correcto, RESPONDER, fila y recorrido exitoso. Acuse anterior a la corrección final |
| tg-676911198 | 22:10 | Camino correcto, RESPONDER, fila reportada y captura del acuse nuevo sin promesa de respuesta posterior |

Importación: las tres copias del paquete v8 se importaron en workflows nuevos sin ejecutar ni publicar. La URL del webhook y Header Auth fueron visibles; apareció una credencial existente en la instancia, lo que no prueba que el JSON público contenga secretos. El v9 actualizado no se declara importado ni ejecutado en instalación limpia.

El control de títulos repetidos/desordenados, observaciones vacías y 100/101 palabras fue revisado mediante casos sintéticos en la auditoría externa, no probado aquí como batería integrada. El falso positivo residual de negación se conserva como límite. El caso sin contexto fue anterior al último refuerzo de observaciones, posterior a la corrección del horario; no se afirma que cada prueba haya corrido después de toda edición.
