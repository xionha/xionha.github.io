// ============================================================================
// CHANGELOG : petit bouton « Changelog » sous le menu de navigation, qui ouvre la liste des
// modifications de la documentation. Pour ajouter une mise à jour : nouvelle entrée EN HAUT de CHANGELOG.
// Chaque section : { titre, items: ['texte', …] }  (le texte peut contenir <b>…</b>)
// ============================================================================
const CHANGELOG = [
  {
    date: '17 décembre 2026',
    titre: 'Mise à jour : Double fente',
    sections: [
      { titre: 'Combat à deux armes', items: [
        "<b>Double fente (Deux armes)</b> coûte maintenant <b>1 PS</b> au lieu de 1 PA.",
      ]},
    ],
  },
  {
    date: '16 décembre 2026',
    titre: 'Mise à jour : Confusion et coût des contrôles',
    sections: [
      { titre: 'Confusion', items: [
        "L'état <b>Confus</b> ne peut plus être appliqué qu'<b>un tour sur deux</b> : un personnage qui devient Confus reçoit aussi l'état <b>Inébranlable</b> pendant <b>2 tours</b>, qui empêche de le rendre à nouveau Confus.",
      ]},
      { titre: 'Contrôles', items: [
        "Coûtent maintenant seulement <b>1 PS</b> (et plus de PA) : <b>Coup de bouclier</b>, <b>Renverser</b>, <b>Faucher les jambes</b>, <b>Tir de semonce</b>, <b>Éclair paralysant</b>, <b>Terreur Diurne</b>, <b>Désorientation synaptique</b>, <b>Frappe télékinétique</b>. Le coût en Mana ou en munitions ne change pas.",
        "Coûtent maintenant seulement <b>1 PA</b> (et plus de PS) : <b>Renversement (Deux armes)</b>, <b>Faucher les jambes (Deux armes)</b>, <b>Pierre d'éclat</b>.",
        "Pour rappel, un <b>Contrôle</b> ne peut être appliqué qu'<b>un tour sur trois</b> (la cible devient Incontrôlable pendant 3 tours).",
      ]},
    ],
  },
  {
    date: '3 décembre 2026',
    titre: 'Mise à jour : boucliers magiques, gadgets et Sorcellerie',
    sections: [
      { titre: 'Magie', items: [
        "Nouvelle formule du <b>coût en Mana des sorts élémentaires</b> : <b>max(Mana − Élément, 5)</b>. L'élément n'est plus divisé par 2, et le coût ne descend jamais sous 5. Par exemple, un sort à 20 Mana coûte 10 avec Sang 10, et 5 à partir de Sang 15.",
        "Les <b>boucliers magiques</b> durent maintenant <b>2 tours</b> (au lieu de jusqu'au prochain Commencer le tour).",
        "Difficultés de lancement harmonisées : <b>14</b> pour les boucliers qui agissent sur une seule défense, <b>18</b> pour ceux qui agissent sur les deux.",
        "<b>Voile Ignite</b> : DC 14. <b>Peau de Pierre</b> : DC <b>14</b> (au lieu de 18).",
        "<b>Bouclier Lumineux</b>, <b>Bouclier Arcanique</b>, <b>Bouclier de Corruption</b> : DC 18.",
        "<b>Bouclier Magique (M)</b> ne donne plus que <b>+10 Défense Magique</b>, et <b>Bouclier Magique (P)</b> que <b>+10 Défense</b>. Bouclier Magique garde +10 aux deux.",
      ]},
      { titre: 'Sorcellerie', items: [
        "<b>Se mutiler</b> fonctionne maintenant avec un <b>compteur</b> : on choisit le nombre de PV à sacrifier, au lieu de devoir le relancer 10 PV par 10 PV. Toujours <b>2 Corruption par PV</b> : 5 PV donnent 10 Corruption.",
        "Nouvelle aptitude <b>Mana Corrompu</b> (1 Action Spéciale, il faut au moins 1 Corruption) : convertit la Corruption en <b>Mana, à 1 pour 1</b>, elle aussi avec un compteur.",
      ]},
      { titre: 'Combat', items: [
        "Nouvelle aptitude <b>Taper dans les parties</b> : permet de fuir un combat quand on est désarmé, <b>uniquement en duel</b>. Comme pour la fuite, elle oppose votre vitesse à celle de l'adversaire.",
      ]},
      { titre: 'Corruption', items: [
        "<b>Purification</b> (prêtres) : retire maintenant <b>3 Corruption par point de Foi</b> dépensé, au lieu de 1.",
        "<b>Concert</b> : réduit aussi la Corruption des spectateurs de 25, comme Divertir et Émouvoir son auditoire.",
      ]},
      { titre: 'Objets', items: [
        "<b>Gadgets</b> (Lancer filet, Pierre d'éclat, Lancer flasque d'acide, Activer Siphon de Mana, Jeter culotte sale) : le jet reste 3d6 + la meilleure valeur entre Capacité de tir et Capacité de combat + Savoir Faire, mais le bonus de Savoir Faire est désormais <b>plafonné à +3</b>.",
        "<b>Prothèse</b> : les Ingénieurs peuvent la fabriquer (<b>75 points de projet</b>). On peut y équiper un gadget (Bombe Incendiaire, Flèche Barbelée ou Filet), utilisable <b>deux fois</b> pour une action simple. Elle utilise la meilleure stat de combat du personnage.",
      ]},
    ],
  },
  {
    date: '24 novembre 2026',
    titre: 'Mise à jour : arts martiaux, prothèses et équilibrage',
    sections: [
      { titre: 'Nouveautés', items: [
        "<b>Arts martiaux</b> : nouvelle Maîtrise <b>Voie du Poing et du Pied</b>. Elle donne Ciel Sans Nuages et Infusion de Chi, et débloque Pied Sauté, Double Pied et Bond. Jet d'attaque : 3d6 + la meilleure valeur entre Incantation et Capacité de combat.",
        "Nouvelle arme <b>Ceste</b> (+25 Dégâts contondants). Avec la Voie du Poing et du Pied, elle débloque Croc du Dragon de l'Ombre et Paume des trois souffles.",
        "<b>Prothèses</b> : nouvel objet (emplacement 2H) qui donne Coup de Lame (Prothèse) et Recharge Prothèse. Lance-Flamme, Lance-Filet et Tir (Prothèse) existent aussi, mais aucune source ne les donne encore.",
        "<b>Parchemins de Transport</b> (Home et Telith) : téléportation. Interdit de les utiliser pour fuir une capture.",
      ]},
      { titre: 'Magie', items: [
        "<b>Trait de Foudre, Foudroiement, Tornade</b> : coût en Mana de 20 à <b>15</b> (15 − Air/2).",
        "<b>Bourrasque</b> : coûte maintenant <b>1 PA</b> au lieu d'1 Action Spéciale, et <b>10 Mana</b> au lieu de 30.",
        "<b>Liens de sang</b> : le coût en Mana n'a plus de minimum de 5.",
        "<b>Bulle Curatrice</b> : soigne (Dégâts Magiques + Eau) × <b>0,8</b> au lieu de × 0,5.",
      ]},
      { titre: 'Combat', items: [
        "<b>Tir de Pistolet</b> : portée de 6 à <b>4 Tiles</b>.",
        "<b>Attrapper</b> et <b>Coup de tête</b> sont supprimés.",
      ]},
      { titre: 'Corruption', items: [
        "<b>Divertir son auditoire</b> : rapporte <b>40</b> pièces de bronze au lieu de 20 et réduit la Corruption des spectateurs de 25.",
        "<b>Emouvoir son auditoire</b> : réduit la Corruption des spectateurs de 25.",
        "<b>Boire spiritueux</b> : réduit la Corruption de 20.",
      ]},
      { titre: 'Personnages', items: [
        "<b>Sirène</b> : ne donne plus Air −5 / Eau +5.",
      ]},
    ],
  },
];

