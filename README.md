# Generador de Menús CNC — PWA pública

## Piloto v1.15.5 — 2 de diciembre de 2026

Correcciones incorporadas:
- Botón de alérgenos con **triángulo de advertencia y signo de exclamación**, junto al contador de alérgenos seleccionados.
- Visualización explícita del estado de los valores del cartel: **los importes 14,00 € y 17,00 € son ejemplos para probar el prototipo; no se han recuperado de WordPress**, y el teléfono permanece vacío hasta introducirlo.
- Actualización de cabecera, estilos y caché PWA para cargar los cambios.

### Pendiente de integración obligatoria
Android v1.15.3 carga los valores oficiales tras la activación del dispositivo mediante la API del WordPress del CNC. La PWA pública en GitHub Pages **no dispone de esa activación**. No copiar los tokens de Android, no incrustar credenciales en archivos públicos y no tratar el valor de prueba como dato oficial. Es necesaria una sesión segura validada por el servidor, con autorización y control de revocación, antes de habilitar datos oficiales y publicación real.

Para probar: https://gomezsainzjoaquingh.github.io/Generador-Menu-CNC-PWA/

La aplicación permanece en modo demostración, sin publicar en WordPress y sin conservar menús entre sesiones. El dictado web depende de compatibilidad real de Safari y el diseño completo sigue pendiente de equivalencia visual con Android.
