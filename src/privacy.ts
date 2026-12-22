import type { SupportedLanguage } from "./domain/language.js";
import { t } from "./i18n/index.js";
import { escapeHtml, renderFooterLanguages, renderPage } from "./page.js";

const link = (url: string, text: string) => `<a href="${url}">${text}</a>`;
const OWNER = link("https://grifwl.blue", "Grifwl");
const issue = (text: string) => link("https://github.com/Grifwl/ifs-passcode-relay/issues", text);
const cloudflare = (text: string) => link("https://www.cloudflare.com/privacypolicy/", text);
const telegram = (text: string) => link("https://telegram.org/privacy", text);

/** A titled part of the page. Paragraphs and items are trusted HTML, written here. */
interface Section {
  heading: string;
  paragraphs?: string[];
  items?: string[];
  /** Paragraphs shown after the items. */
  after?: string[];
}

interface PrivacyContent {
  title: string;
  description: string;
  updated: string;
  back: string;
  sections: Section[];
}

/**
 * The privacy page describes what the bot really does with personal data.
 * Any change to what is stored, shown or deleted has to be reflected here,
 * in every language, together with `updated`.
 */
const content: Record<SupportedLanguage, PrivacyContent> = {
  en: {
    title: "Privacy",
    description: "What IFS Passcode Relay stores about you, who sees it and how to delete it.",
    updated: "Last updated: 22 December 2026",
    back: "Back to the home page",
    sections: [
      { heading: "Who runs the bot", paragraphs: [`IFS Passcode Relay is run by ${OWNER}, an Ingress agent, as a personal, non-commercial project.`] },
      {
        heading: "What is stored",
        items: [
          "<strong>Your Telegram account:</strong> its numeric id, your username, the language you use the bot in and when you first used it.",
          "<strong>Your events:</strong> the ones you join or administer, when you joined and left them, and when you were last active in the current one.",
          "<strong>What you report:</strong> each value, its position and date, together with your username, or your first name if you have none.",
          "<strong>Moderation:</strong> whether an event's administrator has marked you as trusted or discarded your contributions.",
          "<strong>Portal photos:</strong> who sent the image and Telegram's reference to it. The images themselves stay on Telegram.",
        ],
        after: ["Anything else you write to the bot is not stored."],
      },
      { heading: "What it is used for", paragraphs: ["Only to make the bot work. There are no ads or analytics, and the data isn't sold or given to anyone else."] },
      {
        heading: "Who can see it",
        paragraphs: [
          "People in the same event can see its administrator's username, and may see your name next to a value you reported when there is a disagreement.",
          "The person who runs the bot can see everything stored, in order to fix problems.",
        ],
      },
      {
        heading: "Where it is",
        paragraphs: [
          `The bot and its database run on Cloudflare (${cloudflare("privacy policy")}), and messages go through Telegram (${telegram("privacy policy")}). Technical logs are kept for a few days, without the content of your messages.`,
          "These web pages use no cookies.",
        ],
      },
      {
        heading: "How long it is kept, and how to delete it",
        paragraphs: [
          "The data is kept until you delete it: send <code>/delete</code> to the bot. It takes you out of your current event and at once deletes your account, username, language and history. This can't be undone.",
          "The values you reported stay without your name or id, so that other people's passcode doesn't break. Messages already sent on Telegram aren't deleted, and Cloudflare's automatic backups can take up to 30 days to expire.",
          "<strong>24-hour block:</strong> after deleting your data you can't use the bot for 24 hours, so that nobody can come back to the same event as someone else. To apply it, only your Telegram id and the time the block ends are kept, with no link to your name, your events or what you reported. They are also deleted automatically, at most an hour after the block ends.",
          "After that you can use the bot again, and it starts storing your data from scratch.",
        ],
      },
      {
        heading: "Questions and other requests",
        paragraphs: [
          `<code>/events</code> shows the events you have been in. For a copy of your data, a correction or any question, contact ${OWNER} or open ${issue("an issue on GitHub")}, which is public.`,
        ],
      },
    ],
  },
  ca: {
    title: "Privacitat",
    description: "Què desa IFS Passcode Relay sobre tu, qui ho veu i com esborrar-ho.",
    updated: "Darrera actualització: 22 de desembre de 2026",
    back: "Torna a la pàgina principal",
    sections: [
      { heading: "Qui gestiona el bot", paragraphs: [`IFS Passcode Relay el gestiona ${OWNER}, agent d'Ingress, com a projecte personal i no comercial.`] },
      {
        heading: "Què es desa",
        items: [
          "<strong>El teu compte de Telegram:</strong> l'identificador numèric, el nom d'usuari, l'idioma en què fas servir el bot i quan el vas fer servir per primer cop.",
          "<strong>Els teus esdeveniments:</strong> aquells als quals t'uneixes o que administres, quan hi has entrat i n'has sortit, i la darrera activitat a l'actual.",
          "<strong>El que reportes:</strong> cada valor, la posició i la data, amb el teu nom d'usuari, o el nom de pila si no en tens.",
          "<strong>Moderació:</strong> si qui administra un esdeveniment t'ha marcat com a persona de confiança o ha descartat les teves aportacions.",
          "<strong>Fotos dels portals:</strong> qui ha enviat la imatge i la referència que en dona Telegram. Les imatges es queden a Telegram.",
        ],
        after: ["Qualsevol altra cosa que escriguis al bot no es desa."],
      },
      { heading: "Per a què serveix", paragraphs: ["Només perquè el bot funcioni. No hi ha anuncis ni analítiques, i les dades no es venen ni es donen a ningú més."] },
      {
        heading: "Qui ho pot veure",
        paragraphs: [
          "Les persones del mateix esdeveniment poden veure el nom d'usuari de qui l'administra, i poden veure el teu nom al costat d'un valor que hagis reportat quan hi ha desacord.",
          "Qui gestiona el bot pot veure tot el que es desa, per poder resoldre problemes.",
        ],
      },
      {
        heading: "On és",
        paragraphs: [
          `El bot i la base de dades són a Cloudflare (${cloudflare("política de privacitat")}), i els missatges passen per Telegram (${telegram("política de privacitat")}). Els registres tècnics es conserven uns quants dies, sense el contingut dels teus missatges.`,
          "Aquestes pàgines web no fan servir galetes.",
        ],
      },
      {
        heading: "Quant de temps es conserva i com esborrar-ho",
        paragraphs: [
          "Les dades es conserven fins que les esborres: envia <code>/delete</code> al bot. Et treu de l'esdeveniment actual i esborra al moment el compte, el nom d'usuari, l'idioma i l'historial. No es pot desfer.",
          "Els valors que has reportat es queden sense el teu nom ni identificador, perquè no es trenqui el passcode dels altres. Els missatges ja enviats a Telegram no s'esborren, i les còpies de seguretat automàtiques de Cloudflare poden trigar fins a 30 dies a caducar.",
          "<strong>Bloqueig de 24 hores:</strong> després d'esborrar les dades no pots fer servir el bot durant 24 hores, perquè ningú no pugui tornar al mateix esdeveniment com si fos una altra persona. Per aplicar-lo només es conserven el teu identificador de Telegram i l'hora en què s'acaba el bloqueig, sense cap relació amb el teu nom, els teus esdeveniments ni el que has reportat. També s'esborren automàticament, com a molt una hora després que s'acabi el bloqueig.",
          "Després pots tornar a fer servir el bot, que torna a desar les teves dades des de zero.",
        ],
      },
      {
        heading: "Dubtes i altres peticions",
        paragraphs: [
          `<code>/events</code> mostra els esdeveniments en què has participat. Per obtenir una còpia de les teves dades, corregir-les o qualsevol dubte, contacta amb ${OWNER} o obre ${issue("una incidència a GitHub")}, que és pública.`,
        ],
      },
    ],
  },
  es: {
    title: "Privacidad",
    description: "Qué guarda IFS Passcode Relay sobre ti, quién lo ve y cómo borrarlo.",
    updated: "Última actualización: 22 de diciembre de 2026",
    back: "Volver a la página principal",
    sections: [
      { heading: "Quién gestiona el bot", paragraphs: [`IFS Passcode Relay lo gestiona ${OWNER}, agente de Ingress, como proyecto personal y no comercial.`] },
      {
        heading: "Qué se guarda",
        items: [
          "<strong>Tu cuenta de Telegram:</strong> el identificador numérico, el nombre de usuario, el idioma en el que usas el bot y cuándo lo usaste por primera vez.",
          "<strong>Tus eventos:</strong> aquellos a los que te unes o que administras, cuándo entraste y saliste, y tu última actividad en el actual.",
          "<strong>Lo que reportas:</strong> cada valor, su posición y su fecha, con tu nombre de usuario, o tu nombre de pila si no tienes.",
          "<strong>Moderación:</strong> si quien administra un evento te ha marcado como persona de confianza o ha descartado tus aportaciones.",
          "<strong>Fotos de los portales:</strong> quién envió la imagen y la referencia que da Telegram. Las imágenes se quedan en Telegram.",
        ],
        after: ["Cualquier otra cosa que escribas al bot no se guarda."],
      },
      { heading: "Para qué se usa", paragraphs: ["Solo para que el bot funcione. No hay anuncios ni analíticas, y los datos no se venden ni se dan a nadie más."] },
      {
        heading: "Quién puede verlo",
        paragraphs: [
          "Las personas del mismo evento pueden ver el nombre de usuario de quien lo administra, y pueden ver tu nombre junto a un valor que hayas reportado cuando hay desacuerdo.",
          "Quien gestiona el bot puede ver todo lo que se guarda, para poder resolver problemas.",
        ],
      },
      {
        heading: "Dónde está",
        paragraphs: [
          `El bot y la base de datos están en Cloudflare (${cloudflare("política de privacidad")}), y los mensajes pasan por Telegram (${telegram("política de privacidad")}). Los registros técnicos se conservan unos días, sin el contenido de tus mensajes.`,
          "Estas páginas web no usan cookies.",
        ],
      },
      {
        heading: "Cuánto tiempo se conserva y cómo borrarlo",
        paragraphs: [
          "Los datos se conservan hasta que los borras: envía <code>/delete</code> al bot. Te saca del evento actual y borra al momento la cuenta, el nombre de usuario, el idioma y el historial. No se puede deshacer.",
          "Los valores que has reportado se quedan sin tu nombre ni identificador, para que no se rompa el passcode de los demás. Los mensajes ya enviados en Telegram no se borran, y las copias de seguridad automáticas de Cloudflare pueden tardar hasta 30 días en caducar.",
          "<strong>Bloqueo de 24 horas:</strong> después de borrar los datos no puedes usar el bot durante 24 horas, para que nadie pueda volver al mismo evento como si fuera otra persona. Para aplicarlo solo se conservan tu identificador de Telegram y la hora en que termina el bloqueo, sin ninguna relación con tu nombre, tus eventos ni lo que has reportado. También se borran automáticamente, como mucho una hora después de que termine el bloqueo.",
          "Después puedes volver a usar el bot, que empieza a guardar tus datos desde cero.",
        ],
      },
      {
        heading: "Dudas y otras peticiones",
        paragraphs: [
          `<code>/events</code> muestra los eventos en los que has participado. Para obtener una copia de tus datos, corregirlos o cualquier duda, contacta con ${OWNER} o abre ${issue("una incidencia en GitHub")}, que es pública.`,
        ],
      },
    ],
  },
  fr: {
    title: "Confidentialité",
    description: "Ce qu'IFS Passcode Relay conserve à votre sujet, qui le voit et comment le supprimer.",
    updated: "Dernière mise à jour : 22 décembre 2026",
    back: "Retour à la page d'accueil",
    sections: [
      { heading: "Qui gère le bot", paragraphs: [`IFS Passcode Relay est géré par ${OWNER}, agent d'Ingress, comme projet personnel et non commercial.`] },
      {
        heading: "Ce qui est conservé",
        items: [
          "<strong>Votre compte Telegram :</strong> son identifiant numérique, votre nom d'utilisateur, la langue dans laquelle vous utilisez le bot et la date de votre première utilisation.",
          "<strong>Vos événements :</strong> ceux que vous rejoignez ou administrez, quand vous y êtes entré et en êtes sorti, et votre dernière activité dans l'événement actuel.",
          "<strong>Ce que vous signalez :</strong> chaque valeur, sa position et sa date, avec votre nom d'utilisateur, ou votre prénom si vous n'en avez pas.",
          "<strong>Modération :</strong> si l'administrateur d'un événement vous a marqué comme personne de confiance ou a écarté vos contributions.",
          "<strong>Photos des portails :</strong> qui a envoyé l'image et la référence fournie par Telegram. Les images elles-mêmes restent sur Telegram.",
        ],
        after: ["Tout ce que vous écrivez d'autre au bot n'est pas conservé."],
      },
      { heading: "À quoi cela sert", paragraphs: ["Uniquement à faire fonctionner le bot. Il n'y a ni publicité ni mesure d'audience, et les données ne sont ni vendues ni transmises à d'autres."] },
      {
        heading: "Qui peut le voir",
        paragraphs: [
          "Les personnes du même événement peuvent voir le nom d'utilisateur de son administrateur, et peuvent voir votre nom à côté d'une valeur que vous avez signalée en cas de désaccord.",
          "La personne qui gère le bot peut voir tout ce qui est conservé, afin de résoudre les problèmes.",
        ],
      },
      {
        heading: "Où cela se trouve",
        paragraphs: [
          `Le bot et sa base de données sont hébergés par Cloudflare (${cloudflare("politique de confidentialité")}), et les messages passent par Telegram (${telegram("politique de confidentialité")}). Les journaux techniques sont conservés quelques jours, sans le contenu de vos messages.`,
          "Ces pages web n'utilisent pas de cookies.",
        ],
      },
      {
        heading: "Combien de temps, et comment tout supprimer",
        paragraphs: [
          "Les données sont conservées jusqu'à ce que vous les supprimiez : envoyez <code>/delete</code> au bot. Il vous retire de l'événement actuel et supprime immédiatement votre compte, votre nom d'utilisateur, votre langue et votre historique. C'est irréversible.",
          "Les valeurs que vous avez signalées restent, sans votre nom ni votre identifiant, pour ne pas casser le passcode des autres. Les messages déjà envoyés sur Telegram ne sont pas supprimés, et les sauvegardes automatiques de Cloudflare peuvent mettre jusqu'à 30 jours à expirer.",
          "<strong>Blocage de 24 heures :</strong> après avoir supprimé vos données, vous ne pouvez pas utiliser le bot pendant 24 heures, afin que personne ne puisse revenir dans le même événement en se faisant passer pour quelqu'un d'autre. Pour l'appliquer, seuls votre identifiant Telegram et l'heure de fin du blocage sont conservés, sans aucun lien avec votre nom, vos événements ou ce que vous avez signalé. Ils sont eux aussi supprimés automatiquement, au plus tard une heure après la fin du blocage.",
          "Vous pouvez ensuite utiliser à nouveau le bot, qui recommence à conserver vos données à partir de zéro.",
        ],
      },
      {
        heading: "Questions et autres demandes",
        paragraphs: [
          `<code>/events</code> affiche les événements auxquels vous avez participé. Pour obtenir une copie de vos données, les corriger ou poser une question, contactez ${OWNER} ou ouvrez ${issue("un ticket sur GitHub")}, qui est public.`,
        ],
      },
    ],
  },
  gl: {
    title: "Privacidade",
    description: "Que garda IFS Passcode Relay sobre ti, quen o ve e como borralo.",
    updated: "Última actualización: 22 de decembro de 2026",
    back: "Volver á páxina principal",
    sections: [
      { heading: "Quen xestiona o bot", paragraphs: [`IFS Passcode Relay xestiónao ${OWNER}, axente de Ingress, como proxecto persoal e non comercial.`] },
      {
        heading: "Que se garda",
        items: [
          "<strong>A túa conta de Telegram:</strong> o identificador numérico, o nome de usuario, o idioma no que usas o bot e cando o usaches por primeira vez.",
          "<strong>Os teus eventos:</strong> aqueles aos que te unes ou que administras, cando entraches e saíches, e a túa última actividade no actual.",
          "<strong>O que reportas:</strong> cada valor, a súa posición e a súa data, co teu nome de usuario, ou o teu nome de pía se non tes.",
          "<strong>Moderación:</strong> se quen administra un evento te marcou como persoa de confianza ou descartou as túas achegas.",
          "<strong>Fotos dos portais:</strong> quen enviou a imaxe e a referencia que dá Telegram. As imaxes quedan en Telegram.",
        ],
        after: ["Calquera outra cousa que lle escribas ao bot non se garda."],
      },
      { heading: "Para que se usa", paragraphs: ["Só para que o bot funcione. Non hai anuncios nin analíticas, e os datos non se venden nin se lle dan a ninguén máis."] },
      {
        heading: "Quen pode velo",
        paragraphs: [
          "As persoas do mesmo evento poden ver o nome de usuario de quen o administra, e poden ver o teu nome xunto a un valor que reportases cando hai desacordo.",
          "Quen xestiona o bot pode ver todo o que se garda, para poder resolver problemas.",
        ],
      },
      {
        heading: "Onde está",
        paragraphs: [
          `O bot e a base de datos están en Cloudflare (${cloudflare("política de privacidade")}), e as mensaxes pasan por Telegram (${telegram("política de privacidade")}). Os rexistros técnicos consérvanse uns días, sen o contido das túas mensaxes.`,
          "Estas páxinas web non usan cookies.",
        ],
      },
      {
        heading: "Canto tempo se conserva e como borralo",
        paragraphs: [
          "Os datos consérvanse ata que os borras: envíalle <code>/delete</code> ao bot. Sácate do evento actual e borra no momento a conta, o nome de usuario, o idioma e o historial. Non se pode desfacer.",
          "Os valores que reportaches quedan sen o teu nome nin identificador, para que non rompa o passcode dos demais. As mensaxes xa enviadas en Telegram non se borran, e as copias de seguridade automáticas de Cloudflare poden tardar ata 30 días en caducar.",
          "<strong>Bloqueo de 24 horas:</strong> despois de borrar os datos non podes usar o bot durante 24 horas, para que ninguén poida volver ao mesmo evento coma se fose outra persoa. Para aplicalo só se conservan o teu identificador de Telegram e a hora na que remata o bloqueo, sen ningunha relación co teu nome, os teus eventos nin o que reportaches. Tamén se borran automaticamente, como moito unha hora despois de que remate o bloqueo.",
          "Despois podes volver usar o bot, que comeza a gardar os teus datos desde cero.",
        ],
      },
      {
        heading: "Dúbidas e outras peticións",
        paragraphs: [
          `<code>/events</code> amosa os eventos nos que participaches. Para obter unha copia dos teus datos, corrixilos ou calquera dúbida, contacta con ${OWNER} ou abre ${issue("unha incidencia en GitHub")}, que é pública.`,
        ],
      },
    ],
  },
  eu: {
    title: "Pribatutasuna",
    description: "IFS Passcode Relay-k zuri buruz zer gordetzen duen, nork ikusten duen eta nola ezabatu.",
    updated: "Azken eguneratzea: 2026ko abenduaren 22a",
    back: "Itzuli orri nagusira",
    sections: [
      { heading: "Nork kudeatzen du bota", paragraphs: [`IFS Passcode Relay ${OWNER} Ingress agenteak kudeatzen du, proiektu pertsonal eta ez-komertzial gisa.`] },
      {
        heading: "Zer gordetzen den",
        items: [
          "<strong>Zure Telegram kontua:</strong> zenbakizko identifikatzailea, erabiltzaile-izena, bota zein hizkuntzatan erabiltzen duzun eta noiz erabili zenuen lehen aldiz.",
          "<strong>Zure ekitaldiak:</strong> zein ekitalditan sartzen zaren edo zein administratzen dituzun, noiz sartu eta irten zinen, eta unekoan izan duzun azken jarduera.",
          "<strong>Jakinarazten duzuna:</strong> balio bakoitza, bere posizioa eta data, zure erabiltzaile-izenarekin, edo zure izenarekin erabiltzaile-izenik ez baduzu.",
          "<strong>Moderazioa:</strong> ekitaldi baten administratzaileak fidagarritzat jo zaituen edo zure ekarpenak baztertu dituen.",
          "<strong>Portalen argazkiak:</strong> nork bidali duen irudia eta Telegramek ematen duen erreferentzia. Irudiak Telegramen geratzen dira.",
        ],
        after: ["Botari idazten diozun beste ezer ez da gordetzen."],
      },
      { heading: "Zertarako erabiltzen den", paragraphs: ["Botak funtziona dezan soilik. Ez dago iragarkirik ez analitikarik, eta datuak ez zaizkio inori saltzen ez ematen."] },
      {
        heading: "Nork ikus dezakeen",
        paragraphs: [
          "Ekitaldi bereko pertsonek administratzailearen erabiltzaile-izena ikus dezakete, eta desadostasuna dagoenean zure izena ikus dezakete jakinarazi duzun balio baten ondoan.",
          "Bota kudeatzen duenak gordetako guztia ikus dezake, arazoak konpontzeko.",
        ],
      },
      {
        heading: "Non dagoen",
        paragraphs: [
          `Bota eta datu-basea Cloudflare-n daude (${cloudflare("pribatutasun-politika")}), eta mezuak Telegram bidez doaz (${telegram("pribatutasun-politika")}). Erregistro teknikoak egun batzuez gordetzen dira, zure mezuen edukirik gabe.`,
          "Web orri hauek ez dute cookierik erabiltzen.",
        ],
      },
      {
        heading: "Zenbat denboraz gordetzen den eta nola ezabatu",
        paragraphs: [
          "Datuak ezabatzen dituzun arte gordetzen dira: bidali <code>/delete</code> botari. Uneko ekitalditik ateratzen zaitu eta berehala kontua, erabiltzaile-izena, hizkuntza eta historia ezabatzen ditu. Ezin da desegin.",
          "Jakinarazi dituzun balioak zure izenik eta identifikatzailerik gabe geratzen dira, besteen pasakodea hauts ez dadin. Telegramen jada bidalitako mezuak ez dira ezabatzen, eta Cloudflare-ren babeskopia automatikoek 30 egun arte behar izan ditzakete iraungitzeko.",
          "<strong>24 orduko blokeoa:</strong> datuak ezabatu ondoren ezin duzu bota erabili 24 orduz, inor ezin dadin ekitaldi berera beste norbait balitz bezala itzuli. Hori aplikatzeko, zure Telegram identifikatzailea eta blokeoa amaitzeko ordua bakarrik gordetzen dira, zure izenarekin, zure ekitaldiekin edo jakinarazi duzunarekin inolako loturarik gabe. Horiek ere automatikoki ezabatzen dira, blokeoa amaitu eta gehienez ordubetera.",
          "Ondoren bota berriro erabil dezakezu, eta zure datuak hutsetik gordetzen hasiko da.",
        ],
      },
      {
        heading: "Galderak eta beste eskaerak",
        paragraphs: [
          `<code>/events</code> komandoak parte hartu duzun ekitaldiak erakusten ditu. Zure datuen kopia bat nahi baduzu, zuzendu nahi badituzu edo galderaren bat baduzu, jarri harremanetan ${OWNER}-ekin edo ireki ${issue("GitHub-en intzidentzia bat")}, publikoa dena.`,
        ],
      },
    ],
  },
  pt: {
    title: "Privacidade",
    description: "O que o IFS Passcode Relay guarda sobre você, quem vê e como apagar.",
    updated: "Última atualização: 22 de dezembro de 2026",
    back: "Voltar à página principal",
    sections: [
      { heading: "Quem administra o bot", paragraphs: [`O IFS Passcode Relay é mantido por ${OWNER}, agente do Ingress, como projeto pessoal e não comercial.`] },
      {
        heading: "O que é guardado",
        items: [
          "<strong>Sua conta do Telegram:</strong> o identificador numérico, o nome de usuário, o idioma em que você usa o bot e quando o usou pela primeira vez.",
          "<strong>Seus eventos:</strong> aqueles em que você entra ou que administra, quando entrou e saiu, e sua última atividade no atual.",
          "<strong>O que você reporta:</strong> cada valor, sua posição e data, com seu nome de usuário, ou seu primeiro nome se não tiver um.",
          "<strong>Moderação:</strong> se quem administra um evento marcou você como pessoa de confiança ou descartou suas contribuições.",
          "<strong>Fotos dos portais:</strong> quem enviou a imagem e a referência dada pelo Telegram. As imagens ficam no Telegram.",
        ],
        after: ["Qualquer outra coisa que você escreva ao bot não é guardada."],
      },
      { heading: "Para que é usado", paragraphs: ["Apenas para o bot funcionar. Não há anúncios nem análises de uso, e os dados não são vendidos nem dados a mais ninguém."] },
      {
        heading: "Quem pode ver",
        paragraphs: [
          "As pessoas do mesmo evento podem ver o nome de usuário de quem o administra, e podem ver seu nome ao lado de um valor que você reportou quando há desacordo.",
          "Quem mantém o bot pode ver tudo o que é guardado, para poder resolver problemas.",
        ],
      },
      {
        heading: "Onde fica",
        paragraphs: [
          `O bot e o banco de dados ficam na Cloudflare (${cloudflare("política de privacidade")}), e as mensagens passam pelo Telegram (${telegram("política de privacidade")}). Os registros técnicos são mantidos por alguns dias, sem o conteúdo das suas mensagens.`,
          "Estas páginas web não usam cookies.",
        ],
      },
      {
        heading: "Por quanto tempo é guardado e como apagar",
        paragraphs: [
          "Os dados são guardados até que você os apague: envie <code>/delete</code> ao bot. Ele tira você do evento atual e apaga na hora a conta, o nome de usuário, o idioma e o histórico. Não é possível desfazer.",
          "Os valores que você reportou ficam sem seu nome nem identificador, para não quebrar o passcode dos outros. As mensagens já enviadas no Telegram não são apagadas, e as cópias de segurança automáticas da Cloudflare podem levar até 30 dias para expirar.",
          "<strong>Bloqueio de 24 horas:</strong> depois de apagar os dados, você não pode usar o bot durante 24 horas, para que ninguém possa voltar ao mesmo evento como se fosse outra pessoa. Para aplicá-lo, são guardados apenas seu identificador do Telegram e a hora em que o bloqueio termina, sem nenhuma relação com seu nome, seus eventos ou o que você reportou. Eles também são apagados automaticamente, no máximo uma hora depois do fim do bloqueio.",
          "Depois você pode usar o bot de novo, e ele começa a guardar seus dados do zero.",
        ],
      },
      {
        heading: "Dúvidas e outros pedidos",
        paragraphs: [
          `<code>/events</code> mostra os eventos em que você participou. Para obter uma cópia dos seus dados, corrigi-los ou tirar qualquer dúvida, entre em contato com ${OWNER} ou abra ${issue("uma issue no GitHub")}, que é pública.`,
        ],
      },
    ],
  },
  it: {
    title: "Privacy",
    description: "Che cosa conserva IFS Passcode Relay su di te, chi lo vede e come cancellarlo.",
    updated: "Ultimo aggiornamento: 22 dicembre 2026",
    back: "Torna alla pagina principale",
    sections: [
      { heading: "Chi gestisce il bot", paragraphs: [`IFS Passcode Relay è gestito da ${OWNER}, agente di Ingress, come progetto personale e non commerciale.`] },
      {
        heading: "Che cosa viene conservato",
        items: [
          "<strong>Il tuo account Telegram:</strong> l'identificativo numerico, il nome utente, la lingua in cui usi il bot e quando l'hai usato per la prima volta.",
          "<strong>I tuoi eventi:</strong> quelli a cui ti unisci o che amministri, quando sei entrato e uscito, e la tua ultima attività in quello attuale.",
          "<strong>Ciò che segnali:</strong> ogni valore, la sua posizione e la data, con il tuo nome utente, o il tuo nome di battesimo se non ne hai uno.",
          "<strong>Moderazione:</strong> se chi amministra un evento ti ha contrassegnato come persona fidata o ha scartato i tuoi contributi.",
          "<strong>Foto dei portali:</strong> chi ha inviato l'immagine e il riferimento fornito da Telegram. Le immagini restano su Telegram.",
        ],
        after: ["Qualsiasi altra cosa tu scriva al bot non viene conservata."],
      },
      { heading: "A che cosa serve", paragraphs: ["Solo a far funzionare il bot. Non ci sono pubblicità né statistiche, e i dati non vengono venduti né dati a nessun altro."] },
      {
        heading: "Chi può vederlo",
        paragraphs: [
          "Le persone dello stesso evento possono vedere il nome utente di chi lo amministra, e possono vedere il tuo nome accanto a un valore che hai segnalato quando c'è disaccordo.",
          "Chi gestisce il bot può vedere tutto ciò che viene conservato, per poter risolvere i problemi.",
        ],
      },
      {
        heading: "Dove si trova",
        paragraphs: [
          `Il bot e il database sono su Cloudflare (${cloudflare("informativa sulla privacy")}), e i messaggi passano per Telegram (${telegram("informativa sulla privacy")}). I registri tecnici vengono conservati per alcuni giorni, senza il contenuto dei tuoi messaggi.`,
          "Queste pagine web non usano cookie.",
        ],
      },
      {
        heading: "Per quanto tempo, e come cancellarlo",
        paragraphs: [
          "I dati vengono conservati finché non li cancelli: invia <code>/delete</code> al bot. Ti toglie dall'evento attuale e cancella subito l'account, il nome utente, la lingua e la cronologia. Non si può annullare.",
          "I valori che hai segnalato restano senza il tuo nome né identificativo, per non compromettere il passcode degli altri. I messaggi già inviati su Telegram non vengono cancellati, e i backup automatici di Cloudflare possono impiegare fino a 30 giorni per scadere.",
          "<strong>Blocco di 24 ore:</strong> dopo aver cancellato i dati non puoi usare il bot per 24 ore, perché nessuno possa tornare nello stesso evento come se fosse un'altra persona. Per applicarlo si conservano solo il tuo identificativo Telegram e l'ora in cui finisce il blocco, senza alcun legame con il tuo nome, i tuoi eventi o ciò che hai segnalato. Anche questi vengono cancellati automaticamente, al massimo un'ora dopo la fine del blocco.",
          "Dopo puoi usare di nuovo il bot, che ricomincia a conservare i tuoi dati da zero.",
        ],
      },
      {
        heading: "Domande e altre richieste",
        paragraphs: [
          `<code>/events</code> mostra gli eventi a cui hai partecipato. Per avere una copia dei tuoi dati, correggerli o per qualsiasi domanda, contatta ${OWNER} o apri ${issue("una segnalazione su GitHub")}, che è pubblica.`,
        ],
      },
    ],
  },
  de: {
    title: "Datenschutz",
    description: "Was IFS Passcode Relay über dich speichert, wer es sieht und wie du es löschst.",
    updated: "Zuletzt aktualisiert: 22. Dezember 2026",
    back: "Zurück zur Startseite",
    sections: [
      { heading: "Wer den Bot betreibt", paragraphs: [`IFS Passcode Relay wird von ${OWNER}, Ingress-Agent, als persönliches, nicht kommerzielles Projekt betrieben.`] },
      {
        heading: "Was gespeichert wird",
        items: [
          "<strong>Dein Telegram-Konto:</strong> die numerische ID, dein Benutzername, die Sprache, in der du den Bot nutzt, und wann du ihn zum ersten Mal genutzt hast.",
          "<strong>Deine Events:</strong> welchen du beitrittst oder welche du verwaltest, wann du beigetreten und ausgetreten bist, und wann du im aktuellen zuletzt aktiv warst.",
          "<strong>Was du meldest:</strong> jeder Wert mit Position und Datum, zusammen mit deinem Benutzernamen oder, falls du keinen hast, deinem Vornamen.",
          "<strong>Moderation:</strong> ob der Administrator eines Events dich als vertrauenswürdig markiert oder deine Beiträge verworfen hat.",
          "<strong>Portalfotos:</strong> wer das Bild geschickt hat und Telegrams Verweis darauf. Die Bilder selbst bleiben bei Telegram.",
        ],
        after: ["Alles andere, was du dem Bot schreibst, wird nicht gespeichert."],
      },
      { heading: "Wofür es genutzt wird", paragraphs: ["Nur damit der Bot funktioniert. Es gibt keine Werbung und keine Analysen, und die Daten werden weder verkauft noch an andere weitergegeben."] },
      {
        heading: "Wer es sehen kann",
        paragraphs: [
          "Personen im selben Event können den Benutzernamen des Administrators sehen, und bei Uneinigkeit können sie deinen Namen neben einem Wert sehen, den du gemeldet hast.",
          "Wer den Bot betreibt, kann alles Gespeicherte sehen, um Probleme beheben zu können.",
        ],
      },
      {
        heading: "Wo es liegt",
        paragraphs: [
          `Der Bot und seine Datenbank laufen bei Cloudflare (${cloudflare("Datenschutzerklärung")}), und die Nachrichten gehen über Telegram (${telegram("Datenschutzerklärung")}). Technische Protokolle werden einige Tage aufbewahrt, ohne den Inhalt deiner Nachrichten.`,
          "Diese Webseiten verwenden keine Cookies.",
        ],
      },
      {
        heading: "Wie lange es gespeichert wird und wie du es löschst",
        paragraphs: [
          "Die Daten bleiben gespeichert, bis du sie löschst: Sende <code>/delete</code> an den Bot. Er nimmt dich aus dem aktuellen Event und löscht sofort dein Konto, deinen Benutzernamen, deine Sprache und deinen Verlauf. Das lässt sich nicht rückgängig machen.",
          "Die von dir gemeldeten Werte bleiben ohne deinen Namen und deine ID erhalten, damit der Passcode der anderen nicht unbrauchbar wird. Bereits auf Telegram gesendete Nachrichten werden nicht gelöscht, und es kann bis zu 30 Tage dauern, bis Cloudflares automatische Sicherungen ablaufen.",
          "<strong>24-stündige Sperre:</strong> Nachdem du deine Daten gelöscht hast, kannst du den Bot 24 Stunden lang nicht nutzen, damit niemand als vermeintlich andere Person zum selben Event zurückkehren kann. Dafür werden nur deine Telegram-ID und das Ende der Sperre gespeichert, ohne Verbindung zu deinem Namen, deinen Events oder dem, was du gemeldet hast. Auch sie werden automatisch gelöscht, spätestens eine Stunde nach dem Ende der Sperre.",
          "Danach kannst du den Bot wieder nutzen, und er speichert deine Daten von vorn.",
        ],
      },
      {
        heading: "Fragen und andere Anliegen",
        paragraphs: [
          `<code>/events</code> zeigt die Events, an denen du teilgenommen hast. Für eine Kopie deiner Daten, eine Korrektur oder Fragen kontaktiere ${OWNER} oder eröffne ${issue("ein Issue auf GitHub")}, das öffentlich ist.`,
        ],
      },
    ],
  },
};

