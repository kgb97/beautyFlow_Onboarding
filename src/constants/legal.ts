// Identificador de versión de los Términos y Condiciones / Política de Privacidad
// vigentes (fecha de publicación). Se envía en el registro como
// OnboardingRequest.acceptedTermsVersion y queda grabado en
// Company.TermsAcceptedVersion como evidencia de qué texto exacto aceptó el
// dueño -- el historial de git de LegalPage.tsx reconstruye ese texto por fecha.
// Cambiar este valor cada vez que cambie el contenido legal publicado.
// Si se publica más de una vez el mismo día, se agrega un número al final.
export const TERMS_VERSION = '2026-12-26-2';

// Desde cuándo aplica esta versión a los salones que ya tenían cuenta (se les avisa antes por
// correo, ver 1.9). Cambiarla junto con TERMS_VERSION.
export const EXISTING_ACCOUNTS_FROM = '2 de enero de 2027';

// Quién opera iziSalon y desde dónde. Mientras no haya una empresa constituida, es una
// persona a título personal; si eso cambia, revisar también el texto de LegalPage.tsx.
export const LEGAL_OWNER = 'Kevin García';
export const LEGAL_COUNTRY = 'Nicaragua';

// Correo que se muestra mientras cargan los ajustes de la plataforma, o si no cargan.
export const SUPPORT_EMAIL = 'soporte@iziconect.com';
