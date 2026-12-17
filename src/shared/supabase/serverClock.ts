// Heure du serveur, estimée d'après l'en-tête Date des réponses de Supabase.
// La synchro compare l'heure des changements locaux à updated_at, posé par la base :
// un appareil à l'heure fausse gagnerait ou perdrait à tort. Rien n'est stocké.

// En dessous de cet écart, on garde l'heure de l'appareil : la mesure est à la seconde près.
const TOLERANCE_MS = 2000;

let offsetMs = 0;

// sentAt et receivedAt : heure de l'appareil à l'envoi et à la réception de la requête.
export function noteServerDate(
  dateHeader: string | null,
  sentAt: number,
  receivedAt: number,
): void {
  const serverTime = dateHeader === null ? Number.NaN : Date.parse(dateHeader);
  if (Number.isNaN(serverTime)) return;
  // Date est arrondi à la seconde inférieure : le serveur a répondu dans la seconde qui suit.
  const measured = serverTime + 500 - (sentAt + receivedAt) / 2;
  const uncertainty = 500 + (receivedAt - sentAt) / 2;
  offsetMs = Math.abs(measured) > TOLERANCE_MS + uncertainty ? measured : 0;
}

export function serverNow(): Date {
  return new Date(Date.now() + offsetMs);
}

// fetch pour supabase-js : note l'heure du serveur à chaque réponse.
export async function fetchWithServerClock(
  input: RequestInfo | URL,
  init?: RequestInit,
): Promise<Response> {
  const sentAt = Date.now();
  const response = await fetch(input, init);
  noteServerDate(response.headers.get('date'), sentAt, Date.now());
  return response;
}
