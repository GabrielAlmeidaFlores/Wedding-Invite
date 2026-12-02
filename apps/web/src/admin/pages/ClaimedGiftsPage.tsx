import { formatDateTime } from '@/lib/backoffice/dates';
import { formatGiftPrice } from '@/lib/gift-price';
import { listClaimedGifts } from '@/lib/backoffice/state';
import { releaseClaimedGift } from '@/lib/backoffice/store';
import type { Notify } from '@/admin/toast';
import type { SessionUser } from '@/lib/backoffice/types';
import { notifySaved } from '@/admin/feedback';
import { useBackofficeStore } from '@/hooks/use-backoffice-store';
import { Button } from '@/components/Button';

type ClaimedGiftsPageProps = {
  user: SessionUser;
  notify: Notify;
};

export function ClaimedGiftsPage({ user, notify }: ClaimedGiftsPageProps) {
  const snapshot = useBackofficeStore();
  const claimed = listClaimedGifts(snapshot, user.weddingId);

  return (
    <section>
      <h1 className="admin-page-title">Escolhidos</h1>
      <p className="admin-lede">Presentes já reservados pelos convidados no site.</p>
      {claimed.length === 0 ? (
        <p className="admin-empty">Nenhum presente foi escolhido ainda.</p>
      ) : (
        <div className="admin-table-wrap admin-panel" style={{ padding: 0 }}>
          <table className="admin-table">
            <thead>
              <tr>
                <th>Presente</th>
                <th>Quem escolheu</th>
                <th>Valor</th>
                <th>Quando</th>
                <th />
              </tr>
            </thead>
            <tbody>
              {claimed.map((gift) => (
                <tr key={gift.id}>
                  <td>
                    <strong>{gift.name}</strong>
                  </td>
                  <td>{gift.claimedBy}</td>
                  <td>{gift.priceCents === null ? '—' : formatGiftPrice(gift.priceCents)}</td>
                  <td>{gift.claimedAt ? formatDateTime(gift.claimedAt) : '—'}</td>
                  <td>
                    <Button
                      type="button"
                      variant="ghost"
                      onClick={() =>
                        notifySaved(
                          notify,
                          () => releaseClaimedGift(gift.id),
                          'Presente liberado na lista.',
                        )
                      }
                    >
                      Liberar
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
