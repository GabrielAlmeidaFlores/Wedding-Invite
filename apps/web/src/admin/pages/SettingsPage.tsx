import { useState } from 'react';
import { notifySaved } from '@/admin/feedback';
import type { Notify } from '@/admin/toast';
import { restoreOriginalContent } from '@/lib/backoffice/store';
import type { SessionUser } from '@/lib/backoffice/types';
import { Button } from '@/components/Button';

type SettingsPageProps = {
  user: SessionUser;
  notify: Notify;
};

export function SettingsPage({ user: _user, notify }: SettingsPageProps) {
  const [confirmReset, setConfirmReset] = useState(false);

  return (
    <section>
      <h1 className="admin-page-title">Configurações</h1>
      <p className="admin-lede">Ferramentas do sistema para manter o conteúdo do convite em ordem.</p>
      <section className="admin-panel">
        <h2>Conteúdo original</h2>
        <p className="admin-muted">
          Os textos e as imagens do convite ficam guardados no projeto. Use isto depois de testar uma
          personalização para voltar ao conteúdo certo. A lista de convidados permanece.
        </p>
        <div style={{ marginTop: '0.85rem' }}>
          <Button type="button" variant="ghost" onClick={() => setConfirmReset(true)}>
            Restaurar textos e imagens
          </Button>
        </div>
      </section>
      {confirmReset ? (
        <div className="admin-overlay">
          <div className="admin-modal">
            <h2>Restaurar o conteúdo original?</h2>
            <p className="admin-lede">
              Nomes, data, horário, mensagem, logo, arte de entrada, foto, traje, álbum, frase do rodapé, arte de
              recado e lista de presentes voltam ao que está no convite. As confirmações já recebidas continuam na
              lista.
            </p>
            <div className="admin-actions">
              <Button
                type="button"
                onClick={() => {
                  notifySaved(notify, () => {
                    restoreOriginalContent();
                    setConfirmReset(false);
                  }, 'Textos e imagens originais restaurados.');
                }}
              >
                Restaurar
              </Button>
              <Button type="button" variant="ghost" onClick={() => setConfirmReset(false)}>
                Cancelar
              </Button>
            </div>
          </div>
        </div>
      ) : null}
    </section>
  );
}
