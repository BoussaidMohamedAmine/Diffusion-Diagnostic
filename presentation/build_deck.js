// Génère la présentation IND-3 (PowerPoint éditable) à partir des résultats réels.
// Usage : node build_deck.js   (depuis le dossier presentation/)
const path = require("path");
const pptxgen = require("pptxgenjs");
// apply_theme.js : copie locale de l outil d application du thème
const { applyTheme } = require("./apply_theme.js");

const FIG = (f) => path.join(__dirname, "..", "figures", f);
const OUT = path.join(__dirname, "SDIA2026_IND-3_NomDuGroupe_presentation.pptx");

const THEME = {
  name: "IND3 Inspection",
  headFontFace: "Cambria",
  bodyFontFace: "Calibri",
  colors: {
    dk1: "1B1F24", lt1: "FFFFFF", dk2: "26323C", lt2: "EEF1F4",
    accent1: "D9822B", // ambre (synthétique / alerte)
    accent2: "3C6E91", // bleu acier (réel)
    accent3: "6A9B5E", // vert (augmentation classique)
    accent4: "8C96A0", // gris (PatchCore seul)
    accent5: "B04A3A", // rouge (perte)
    accent6: "5B4E7A",
    hlink: "3C6E91", folHlink: "5B4E7A",
  },
};
const HEX = THEME.colors;

const pres = new pptxgen();
pres.layout = "LAYOUT_WIDE"; // 13.33 x 7.5
pres.theme = { headFontFace: THEME.headFontFace, bodyFontFace: THEME.bodyFontFace };
pres.title = "IND-3 — Défauts synthétiques par diffusion";
pres.subject = "Projet de fin de module IA avancée, ENSET Mohammedia";
const C = pres.SchemeColor;
const W = 13.333;

// ---------- layouts ----------
pres.defineSlideMaster({
  title: "TITRE",
  background: { color: C.text2 },
  objects: [
    { placeholder: { options: { name: "title", type: "title", x: 0.8, y: 2.0, w: 11.7, h: 1.9, fontSize: 38, bold: true, color: C.background1, valign: "bottom", align: "left" }, text: "" } },
    { placeholder: { options: { name: "body", type: "body", x: 0.8, y: 4.1, w: 11.7, h: 1.6, fontSize: 18, color: C.background2, valign: "top" }, text: "" } },
  ],
});
pres.defineSlideMaster({
  title: "CONTENU",
  background: { color: C.background1 },
  margin: [0.5, 0.6, 0.6, 0.6],
  objects: [
    { placeholder: { options: { name: "title", type: "title", x: 0.6, y: 0.35, w: 12.1, h: 0.9, fontSize: 30, bold: true, color: C.text2, valign: "middle", align: "left" }, text: "" } },
    { text: { text: "IND-3 · Défauts synthétiques par diffusion · ENSET 2025–2026", options: { x: 0.6, y: 7.0, w: 8, h: 0.3, fontSize: 10, color: C.accent4 } } },
  ],
  slideNumber: { x: 12.2, y: 7.0, w: 0.6, h: 0.3, fontSize: 10, color: C.accent4, align: "right" },
});

const T = (slide, text, opts) => slide.addText(text, { isTextBox: true, fontSize: 16, color: C.text1, valign: "top", margin: 0.05, ...opts });
const card = (slide, x, y, w, h, fill, name) =>
  slide.addShape(pres.shapes.ROUNDED_RECTANGLE, { x, y, w, h, rectRadius: 0.08, fill: { color: fill }, line: { color: fill }, objectName: name });
const img = (slide, f, x, y, w, pxW, pxH, alt) => slide.addImage({ path: FIG(f), x, y, w, h: (w * pxH) / pxW, altText: alt });
const stat = (slide, x, y, w, big, small, color, name) => {
  T(slide, big, { x, y, w, h: 0.9, fontSize: 40, bold: true, color, fontFace: "Cambria", objectName: name + "_val" });
  T(slide, small, { x, y: y + 0.9, w, h: 0.7, fontSize: 14, color: C.text2, objectName: name + "_lbl" });
};
const bullets = (items, size = 16) =>
  items.map((t, i) => ({ text: t, options: { bullet: true, breakLine: i < items.length - 1, paraSpaceAfter: 8, fontSize: size } }));

