import LegalPage from './LegalPage';

export default function CookiesPolicy() {
  return (
    <LegalPage title="Politique de Cookies">
      <p>Talentrix utilise des cookies strictly necessary for the operation of the site :</p>
      <ul className="list-disc pl-5 space-y-1">
        <li>Cookie de session (maintien de votre connexion)</li>
        <li>Preferences d'affichage</li>
      </ul>
      <p>No advertising or third-party tracking cookies are used.</p>
    </LegalPage>
  );
}
