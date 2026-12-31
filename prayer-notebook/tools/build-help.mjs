// Makes the help page, help.html, from the words below: node tools/build-help.mjs
// Words in *stars* are names of buttons in the app. The build stops if one of them is not in the app in that language.
import { readFileSync, writeFileSync } from 'node:fs';
const app = readFileSync(new URL('../index.html', import.meta.url), 'utf8'), MAIL = 'hello@dearfatherapp.com';
const at = l => app.indexOf(l), part = { en: [at("app:'Dear Father'"), at("app:'Cher Père'")], fr: [at("app:'Cher Père'"), at("app:'Papa Bondye'")], ht: [at("app:'Papa Bondye'"), at('function setLang')] };
const W = {
  en: { lang: 'English', app: 'Dear Father', title: 'Help', lead: 'Find an answer below, or write to us.', write: 'Write to us', care: 'Tell us what happened and which phone you use. Please do not send your prayers, your code or a password.', open: 'Open Dear Father', privacy: 'Your privacy', qs: [
    ['I lost or changed my phone. How do I get my pages back?', 'If you had an account, open the app on the new phone, go to *Settings*, tap *Create an account or sign in*, and use the same email. Your pages come back.', 'If you had no account but saved a backup file, tap *Open a backup file* in *Settings*. Without an account or a backup, the pages were only on the old phone, and we cannot get them back.'],
    ['How do I keep my pages safe?', 'In *Settings*, tap *Create an account or sign in*. Your pages are then saved online too. You can also tap *Save a backup file* and keep the file somewhere you trust.'],
    ['The email with my code did not come', 'Wait a minute, then look in your spam folder. Check that your email is written correctly. If there is still nothing, tap *Send a new code*.'],
    ['I forgot the code that locks the app', 'On the lock screen, tap *I forgot my code*, then *Start the 24 hours*. After 24 hours, the app opens without a code. Your prayers are not lost.'],
    ['How do I set a reminder to pray?', 'Open a prayer and tap *Remind me to pray*. If you use the app at dearfatherapp.com, also add the reminder to your calendar so that your phone rings. If you have the App Store version, your phone rings by itself when notifications are allowed.'],
    ['How do I make an olive grow on my tree?', 'Open the prayer God answered and tap *This prayer was answered*. An olive appears on your tree.'],
    ['How do I change the language or the color?', 'Go to *Settings* on Home. You can choose English, French or Haitian Creole, the color, light or dark, and the reading size.'],
    ['Does it work without internet?', 'Yes. After you have opened the app once with internet, you can write and read without it. If you have an account, your pages are saved online when the internet comes back.'],
    ['How do I delete my account?', 'Go to *Settings*, tap *Open your account*, then *Delete my account*. This deletes your account and every page saved online. The pages on your phone stay.'],
    ['Who can read my prayers?', 'Without an account, your pages stay on your phone and we never receive them. With an account, they are saved online for you, and we do not read them, sell them or show ads.'] ] },
  fr: { lang: 'Français', app: 'Cher Père', title: 'Aide', lead: 'Trouvez une réponse ci-dessous, ou écrivez-nous.', write: 'Nous écrire', care: 'Dites-nous ce qui s’est passé et quel téléphone vous utilisez. N’envoyez pas vos prières, votre code ni un mot de passe.', open: 'Ouvrir Cher Père', privacy: 'Votre vie privée', qs: [
    ['J’ai perdu ou changé mon téléphone. Comment retrouver mes pages ?', 'Si vous aviez un compte, ouvrez l’application sur le nouveau téléphone, allez dans *Réglages*, touchez *Créer un compte ou se connecter* et utilisez le même e-mail. Vos pages reviennent.', 'Si vous n’aviez pas de compte mais une sauvegarde, touchez *Ouvrir une sauvegarde* dans *Réglages*. Sans compte ni sauvegarde, les pages étaient seulement sur l’ancien téléphone, et nous ne pouvons pas les retrouver.'],
    ['Comment garder mes pages en sécurité ?', 'Dans *Réglages*, touchez *Créer un compte ou se connecter*. Vos pages sont alors aussi enregistrées en ligne. Vous pouvez aussi toucher *Enregistrer une sauvegarde* et garder le fichier dans un endroit sûr.'],
    ['Je n’ai pas reçu l’e-mail avec mon code', 'Attendez une minute, puis regardez dans les indésirables. Vérifiez que votre e-mail est bien écrit. S’il n’y a toujours rien, touchez *Envoyer un nouveau code*.'],
    ['J’ai oublié le code qui verrouille l’application', 'Sur l’écran verrouillé, touchez *J’ai oublié mon code*, puis *Commencer les 24 heures*. Après 24 heures, l’application s’ouvre sans code. Vos prières ne sont pas perdues.'],
    ['Comment ajouter un rappel pour prier ?', 'Ouvrez une prière et touchez *Me rappeler de prier*. Si vous utilisez l’application sur dearfatherapp.com, ajoutez aussi le rappel à votre calendrier pour que votre téléphone sonne. Avec la version de l’App Store, votre téléphone sonne tout seul si les notifications sont autorisées.'],
    ['Comment faire pousser une olive sur mon arbre ?', 'Ouvrez la prière que Dieu a exaucée et touchez *Cette prière a été exaucée*. Une olive apparaît sur votre arbre.'],
    ['Comment changer la langue ou la couleur ?', 'Allez dans *Réglages* sur l’accueil. Vous pouvez choisir le français, l’anglais ou le créole haïtien, la couleur, le mode clair ou sombre et la taille du texte.'],
    ['Est-ce que ça marche sans internet ?', 'Oui. Après avoir ouvert l’application une première fois avec internet, vous pouvez écrire et lire sans connexion. Si vous avez un compte, vos pages sont enregistrées en ligne quand internet revient.'],
    ['Comment supprimer mon compte ?', 'Allez dans *Réglages*, touchez *Ouvrir votre compte*, puis *Supprimer mon compte*. Cela supprime votre compte et toutes les pages enregistrées en ligne. Les pages sur votre téléphone restent.'],
    ['Qui peut lire mes prières ?', 'Sans compte, vos pages restent sur votre téléphone et nous ne les recevons jamais. Avec un compte, elles sont enregistrées en ligne pour vous. Nous ne les lisons pas, nous ne les vendons pas et nous n’affichons pas de publicité.'] ] },
  ht: { lang: 'Kreyòl', app: 'Papa Bondye', title: 'Èd', lead: 'Chèche yon repons anba a, oswa ekri nou.', write: 'Ekri nou', care: 'Di nou sa ki pase ak ki telefòn ou genyen. Tanpri pa voye lapriyè ou yo, kòd ou, ni yon modpas.', open: 'Ouvri Papa Bondye', privacy: 'Vi prive ou', qs: [
    ['Mwen pèdi telefòn mwen oswa mwen chanje l. Kijan pou m jwenn paj mwen yo?', 'Si ou te gen yon kont, ouvri aplikasyon an sou nouvo telefòn nan, ale nan *Reglaj*, touche *Kreye yon kont oswa konekte*, epi sèvi ak menm imèl la. Paj ou yo ap tounen.', 'Si ou pa t gen kont men ou te sere yon kopi, touche *Ouvri yon kopi* nan *Reglaj*. San kont ak san kopi, paj yo te sèlman sou ansyen telefòn nan, epi nou pa ka jwenn yo pou ou.'],
    ['Kijan pou m pa pèdi paj mwen yo?', 'Nan *Reglaj*, touche *Kreye yon kont oswa konekte*. Konsa paj ou yo anrejistre sou entènèt tou. Ou ka touche *Sere yon kopi* tou, epi kenbe kopi a yon kote ou fè konfyans.'],
    ['Mwen pa resevwa imèl ki gen kòd la', 'Tann yon minit, epi gade nan katab spam lan. Verifye si imèl ou byen ekri. Si pa gen anyen toujou, touche *Voye yon nouvo kòd*.'],
    ['Mwen bliye kòd ki fèmen aplikasyon an', 'Sou ekran kote yo mande kòd la, touche *Mwen bliye kòd mwen*, epi *Kòmanse 24 è yo*. Apre 24 è, aplikasyon an ap ouvri san kòd. Lapriyè ou yo pa pèdi.'],
    ['Kijan pou m mete yon rapèl pou m priye?', 'Ouvri yon lapriyè epi touche *Fè m sonje priye*. Si ou sèvi ak aplikasyon an sou dearfatherapp.com, ajoute rapèl la nan kalandriye ou tou pou telefòn ou ka sonnen. Si ou gen vèsyon App Store la, telefòn ou ap sonnen poukont li lè ou bay pèmisyon pou notifikasyon.'],
    ['Kijan pou yon oliv pouse sou pye bwa mwen an?', 'Ouvri lapriyè Bondye reponn lan epi touche *Bondye reponn lapriyè sa a*. Yon oliv ap parèt sou pye bwa ou a.'],
    ['Kijan pou m chanje lang lan oswa koulè a?', 'Ale nan *Reglaj* sou akèy la. Ou ka chwazi kreyòl, franse oswa anglè, koulè a, klè oswa fonse, ak gwosè lèt yo.'],
    ['Èske li mache san entènèt?', 'Wi. Apre ou fin ouvri aplikasyon an yon premye fwa ak entènèt, ou ka ekri epi li san entènèt. Si ou gen yon kont, paj ou yo ap anrejistre sou entènèt lè koneksyon an tounen.'],
    ['Kijan pou m efase kont mwen?', 'Ale nan *Reglaj*, touche *Ouvri kont ou*, epi *Efase kont mwen*. Sa efase kont ou ak tout paj ki anrejistre sou entènèt. Paj ki sou telefòn ou yo rete.'],
    ['Kiyès ki ka li lapriyè mwen yo?', 'San kont, paj ou yo rete sou telefòn ou epi nou pa janm resevwa yo. Ak yon kont, yo anrejistre sou entènèt pou ou. Nou pa li yo, nou pa vann yo, epi nou pa mete piblisite.'] ] },
};
const tidy = s => s.replace(/ ([?!:;])/g, '\u00a0$1'); // French keeps its question mark on the same line
const words = (l, s) => s.replace(/\*([^*]+)\*/g, (_, b) => { if (!app.slice(...part[l]).includes(`'${b}'`)) throw new Error(`${l}: the app has no button called "${b}"`); return `<b>${b}</b>`; });
const side = l => { const t = W[l]; return `<section id="${l}" lang="${l}"><header><div class="w"><img src="icon-192.png" alt="" width="84" height="84"><h1>${t.app}<span>${t.title}</span></h1></div></header>
<main class="w"><p class="lead">${t.lead}</p>
${t.qs.map(([q, ...a]) => `<details><summary>${tidy(q)}</summary>${a.map(x => `<p>${tidy(words(l, x))}</p>`).join('')}</details>`).join('\n')}
<div class="mail"><h2>${t.write}</h2><p><a href="mailto:${MAIL}">${MAIL}</a></p><p>${t.care}</p></div>
<p class="end"><a class="btn" href="./">${t.open}</a><a href="./#privacy">${t.privacy}</a></p></main></section>`; };
writeFileSync(new URL('../help.html', import.meta.url), `<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Dear Father: Help</title>
<!-- made by tools/build-help.mjs: change the words there -->
<meta name="description" content="Help for Dear Father, Cher Père, Papa Bondye: a Christian prayer notebook in English, French and Haitian Creole."><link rel="icon" href="icon-192.png"><link rel="apple-touch-icon" href="icon-180.png">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Inter:wght@400;600&display=swap"><style>
:root{color-scheme:light dark;--page:light-dark(#fff,#1d1116);--ink:light-dark(#24101a,#f8ecf0);--soft:light-dark(#6a545d,#c9b1ba);--line:light-dark(#e6d6dc,#4a3540);--link:light-dark(#6e1235,#ffb3c8);--tint:light-dark(#f9eef1,#2b1a21);--wine:light-dark(#6e1235,#4a0c24)}
*{box-sizing:border-box;min-width:0}body{margin:0;background:var(--page);color:var(--ink);font:17px/1.6 Inter,system-ui,sans-serif}.w{max-width:720px;margin:auto;padding:0 20px}
nav,header{background:var(--wine);color:#fff}nav .w{display:flex;gap:6px;padding-top:16px}nav a{display:grid;place-items:center;min-height:44px;padding:0 14px;border-radius:11px;color:#fff;font-weight:600;font-size:16px;text-decoration:none}nav a[aria-current]{background:#fff;color:#6e1235}
header .w{display:flex;gap:18px;align-items:center;padding-top:22px;padding-bottom:34px}header img{border-radius:19px;flex:none}h1{margin:0;font-size:32px;line-height:1.15;letter-spacing:-.02em}h1 span{display:block;font-size:19px;font-weight:400;letter-spacing:0;color:#f6d5df;margin-top:4px}
.lead{margin:28px 0 14px;font-size:19px}details{border-top:1px solid var(--line)}details:last-of-type{border-bottom:1px solid var(--line)}summary{display:flex;justify-content:space-between;align-items:center;gap:16px;min-height:60px;padding:14px 0;font-weight:600;line-height:1.4;cursor:pointer;list-style:none}summary::-webkit-details-marker{display:none}summary::after{content:"";flex:none;width:9px;height:9px;margin:0 6px 4px 0;border:solid var(--link);border-width:0 2px 2px 0;transform:rotate(45deg)}[open]>summary::after{transform:rotate(-135deg);margin-bottom:-4px}details p{margin:0 0 16px;color:var(--soft)}details b{color:var(--ink);font-weight:600}
.mail{margin:36px 0 28px;padding:22px 20px;border-radius:18px;background:var(--tint)}h2{margin:0 0 4px;font-size:21px}.mail p{margin:0}.mail p+p{margin-top:8px;color:var(--soft);font-size:16px}a{color:var(--link);text-underline-offset:3px}.mail a{display:inline-block;padding:9px 0;font-weight:600;font-size:19px;overflow-wrap:anywhere}
.end{display:flex;flex-wrap:wrap;gap:12px 24px;align-items:center;margin:0 0 56px}.end a{padding:11px 0}.end .btn{padding:13px 24px;border-radius:13px;background:#ffc832;color:#24101a;font-weight:600;text-decoration:none}:focus-visible{outline:3px solid #2f7de0;outline-offset:3px;border-radius:6px}nav :focus-visible{outline-color:#8cc8ff}
section+section{border-top:12px solid var(--wine)}.one section{display:none;border:0}.one section.on{display:block}
</style></head><body>
<nav><div class="w">${Object.keys(W).map(l => `<a href="#${l}" lang="${l}">${W[l].lang}</a>`).join('')}</div></nav>
${Object.keys(W).map(side).join('\n')}
<script>{const T=${JSON.stringify(Object.fromEntries(Object.entries(W).map(([l, t]) => [l, t.app + ': ' + t.title])))},ok=l=>T[l]?l:'';
let saved='';try{saved=JSON.parse(localStorage['prayer-notebook-pref']).lang}catch{}
const mine=ok(saved)||(navigator.languages||[]).map(l=>ok(l.slice(0,2))).find(Boolean)||'en';
const show=()=>{const l=ok(location.hash.slice(1))||mine;document.documentElement.lang=l;document.title=T[l];for(const s of document.querySelectorAll('section'))s.classList.toggle('on',s.id===l);for(const a of document.querySelectorAll('nav a'))a.hash==='#'+l?a.setAttribute('aria-current','true'):a.removeAttribute('aria-current');scrollTo(0,0)};
document.body.classList.add('one');addEventListener('hashchange',show);show();addEventListener('load',()=>scrollTo(0,0))}</script></body></html>
`);
console.log('help.html is ready');
