import { apiClient } from './apiClient';

export type BillingCycle = 'Monthly' | 'Annual';

export interface PlanLimitDto {
  key: string;
  label: string;
  max: number | null;
}

// Un solo shape de plan; los límites llegan como lista y se recorren sin conocer cada
// uno (ver PlanDto.cs / PlanLimits.cs en el API).
export interface PublicPlanDto {
  id: string;
  tier: string;
  name: string;
  description?: string | null;
  isTrial: boolean;
  trialDurationDays?: number | null;
  priceMonthly: number | null;
  priceAnnual: number | null;
  annualMonthlyEquivalent: number | null;
  annualSavingsPercent: number | null;
  limits: PlanLimitDto[];
  // Add-ons que trae el plan sin costo extra ('email' | 'whatsapp' | 'izipuntos').
  includedAddons: string[];
}

export const ADDON_LABELS: Record<string, string> = { email: 'Avisos por email', whatsapp: 'Avisos por WhatsApp', izipuntos: 'Programa de puntos iziPuntos' };

// Las tarjetas, los textos de la landing y el registro leen los mismos planes: una sola
// request por carga de página. Si falla, se descarta para reintentar.
let cached: Promise<PublicPlanDto[]> | null = null;

export const PlansService = {
  getPlans: (): Promise<PublicPlanDto[]> => {
    cached ??= apiClient.get<PublicPlanDto[]>('/api/public/plans')
      .then(r => r.data)
      .catch(err => { cached = null; throw err; });
    return cached;
  },
};

// Solo mientras cargan los planes (o si fallan). La duración real se edita en SuperAdmin.
// index.html repite este número en las etiquetas para Google y redes: cambiar los dos juntos.
const DEFAULT_TRIAL_DAYS = 30;

export const trialDays = (plans: PublicPlanDto[]): number =>
  plans.find(p => p.isTrial)?.trialDurationDays ?? DEFAULT_TRIAL_DAYS;

const joinNames = (names: string[]) => names.join(', ').replace(/, ([^,]*)$/, ' y $1');

// Qué planes pagos traen WhatsApp y en cuáles se paga aparte, según lo marcado en cada plan,
// para que la nota de precios y las preguntas nunca contradigan las tarjetas.
export function whatsAppByPlan(plans: PublicPlanDto[]): { included: string; extra: string } {
  const paid = plans.filter(p => !p.isTrial);
  const has = (p: PublicPlanDto) => p.includedAddons.includes('whatsapp');
  return {
    included: joinNames(paid.filter(has).map(p => p.name)),
    extra: joinNames(paid.filter(p => !has(p)).map(p => p.name)),
  };
}

export const offersAnnual = (plan: PublicPlanDto) => plan.priceAnnual != null && !plan.isTrial;

// Ciclo efectivo: anual solo si el plan lo ofrece, si no cae a mensual.
export const effectiveCycle = (plan: PublicPlanDto, cycle: BillingCycle): BillingCycle =>
  cycle === 'Annual' && offersAnnual(plan) ? 'Annual' : 'Monthly';

// Precio "por mes" que se muestra en grande; null = plan gratuito.
export function planMonthlyPrice(plan: PublicPlanDto, cycle: BillingCycle): number | null {
  const price = effectiveCycle(plan, cycle) === 'Annual' ? plan.annualMonthlyEquivalent : plan.priceMonthly;
  return price && price > 0 ? price : null;
}

// Nota de facturación: "Facturado $360/año" solo en ciclo anual; nunca se inventa el dato.
export function planBillingNote(plan: PublicPlanDto, cycle: BillingCycle): string | null {
  if (effectiveCycle(plan, cycle) !== 'Annual') return null;
  return `Facturado $${plan.priceAnnual}/año${plan.annualSavingsPercent ? ` · ahorras ${plan.annualSavingsPercent}%` : ''}`;
}

// El API manda la etiqueta en plural ("Sucursales"); para max = 1 hace falta el
// singular. Clave nueva sin entrada acá cae al plural, que se lee bien igual.
const SINGULAR: Record<string, string> = {
  branches: 'sucursal',
  staff: 'empleado activo',
  activeServices: 'servicio activo',
  clients: 'cliente',
  appointmentsPerMonth: 'cita por mes',
  products: 'producto',
  suppliers: 'proveedor',
  purchasesPerMonth: 'compra por mes',
};

export function limitLabel(limit: PlanLimitDto): string {
  if (limit.max == null) return `${limit.label} sin límite`;
  const noun = limit.max === 1 ? SINGULAR[limit.key] ?? limit.label.toLowerCase() : limit.label.toLowerCase();
  return `${limit.max.toLocaleString('es-NI')} ${noun}`;
}