/** Renders the privacy page served at "/privacy", in the given language. */
export function renderPrivacyPage(lang: SupportedLanguage): string {
  const c = content[lang];
  const paragraphs = (list: string[] = []) => list.map((p) => `<p>${p}</p>`).join("\n");
  const sections = c.sections
    .map(
      (s) => `
    <section>
      <h2>${escapeHtml(s.heading)}</h2>
      ${paragraphs(s.paragraphs)}
      ${s.items ? `<ul>${s.items.map((item) => `<li>${item}</li>`).join("\n")}</ul>` : ""}
      ${paragraphs(s.after)}
    </section>`
    )
    .join("\n");

  return renderPage({
    lang,
    title: `${c.title} — IFS Passcode Relay`,
    description: c.description,
    body: `
    <header class="hero">
      <a href="/?lang=${lang}"><img class="logo" src="/logo.png" alt="IFS Passcode Relay"></a>
      <h1>${escapeHtml(c.title)}</h1>
      <p class="updated">${escapeHtml(c.updated)}</p>
    </header>
    ${sections}

    <footer>
      <p>${renderFooterLanguages(lang)}</p>
      <p><a href="/?lang=${lang}">${escapeHtml(c.back)}</a></p>
      <p>${escapeHtml(t(lang, "notice.trademark"))}</p>
    </footer>`,
  });
}

/** The page's name in a language, for links to it. */
export function privacyLinkText(lang: SupportedLanguage): string {
  return content[lang].title;
}
