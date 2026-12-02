# Generador de Menús CNC — PWA pública

## Cambios v1.15.8 (2 de diciembre de 2026)

- Vista previa basada en el layout de Android v1.15.3: cartel con desplazamiento y acciones al pie. Botones azul CNC (52 px): Cerrar, Compartir (icono Android de nodos) y Publicar (globo original), desactivado sin permisos.
- Zoom de pinza en Safari y controles discretos de acercar/alejar.
- Máscara del teléfono 3-2-2-2, con mantenimiento de la posición del cursor y formato coherente en cartel.
- Sin opción Guardar PDF. La acción Compartir sigue utilizando el menú nativo cuando el navegador lo permite.
- La PWA continúa pública y sin autenticación: nunca se debe publicar el menú real hasta implementar el control de activación en WordPress.



## Piloto v1.15.5 — 2 de diciembre de 2026

Correcciones incorporadas:
- Botón de alérgenos con **triángulo de advertencia y signo de exclamación**, junto al contador de alérgenos seleccionados.
- Visualización explícita del estado de los valores del cartel: **los importes 14,00 € y 17,00 € son ejemplos para probar el prototipo; no se han recuperado de WordPress**, y el teléfono permanece vacío hasta introducirlo.
- Actualización de cabecera, estilos y caché PWA para cargar los cambios.

### Pendiente de integración obligatoria
Android v1.15.3 carga los valores oficiales tras la activación del dispositivo mediante la API del WordPress del CNC. La PWA pública en GitHub Pages **no dispone de esa activación**. No copiar los tokens de Android, no incrustar credenciales en archivos públicos y no tratar el valor de prueba como dato oficial. Es necesaria una sesión segura validada por el servidor, con autorización y control de revocación, antes de habilitar datos oficiales y publicación real.

Para probar: https://gomezsainzjoaquingh.github.io/Generador-Menu-CNC-PWA/

La aplicación permanece en modo demostración, sin publicar en WordPress y sin conservar menús entre sesiones. El dictado web depende de compatibilidad real de Safari y el diseño completo sigue pendiente de equivalencia visual con Android.
