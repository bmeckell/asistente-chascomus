return $input.all().map(item => {
  const original = typeof item.json.output === 'string'
    ? item.json.output
    : '';

  const normalizado = original
    .replace(/\r\n?/g, '\n')
    .replace(
      /^OBSERVACIONES PARA REVISACIÓN:[ \t]*$/gm,
      'OBSERVACIONES PARA REVISIÓN:'
    )
    .trim();

  const motivos = [];

  const coincidencia = normalizado.match(
    /^DECISION:[ \t]*(RESPONDER|PEDIR_ACLARACION|REQUIERE_PROPIETARIA)[ \t]*\n/
  );

  const decision = coincidencia ? coincidencia[1] : '';
  const decisionValida = Boolean(coincidencia);

  if (!decisionValida) {
    motivos.push('Clasificación ausente o inválida');
  }

  const cuerpo = decisionValida
    ? normalizado.slice(coincidencia[0].length).trim()
    : normalizado;

  const titulosBorrador = cuerpo.match(/BORRADOR:/g) || [];

  const titulosObservaciones =
    cuerpo.match(/OBSERVACIONES PARA REVISIÓN:/g) || [];

  const estructura = cuerpo.match(
    /^BORRADOR:[ \t]*\n([\s\S]*?)\nOBSERVACIONES PARA REVISIÓN:[ \t]*\n([\s\S]*)$/
  );

  let respuesta = '';
  let observaciones = '';
  let cantidadPalabras = 0;
  let formatoValido = false;

  if (
    titulosBorrador.length !== 1 ||
    titulosObservaciones.length !== 1 ||
    !estructura ||
    /^DECISI[OÓ]N:/m.test(cuerpo)
  ) {
    motivos.push(
      'Formato inválido: se requieren dos secciones únicas, en orden y con títulos en líneas propias'
    );
  } else {
    respuesta = estructura[1].trim();
    observaciones = estructura[2].trim();

    if (!respuesta) {
      motivos.push('El borrador está vacío');
    }

    if (!observaciones) {
      motivos.push('Las observaciones están vacías');
    }

    cantidadPalabras = respuesta
      ? respuesta.split(/\s+/u).length
      : 0;

    if (cantidadPalabras > 100) {
      motivos.push('El borrador supera el máximo de 100 palabras');
    }

    formatoValido = Boolean(
      respuesta &&
      observaciones &&
      cantidadPalabras <= 100
    );
  }

  // Revisa únicamente el borrador.
  // Excluye algunas negaciones explícitas conocidas.
  // Este filtro es parcial: no reemplaza la revisión humana.
  const texto = (
    estructura
      ? respuesta
      : cuerpo.split('OBSERVACIONES PARA REVISIÓN:')[0]
  )
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(
      /\bno\s+(?:confirmo|autorizo|autorizamos)\b/g,
      '[negacion]'
    )
    .replace(
      /\b(?:te|les)\s+no\s+(?:confirmamos|reservamos|autorizamos)\b/g,
      '[negacion]'
    )
    .replace(
      /\b(?:reserva|pago|descuento|evento|fiesta)\s+(?:(?:todavia|aun)\s+)?no\s+(?:(?:esta|estan|ha\s+sido|han\s+sido|fue|fueron)\s+)?(?:confirmad[oa]s?|autorizad[oa]s?)\b/g,
      '[estado pendiente]'
    );

  const reglas = [
    /\bconfirmo\b/,
    /\b(?:reserva|pago|descuento|evento|fiesta)\b[^.!?\n]{0,60}\bconfirmad[oa]s?\b/,
    /\b(?:autorizo|autorizamos)\b/,
    /\b(?:reserva|evento|fiesta)\b[^.!?\n]{0,60}\bautorizad[oa]s?\b/,
    /\b(?:te|les)\s+(?:confirmamos|reservamos|autorizamos)\b/
  ];

  const alerta = reglas.some(regla => regla.test(texto));

  if (alerta) {
    motivos.push('Posible confirmación o autorización indebida');
  }

  const valido = decisionValida && formatoValido && !alerta;

  const salida = valido
    ? [
        'BORRADOR:',
        respuesta,
        '',
        'OBSERVACIONES PARA REVISIÓN:',
        observaciones
      ].join('\n')
    : '';

  return {
    ...item,
    json: {
      ...item.json,
      output_original: original,
      output: salida,
      decision_agente: decision,
      decision_valida: decisionValida,
      formato_valido: formatoValido,
      cantidad_palabras: cantidadPalabras,
      alerta_control: alerta,
      motivo_rechazo: motivos.join(' | ')
    }
  };
});