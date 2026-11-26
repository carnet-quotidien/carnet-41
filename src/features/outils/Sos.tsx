// SOS : 2 contacts de confiance, message prêt, professionnel. Aucun numéro inventé.
import { useState } from 'preact/hooks';
import { etat, maj } from '../../store/state';
import { SOS_TEXTE } from '../../content/textes';
import { EcranTitre } from '../../ui/composants';

/** Numéro au format international (chiffres seulement) pour WhatsApp. */
export function numeroInternational(tel: string): string {
  let d = tel.replace(/[^\d+]/g, '');
  if (d.startsWith('+')) return d.slice(1);
  if (d.startsWith('00')) return d.slice(2);
  if (d.length === 10 && d.startsWith('0')) d = `225${d}`;
  return d;
}

export function ContactsForm() {
  const sos = etat.value.reglages.sos;
  const contacts = [...sos.contacts, { prenom: '', tel: '' }, { prenom: '', tel: '' }].slice(0, 2);
  const majContact = (i: number, champ: 'prenom' | 'tel', v: string) =>
    maj((e) => {
      const cs = [...e.reglages.sos.contacts];
      while (cs.length <= i) cs.push({ prenom: '', tel: '' });
      cs[i] = { ...cs[i], [champ]: v };
      e.reglages.sos.contacts = cs.slice(0, 2);
    });
  return (
    <>
      {contacts.map((c, i) => (
        <div class="duo" key={i}>
          <label class="champ">
            <span>Prénom {i + 1}</span>
            <input type="text" value={c.prenom} onChange={(ev) => majContact(i, 'prenom', ev.currentTarget.value)} />
          </label>
          <label class="champ">
            <span>Numéro</span>
            <input type="tel" inputMode="tel" value={c.tel} placeholder="+225…" onChange={(ev) => majContact(i, 'tel', ev.currentTarget.value)} />
          </label>
        </div>
      ))}
      <label class="champ">
        <span>{SOS_TEXTE.pro}</span>
        <input type="text" value={sos.pro} onChange={(ev) => maj((e) => void (e.reglages.sos.pro = ev.currentTarget.value))} />
        <small>Nom et numéro, à remplir toi-même.</small>
      </label>
    </>
  );
}

export function Sos() {
  const sos = etat.value.reglages.sos;
  const [edition, setEdition] = useState(false);
  const contacts = sos.contacts.filter((c) => c.prenom && c.tel);
  const msg = encodeURIComponent(SOS_TEXTE.message);
  return (
    <>
      <EcranTitre titre={SOS_TEXTE.titre} retour="/outils" />
      <p class="carte nuit grand-texte">{SOS_TEXTE.noir}</p>
      {contacts.length === 0 && <p>{SOS_TEXTE.aucun}</p>}
      {contacts.map((c, i) => (
        <section class="carte" key={c.tel}>
          <h2>{c.prenom}</h2>
          <div class="pile">
            <a class={i === 0 ? "btn-principal" : "btn plein"} href={`https://wa.me/${numeroInternational(c.tel)}?text=${msg}`} target="_blank" rel="noopener noreferrer">
              {SOS_TEXTE.whatsapp(c.prenom)}
            </a>
            <a class="btn plein" href={`tel:+${numeroInternational(c.tel)}`}>
              {SOS_TEXTE.appeler(c.prenom)}
            </a>
          </div>
        </section>
      ))}
      {sos.pro && (
        <section class="carte">
          <h2>{SOS_TEXTE.pro}</h2>
          <p>{sos.pro}</p>
        </section>
      )}
      <p class="muted petit">Message prêt : « {SOS_TEXTE.message} »</p>
      {edition ? (
        <section class="carte">
          <ContactsForm />
          <button type="button" class="btn plein" onClick={() => setEdition(false)}>
            Fermer
          </button>
        </section>
      ) : (
        <button type="button" class="btn plein" onClick={() => setEdition(true)}>
          Modifier mes contacts
        </button>
      )}
    </>
  );
}