// ---------- 1. Titre ----------
pres.addSection({ title: "Introduction" });
let s = pres.addSlide({ masterName: "TITRE", sectionTitle: "Introduction" });
s.addText("Les défauts synthétiques par diffusion améliorent-ils la détection de défauts rares ?", { placeholder: "title" });
s.addText("Sujet IND-3 · Module IA avancée · Pr. Soufiane HAMIDA\nENSET Mohammedia · 2025–2026 · Prénom NOM, Prénom NOM", { placeholder: "body" });
s.addNotes("Présentation du sujet IND-3. Annoncer d'emblée que le résultat est négatif mais solidement établi.");

// ---------- 2. Question ----------
s = pres.addSlide({ masterName: "CONTENU", sectionTitle: "Introduction" });
s.addText("Une question falsifiable", { placeholder: "title" });
T(s, "Ajouter des défauts générés par diffusion améliore-t-il la détection de défauts rares, ou ne fait-il que dupliquer les cas déjà présents ?", { x: 0.6, y: 1.4, w: 12.1, h: 0.9, fontSize: 20, italic: true, color: C.text2 });
card(s, 0.6, 2.6, 5.85, 3.8, C.background2, "carte_rq1");
T(s, "RQ1 · Utilité", { x: 0.9, y: 2.8, w: 5.3, h: 0.5, fontSize: 22, bold: true, color: C.accent2 });
T(s, bullets(["Gain d'AUROC / AUPRO sur des types de défaut absents de l'entraînement", "Comparé au réel seul (R1) ET à l'augmentation classique (R2), à budget égal", "Réfutée si l'IC 95 % de R3 − R2 contient 0 ou est négatif"]), { x: 0.9, y: 3.4, w: 5.3, h: 2.9 });
card(s, 6.85, 2.6, 5.85, 3.8, C.background2, "carte_rq2");
T(s, "RQ2 · Risque et fidélité", { x: 7.15, y: 2.8, w: 5.3, h: 0.5, fontSize: 22, bold: true, color: C.accent1 });
T(s, bullets(["Les synthétiques sont-ils des quasi-duplicats des K défauts connus ?", "Seuil calibré sur la variabilité réel → réel (DINOv2)", "Témoin positif : les copies augmentées doivent être détectées"]), { x: 7.15, y: 3.4, w: 5.3, h: 2.9 });
s.addNotes("Les deux questions et leurs critères de réfutation ont été fixés dans configs/protocol.yaml avant toute exécution.");

// ---------- 3. Données ----------
s = pres.addSlide({ masterName: "CONTENU", sectionTitle: "Introduction" });
s.addText("Simuler la rareté sur MVTec AD", { placeholder: "title" });
T(s, bullets(["« Rare » = type de défaut jamais vu : la moitié des types les moins fréquents, règle déterministe", "K = 3 défauts réels étiquetés par type connu, retirés du test", "bottle exclue : plafond (AUROC ≈ 1) déjà atteint", "Test utilisé une seule fois, après gel du protocole"], 16), { x: 0.6, y: 1.5, w: 5.4, h: 4.5 });
const hdr = (t) => ({ text: t, options: { bold: true, color: C.background1, fill: { color: C.text2 } } });
s.addTable([
  [hdr("Catégorie"), hdr("Types connus"), hdr("Types rares"), hdr("Test : rares / connus / normaux")],
  ["cable", "4 (bent_wire, cable_swap…)", "4 (combined, poke_insulation…)", "41 / 39 / 58"],
  ["transistor", "2 (damaged_case, misplaced)", "2 (bent_lead, cut_lead)", "20 / 14 / 60"],
  ["screw", "3 (scratch_head…)", "2 (thread_side, thread_top)", "46 / 64 / 41"],
], { x: 6.3, y: 1.6, w: 6.4, colW: [1.1, 1.9, 1.9, 1.5], fontSize: 13, color: C.text1, border: { type: "solid", pt: 0.5, color: "C8CED4" }, valign: "middle", objectName: "tableau_split" });
s.addNotes("Splits générés par build_splits(), graine 0, enregistrés dans configs/splits.json.");