(function(){
  const nav = document.querySelector('nav[aria-label="Pages"]');
  if (!nav || !CHANGELOG.length) return;

  const css = document.createElement('style');
  css.textContent = `
  .cl-wrap{ display:flex; justify-content:center; margin-top: 10px; }
  .cl-btn{
    font-family: var(--font-display, serif); font-size: 10.5px; letter-spacing: 2px; text-transform: uppercase;
    color: var(--text-faint, #8a7d68); background: transparent; cursor: pointer;
    border: 1px solid var(--border, #3a3226); border-radius: 999px; padding: 4px 12px;
    transition: color .15s, border-color .15s;
  }
  .cl-btn:hover, .cl-btn:focus-visible{ color: var(--gold, #d9a441); border-color: var(--bronze, #8c6a3c); outline: none; }
  .cl-dialog{
    width: min(680px, calc(100vw - 32px)); max-height: min(80vh, 760px); padding: 0;
    background: var(--surface, #1b1712); color: var(--text, #e8dcc4);
    border: 1px solid var(--border-bright, #5a4a34); border-radius: 10px;
    box-shadow: 0 20px 60px rgba(0,0,0,.6); font-family: var(--font-body, Georgia, serif);
    text-align: left;
  }
  .cl-dialog::backdrop{ background: rgba(0,0,0,.55); }
  .cl-head{
    position: sticky; top: 0; display:flex; align-items:center; justify-content:space-between;
    padding: 14px 20px; background: var(--surface, #1b1712); border-bottom: 1px solid var(--border, #3a3226);
  }
  .cl-head h2{ margin:0; font-family: var(--font-display, serif); font-size: 16px; letter-spacing: 2px; text-transform: uppercase; color: var(--gold, #d9a441); }
  .cl-close{ background:none; border:none; color: var(--text-dim, #b5a68a); font-size: 18px; cursor:pointer; padding: 2px 6px; }
  .cl-close:hover{ color: var(--text, #e8dcc4); }
  .cl-body{ padding: 6px 20px 20px; }
  .cl-entry + .cl-entry{ border-top: 1px solid var(--border, #3a3226); margin-top: 18px; }
  .cl-date{ margin: 16px 0 2px; font-family: var(--font-display, serif); font-size: 11px; letter-spacing: 1.5px; text-transform: uppercase; color: var(--text-faint, #8a7d68); }
  .cl-title{ margin: 0 0 6px; font-size: 18px; font-weight: 600; color: var(--bronze-bright, #e0b46a); }
  .cl-sec{ margin: 12px 0 4px; font-family: var(--font-display, serif); font-size: 12px; letter-spacing: 1.5px; text-transform: uppercase; color: var(--text-dim, #b5a68a); }
  .cl-body ul{ margin: 0; padding-left: 20px; }
  .cl-body li{ margin: 4px 0; line-height: 1.45; font-size: 15.5px; }
  .cl-body b{ color: var(--text, #e8dcc4); font-weight: 600; }
  `;
  document.head.appendChild(css);

  const wrap = document.createElement('div');
  wrap.className = 'cl-wrap';
  wrap.innerHTML = '<button type="button" class="cl-btn" aria-haspopup="dialog">Changelog</button>';
  nav.insertAdjacentElement('afterend', wrap);

  const dlg = document.createElement('dialog');
  dlg.className = 'cl-dialog';
  dlg.setAttribute('aria-label', 'Changelog');
  dlg.innerHTML = `
    <div class="cl-head"><h2>Changelog</h2><button type="button" class="cl-close" aria-label="Fermer">✕</button></div>
    <div class="cl-body">${CHANGELOG.map(e => `
      <section class="cl-entry">
        <p class="cl-date">${e.date}</p>
        <h3 class="cl-title">${e.titre}</h3>
        ${e.sections.map(s => `<h4 class="cl-sec">${s.titre}</h4><ul>${s.items.map(i => `<li>${i}</li>`).join('')}</ul>`).join('')}
      </section>`).join('')}
    </div>`;
  document.body.appendChild(dlg);

  wrap.querySelector('.cl-btn').addEventListener('click', () => dlg.showModal());
  dlg.querySelector('.cl-close').addEventListener('click', () => dlg.close());
  dlg.addEventListener('click', e => { if (e.target === dlg) dlg.close(); }); // clic sur le fond
})();
