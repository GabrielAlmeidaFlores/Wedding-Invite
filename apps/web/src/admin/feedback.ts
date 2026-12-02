import { readImageFile } from '@/admin/read-file';
import type { Notify } from '@/admin/toast';

export function missingFieldsMessage(labels: readonly string[]): string {
  if (labels.length === 1) return `Preencha ${labels[0]}.`;
  return `Preencha: ${labels.join(', ')}.`;
}

export function isHttpUrl(value: string): boolean {
  try {
    const url = new URL(value);
    return url.protocol === 'http:' || url.protocol === 'https:';
  } catch {
    return false;
  }
}

export function parseMoney(value: string): number | null | 'invalid' {
  const trimmed = value.trim();
  if (!trimmed) return null;
  const parsed = Number(trimmed.replace(/\./g, '').replace(',', '.'));
  if (!Number.isFinite(parsed) || parsed < 0) return 'invalid';
  return Math.round(parsed * 100);
}

export function saveFailureMessage(error: unknown): string {
  if (isQuotaError(error)) {
    return 'Não foi possível salvar. O espaço do navegador acabou. Use uma imagem menor e tente de novo.';
  }
  return 'Não foi possível salvar. Tente de novo em instantes.';
}

export function notifySaved(notify: Notify, action: () => void, success: string): boolean {
  try {
    action();
  } catch (error) {
    notify(saveFailureMessage(error), 'error');
    return false;
  }
  notify(success, 'success');
  return true;
}

export function notifyIfFailed(notify: Notify, action: () => void): boolean {
  try {
    action();
    return true;
  } catch (error) {
    notify(saveFailureMessage(error), 'error');
    return false;
  }
}

export function readChosenImage(file: File, notify: Notify, apply: (url: string) => void) {
  void readImageFile(file).then(apply, () => {
    notify('Não foi possível ler essa imagem. Escolha outro arquivo.', 'error');
  });
}

function isQuotaError(error: unknown): boolean {
  return (
    error instanceof DOMException &&
    (error.name === 'QuotaExceededError' || error.name === 'NS_ERROR_DOM_QUOTA_REACHED')
  );
}