// ---------- 4. Protocole ----------
pres.addSection({ title: "Méthode" });
s = pres.addSlide({ masterName: "CONTENU", sectionTitle: "Méthode" });
s.addText("Trois régimes à budget égal", { placeholder: "title" });
img(s, "fig_protocole.png", 0.9, 1.35, 11.5, 1584, 550, "Schéma du protocole expérimental");
const reg = [["R1 · réel seul", "train/good + K défauts réels", C.accent2], ["R2 · + augmentation classique", "+120 copies : rotation, translation, échelle, luminosité, flou (sans flip)", C.accent3], ["R3 · + synthétique", "+120 défauts SD v1.5 Inpainting, masques enregistrés", C.accent1]];
reg.forEach(([a, b, col], i) => {
  const x = 0.6 + i * 4.1;
  card(s, x, 5.5, 3.9, 1.3, C.background2, "regime_" + (i + 1));
  T(s, a, { x: x + 0.2, y: 5.6, w: 3.5, h: 0.4, fontSize: 16, bold: true, color: col });
  T(s, b, { x: x + 0.2, y: 6.0, w: 3.5, h: 0.75, fontSize: 13 });
});

// ---------- 5. Générateur + témoin ----------
s = pres.addSlide({ masterName: "CONTENU", sectionTitle: "Méthode" });
s.addText("Générateur et témoin d'inpainting", { placeholder: "title" });
T(s, "Générateur", { x: 0.6, y: 1.4, w: 5.8, h: 0.5, fontSize: 20, bold: true, color: C.accent1 });
T(s, bullets(["Stable Diffusion v1.5 Inpainting, sans fine-tuning", "30 pas, guidance 7.5, 512 px ; masque procédural dans la région de l'objet", "Prompts : types connus ou « dommage » générique, jamais les types rares", "Un jeu de 120 images par graine (42, 43, 44)"]), { x: 0.6, y: 1.95, w: 5.8, h: 3.6 });
card(s, 6.9, 1.4, 5.8, 3.4, C.background2, "carte_temoin");
T(s, "Le témoin : contrôle clé", { x: 7.2, y: 1.6, w: 5.2, h: 0.5, fontSize: 20, bold: true, color: C.text2 });
T(s, bullets(["Mêmes images de base, mêmes masques, mêmes graines que R3", "Prompt : « clean intact undamaged surface »", "Si témoin ≈ R3, le contenu « défaut » n'a pas d'effet : seul l'inpainting compte"]), { x: 7.2, y: 2.2, w: 5.2, h: 3.6 });
s.addNotes("2160 images générées au total (défaut + témoin, 3 graines, 3 catégories), environ 3 s par image sur RTX 5070.");

// ---------- 6. Détecteur et règle ----------
s = pres.addSlide({ masterName: "CONTENU", sectionTitle: "Méthode" });
s.addText("Détecteur, métriques et règle de décision", { placeholder: "title" });
const cols = [
  ["Détecteur", ["WideResNet50-2, couches 2 + 3", "PatchCore (coreset 10 %) + tête logistique sur patchs", "Fusion de cartes z-normalisées sur des normaux de validation", "Aucun réglage d'hyperparamètre"]],
  ["Métriques", ["AUROC image, AUROC pixel, AUPRO (FPR ≤ 0,3)", "Sous-ensembles : rares (principal), connus, tous", "KID, couverture, distance au plus proche voisin (DINOv2)"]],
  ["Règle (figée)", ["3 graines, moyenne ± écart-type", "Gain ou perte seulement si : IC 95 % bootstrap apparié excluant 0 ET |écart| > écart-type entre graines", "Sinon : non significatif"]],
];
cols.forEach(([h, items], i) => {
  const x = 0.6 + i * 4.1;
  card(s, x, 1.45, 3.9, 4.3, C.background2, "colonne_" + i);
  T(s, h, { x: x + 0.2, y: 1.6, w: 3.5, h: 0.5, fontSize: 20, bold: true, color: C.text2 });
  T(s, bullets(items, 15), { x: x + 0.2, y: 2.2, w: 3.5, h: 4.3 });
});

// ---------- 7. Résultat principal (graphique natif) ----------
pres.addSection({ title: "Résultats" });
s = pres.addSlide({ masterName: "CONTENU", sectionTitle: "Résultats" });
s.addText("R3 n'améliore jamais la détection des défauts rares", { placeholder: "title" });
s.addChart(pres.charts.BAR, [
  { name: "PatchCore seul", labels: ["cable", "transistor", "screw"], values: [0.956, 0.982, 0.920] },
  { name: "R1 réel", labels: ["cable", "transistor", "screw"], values: [0.947, 0.987, 0.934] },
  { name: "R2 aug. classique", labels: ["cable", "transistor", "screw"], values: [0.949, 0.989, 0.918] },
  { name: "R3 synthétique", labels: ["cable", "transistor", "screw"], values: [0.923, 0.982, 0.850] },
], {
  x: 0.6, y: 1.35, w: 8.0, h: 5.4, barDir: "col", barGrouping: "clustered",
  chartColors: [HEX.accent4, HEX.accent2, HEX.accent3, HEX.accent1],
  valAxisMinVal: 0.8, valAxisMaxVal: 1.0, valAxisMajorUnit: 0.05, valAxisLabelFormatCode: "0.00",
  showValue: true, dataLabelPosition: "outEnd", dataLabelFormatCode: "0.000", dataLabelFontSize: 9, dataLabelFontFace: "+mn-lt",
  catAxisLabelFontFace: "+mn-lt", valAxisLabelFontFace: "+mn-lt", catAxisLabelFontSize: 13, valAxisLabelFontSize: 11,
  catAxisLabelColor: HEX.dk2, valAxisLabelColor: HEX.dk2, valGridLine: { color: "DDE2E6", size: 0.5 }, catGridLine: { style: "none" },
  showLegend: true, legendPos: "b", legendFontFace: "+mn-lt", legendFontSize: 12,
  showTitle: true, title: "AUPRO sur les types rares (moyenne sur 3 graines)", titleFontFace: "+mn-lt", titleFontSize: 14, titleColor: HEX.dk2,
  objectName: "graphique_aupro_rares",
});
stat(s, 9.0, 1.5, 3.8, "−0,086", "AUROC image rares, screw (R3 − R1), IC 95 % [−0,144 ; −0,041]", C.accent5, "stat_screw");
stat(s, 9.0, 3.3, 3.8, "−0,024", "AUPRO rares, cable (R3 − R1), significatif", C.accent5, "stat_cable");
stat(s, 9.0, 5.1, 3.8, "< 0", "Gain relatif vs augmentation classique, dans les 3 catégories", C.accent1, "stat_relatif");

// ---------- 8. IC ----------
s = pres.addSlide({ masterName: "CONTENU", sectionTitle: "Résultats" });
s.addText("Aucun intervalle de confiance ne montre un gain de R3", { placeholder: "title" });
img(s, "fig_deltas_ic95.png", 0.7, 1.35, 11.9, 1440, 560, "Écarts appariés et IC 95 % bootstrap");
T(s, "R2 − R1 : gain sur cable (AUROC +0,012) · R3 − R2 : perte sur cable et screw · transistor proche du plafond, écarts < 0,01", { x: 0.7, y: 6.15, w: 11.9, h: 0.6, fontSize: 15, color: C.text2 });

// ---------- 9. Ablations : témoin + dose ----------
s = pres.addSlide({ masterName: "CONTENU", sectionTitle: "Résultats" });
s.addText("Le prompt « défaut » n'a aucun effet mesurable", { placeholder: "title" });
s.addChart(pres.charts.LINE, [
  { name: "cable", labels: ["0", "30", "60", "120"], values: [0.985, 0.971, 0.977, 0.970] },
  { name: "transistor", labels: ["0", "30", "60", "120"], values: [1.0, 0.999, 0.997, 0.998] },
  { name: "screw", labels: ["0", "30", "60", "120"], values: [0.969, 0.896, 0.888, 0.883] },
], {
  x: 0.6, y: 1.35, w: 6.6, h: 5.3, chartColors: [HEX.accent2, HEX.accent3, HEX.accent1], lineSize: 2.5, lineDataSymbol: "circle", lineDataSymbolSize: 8,
  valAxisMinVal: 0.85, valAxisMaxVal: 1.0, valAxisLabelFormatCode: "0.00",
  catAxisLabelFontFace: "+mn-lt", valAxisLabelFontFace: "+mn-lt", catAxisLabelFontSize: 13, valAxisLabelFontSize: 11,
  catAxisLabelColor: HEX.dk2, valAxisLabelColor: HEX.dk2, valGridLine: { color: "DDE2E6", size: 0.5 }, catGridLine: { style: "none" },
  showCatAxisTitle: true, catAxisTitle: "Nombre de synthétiques ajoutés à R1", catAxisTitleFontSize: 12, catAxisTitleColor: HEX.dk2, catAxisTitleFontFace: "+mn-lt",
  showLegend: true, legendPos: "b", legendFontFace: "+mn-lt", legendFontSize: 12,
  showTitle: true, title: "AUROC image, types rares", titleFontFace: "+mn-lt", titleFontSize: 14, titleColor: HEX.dk2,
  objectName: "graphique_dose",
});
card(s, 7.6, 1.45, 5.1, 1.9, C.background2, "carte_temoin_r3");
T(s, "Témoin « surface intacte » vs R3", { x: 7.85, y: 1.6, w: 4.6, h: 0.45, fontSize: 18, bold: true, color: C.text2 });
T(s, "Écarts < 0,005 (AUROC et AUPRO), non significatifs dans les 3 catégories", { x: 7.85, y: 2.1, w: 4.6, h: 1.5, fontSize: 16 });
T(s, bullets(["screw : l'essentiel de la chute dès 30 images", "Synthétique seul < PatchCore seul (AUPRO −0,05 à −0,11)", "Filtrer les quasi-duplicats : aucun effet", "Post hoc « visibles » : perte réduite, pas annulée"], 15), { x: 7.6, y: 3.7, w: 5.1, h: 2.9 });

// ---------- 10. Duplication ----------
s = pres.addSlide({ masterName: "CONTENU", sectionTitle: "Résultats" });
s.addText("Pas de duplication des défauts connus", { placeholder: "title" });
stat(s, 0.6, 1.4, 3.6, "0–3 %", "quasi-duplicats parmi les synthétiques (R3)", C.accent1, "stat_dup_r3");
stat(s, 4.6, 1.4, 3.6, "15–40 %", "parmi les copies augmentées (R2) : la métrique est sensible", C.accent3, "stat_dup_r2");
stat(s, 8.6, 1.4, 4.1, "0 %", "critère relatif d1/d2 < 1/3 (Gu et al.) pour R3", C.accent2, "stat_gu");
img(s, "fig_distances_duplication.png", 0.7, 3.25, 11.9, 1440, 460, "Distances au plus proche défaut réel connu");
s.addNotes("Seuil tau = 5e centile des distances entre défauts réels tenus à l'écart et les K défauts connus. Embeddings DINOv2-small sur des découpes centrées sur le défaut.");

// ---------- 11. Fidélité ----------
s = pres.addSlide({ masterName: "CONTENU", sectionTitle: "Résultats" });
s.addText("…mais ce ne sont pas des défauts non plus", { placeholder: "title" });
img(s, "fig_exemples.png", 0.6, 1.3, 8.4, 1440, 780, "Original, images générées (consigne défaut / intact), changements, vrais défauts");
T(s, "Écart médian dans le masque (niveaux de gris)", { x: 9.3, y: 1.35, w: 3.5, h: 0.7, fontSize: 15, bold: true, color: C.text2 });
s.addTable([
  [hdr(""), hdr("vs source"), hdr("vs témoin")],
  ["cable", "12,3", "3,2"], ["transistor", "3,2", "1,1"], ["screw", "6,8", "1,9"],
], { x: 9.3, y: 2.1, w: 3.5, colW: [1.3, 1.1, 1.1], fontSize: 13, color: C.text1, border: { type: "solid", pt: 0.5, color: "C8CED4" }, objectName: "tableau_ecarts" });
T(s, bullets(["KID et couverture : synthétique ≈ témoin partout", "69 % des inpaintings transistor changent la zone de moins de 5 niveaux"], 14), { x: 9.3, y: 4.2, w: 3.5, h: 2.5 });

// ---------- 12. Erreurs ----------
s = pres.addSlide({ masterName: "CONTENU", sectionTitle: "Résultats" });
s.addText("R3 multiplie les défauts manqués et les fausses alarmes", { placeholder: "title" });
s.addTable([
  [hdr("Taux (moyenne 3 catégories)"), hdr("R1"), hdr("R2"), hdr("R3")],
  ["Défauts rares manqués", "7,2 %", "11,1 %", "14,5 %"],
  ["Défauts connus manqués", "0,7 %", "0,8 %", "7,8 %"],
  ["Défauts minuscules (< 0,5 % de surface) manqués", "19,7 %", "23,6 %", "26,4 %"],
  ["Faux positifs sur normaux", "4,2 %", "1,7 %", "7,0 %"],
], { x: 0.6, y: 1.5, w: 7.4, colW: [4.4, 1.0, 1.0, 1.0], fontSize: 14, color: C.text1, border: { type: "solid", pt: 0.5, color: "C8CED4" }, objectName: "tableau_erreurs" });
card(s, 8.4, 1.5, 4.3, 4.1, C.background2, "carte_familles");
T(s, "Familles d'erreurs", { x: 8.65, y: 1.65, w: 3.8, h: 0.45, fontSize: 18, bold: true, color: C.text2 });
T(s, bullets(["screw, défauts fins : thread_side 29 → 48 % manqués ; scratch_head 2 → 30 %", "Minuscules : limite de la grille 32×32, quel que soit le régime", "Logiques : cable_swap 0 → 11 % avec R3", "Fausses alarmes screw : 4,1 → 13,8 %"], 14), { x: 8.65, y: 2.2, w: 3.8, h: 3.3 });
T(s, "Seuil : 99e centile des scores sur les normaux de validation (aucune information du test)", { x: 0.6, y: 4.4, w: 7.4, h: 0.6, fontSize: 13, italic: true, color: C.accent4 });

// ---------- 13. Limites ----------
pres.addSection({ title: "Conclusion" });
s = pres.addSlide({ masterName: "CONTENU", sectionTitle: "Conclusion" });
s.addText("Limites et menaces à la validité", { placeholder: "title" });
const lim = [
  ["Un générateur", "SD v1.5 Inpainting sans fine-tuning : la conclusion ne couvre pas les méthodes adaptées au domaine"],
  ["Un détecteur", "Tête linéaire + PatchCore ; aucun réglage d'hyperparamètre"],
  ["Étiquettes", "Masque dilaté = défaut, même si l'inpainting n'a rien changé"],
  ["Portée", "3 catégories MVTec AD, K = 3, une seule sélection des K ; VisA non testé"],
  ["Mesures", "FID indicatif (n < 120) ; KID non interprétable pour K ; pas d'évaluation humaine"],
  ["Post hoc", "Configuration « visibles » ajoutée après inspection : exploratoire, déclarée (amendement 1)"],
];
lim.forEach(([h, d], i) => {
  const col = i % 2, row = Math.floor(i / 2);
  const x = 0.6 + col * 6.15, y = 1.45 + row * 1.75;
  card(s, x, y, 5.95, 1.55, C.background2, "limite_" + i);
  T(s, h, { x: x + 0.2, y: y + 0.12, w: 5.5, h: 0.4, fontSize: 17, bold: true, color: C.accent1 });
  T(s, d, { x: x + 0.2, y: y + 0.55, w: 5.5, h: 0.9, fontSize: 14 });
});

// ---------- 14. Reproductibilité ----------
s = pres.addSlide({ masterName: "CONTENU", sectionTitle: "Conclusion" });
s.addText("Reproductibilité", { placeholder: "title" });
s.addText("python run_all.py", { x: 0.6, y: 1.5, w: 6.0, h: 0.8, fontSize: 24, fontFace: "Courier New", bold: true, color: C.background1, fill: { color: C.text2 }, margin: 0.2, isTextBox: true, objectName: "commande" });
T(s, bullets(["Données → génération → métriques génératives → détection → analyse", "Protocole figé : configs/protocol.yaml (+ amendement daté)", "Splits, graines (42, 43, 44), versions exactes : requirements.txt", "Téléchargement MVTec AD vérifié par SHA-256", "Tableaux de l'article générés depuis results/"]), { x: 0.6, y: 2.6, w: 6.0, h: 3.9 });
stat(s, 7.3, 1.5, 5.4, "117", "évaluations : 3 catégories × 3 graines × 13 configurations", C.accent2, "stat_runs");
stat(s, 7.3, 3.3, 5.4, "2 160", "images générées (défaut + témoin)", C.accent1, "stat_images");
stat(s, 7.3, 5.1, 5.4, "1 GPU", "NVIDIA RTX 5070 Laptop (8 Go), PyTorch 2.11 + CUDA 12.8", C.accent3, "stat_gpu");

// ---------- 15. Conclusion ----------
s = pres.addSlide({ masterName: "TITRE", sectionTitle: "Conclusion" });
s.addText("Ni utiles, ni duplicats : du bruit d'étiquette", { placeholder: "title" });
s.addText([
  { text: "Sans adaptation au domaine, la diffusion ré-imagine une surface normale ; le témoin le prouve.", options: { breakLine: true } },
  { text: "Perspectives : fine-tuning LoRA sur les K défauts, étiquettes par différence avec la source, extension à VisA." },
], { placeholder: "body" });

(async () => {
  await pres.writeFile({ fileName: OUT });
  await applyTheme(OUT, THEME);
  console.log("OK", OUT);
})();
