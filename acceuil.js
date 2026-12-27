

let compte = {
    titulaire: "Zakaria",
    soldeMAD: 5000.00
};


const TAUX_DEVISES = {
    MAD: 1.0,
    EUR: 0.092, // 1 dh ≈ 0.092 EUR
    USD: 0.10   // 1 dh ≈ 0.10 USD
};


let operations = [
    { id: 1, type: "depot", montant: 5000.00, libelle: "Solde initial", date: new Date() }
];

let filtreCourant = "tout"; 
let triCourant = "date";    


const elTitulaire = document.querySelector("#titulaire");
const elSolde = document.querySelector("#solde");
const elDeviseAffichee = document.querySelector("#devise-affichee");
const selectDevise = document.querySelector("#devise");
const btnDeconnexion = document.querySelector("#btn-deconnexion");


const elTotalDepots = document.querySelector("#total-depots");
const elTotalRetraits = document.querySelector("#total-retraits");
const elNbOperations = document.querySelector("#nb-operations");


const formOperation = document.querySelector("#form-operation");
const selectTypeOperation = document.querySelector("#type-operation");
const inputMontantOperation = document.querySelector("#montant");
const inputLibelleOperation = document.querySelector("#libelle");
const msgOperation = document.querySelector("#message-operation");


const formVirement = document.querySelector("#form-virement");
const inputDestinataire = document.querySelector("#destinataire");
const inputMontantVirement = document.querySelector("#montant-virement");
const msgVirement = document.querySelector("#etat-virement");


const btnFiltreTout = document.querySelector("#filtre-tout");
const btnFiltreDepots = document.querySelector("#filtre-depots");
const btnFiltreRetraits = document.querySelector("#filtre-retraits");
const selectTri = document.querySelector("#tri");
const ulHistorique = document.querySelector("#historique");
const elTotalHistorique = document.querySelector("#total");


function initialiserUtilisateur() {
    const sessionData = sessionStorage.getItem("utilisateurConnecte");
    if (sessionData) {
        const u = JSON.parse(sessionData);
        compte.titulaire = u.nom || "Zakaria";
    }
    elTitulaire.textContent = compte.titulaire;
}


function rafraichirInterface() {
   
    const devise = selectDevise.value;
    const soldeConverti = compte.soldeMAD * TAUX_DEVISES[devise];
    elSolde.textContent = soldeConverti.toFixed(2);
    elDeviseAffichee.textContent = devise;

    
    let totalDepots = 0;
    let totalRetraits = 0;

    operations.forEach(op => {
        if (op.type === "depot") totalDepots += op.montant;
        if (op.type === "retrait") totalRetraits += op.montant;
    });

    elTotalDepots.textContent = totalDepots.toFixed(2);
    elTotalRetraits.textContent = totalRetraits.toFixed(2);
    elNbOperations.textContent = operations.length;

   
    rendreHistorique();
}


function rendreHistorique() {
    
    ulHistorique.innerHTML = "";

   
    let listeFiltree = operations.filter(op => {
        if (filtreCourant === "depots") return op.type === "depot";
        if (filtreCourant === "retraits") return op.type === "retrait";
        return true; 
    });

    
    listeFiltree.sort((a, b) => {
        if (triCourant === "montant") return b.montant - a.montant;
        return b.date - a.date; 
    });

   
    if (listeFiltree.length === 0) {
        ulHistorique.innerHTML = `
            <li class="vide">
                <span class="vide-icone">🧾</span>
                Aucune opération pour le moment.
            </li>
        `;
        elTotalHistorique.textContent = "0.00";
        return;
    }

    /*let sommeAffichee = 0;

    listeFiltree.forEach(op => {
        sommeAffichee += op.montant;*/

        let sommeAffichee = 0;
         listeFiltree.forEach(op => {
    
    if (op.type === "depot") {
        sommeAffichee += op.montant;
    } else {
        sommeAffichee -= op.montant;
    }


        const li = document.createElement("li");
        const estDepot = op.type === "depot";

        const typeTexte = estDepot ? "Dépôt" : "Retrait";
        const signe = estDepot ? "+" : "-";
        const classeCouleur = estDepot ? "depot" : "retrait";
        const dateStr = op.date.toLocaleDateString("fr-FR", { hour: "2-digit", minute: "2-digit" });

        li.innerHTML = `
            <div>
                <strong>${op.libelle || typeTexte}</strong><br>
                <small>${dateStr}</small>
            </div>
            <span class="${classeCouleur}">${signe} ${op.montant.toFixed(2)} MAD</span>
        `;

        ulHistorique.appendChild(li);
    });

    elTotalHistorique.textContent = sommeAffichee.toFixed(2);
}

//Dec
btnDeconnexion.addEventListener("click", () => {
    sessionStorage.removeItem("utilisateurConnecte");
    window.location.href = "index.html";
});


selectDevise.addEventListener("change", rafraichirInterface);


formOperation.addEventListener("submit", (e) => {
    e.preventDefault();
    msgOperation.textContent = "";

    const type = selectTypeOperation.value;
    const montant = parseFloat(inputMontantOperation.value);
    const libelle = inputLibelleOperation.value.trim();

    if (isNaN(montant) || montant <= 0) {
        msgOperation.textContent = "Veuillez saisir un montant valide supérieur à 0.";
        return;
    }

    if (type === "retrait" && montant > compte.soldeMAD) {
        msgOperation.textContent = "Solde insuffisant pour effectuer ce retrait.";
        return;
    }

    
    if (type === "depot") {
        compte.soldeMAD += montant;
    } else {
        compte.soldeMAD -= montant;
    }

    
    operations.push({
        id: Date.now(),
        type: type,
        montant: montant,
        libelle: libelle || (type === "depot" ? "Dépôt" : "Retrait"),
        date: new Date()
    });

   
    inputMontantOperation.value = "";
    inputLibelleOperation.value = "";
    rafraichirInterface();
});


formVirement.addEventListener("submit", (e) => {
    e.preventDefault();
    msgVirement.textContent = "";

    const destinataire = inputDestinataire.value.trim();
    const montant = parseFloat(inputMontantVirement.value);

    if (!destinataire || isNaN(montant) || montant <= 0) {
        msgVirement.textContent = "Veuillez remplir tous les champs correctement.";
        msgVirement.style.color = "var(--rose)";
        return;
    }

    if (montant > compte.soldeMAD) {
        msgVirement.textContent = "Solde insuffisant pour ce virement.";
        msgVirement.style.color = "var(--rose)";
        return;
    }

   
    compte.soldeMAD -= montant;
    operations.push({
        id: Date.now(),
        type: "retrait",
        montant: montant,
        libelle: `Virement à ${destinataire}`,
        date: new Date()
    });

    msgVirement.textContent = "Virement effectué avec succès !";
    msgVirement.style.color = "var(--vert)";

    inputDestinataire.value = "";
    inputMontantVirement.value = "";
    rafraichirInterface();
});

//Quelque retouche
function changerFiltre(boutonSelectionne, nouveauFiltre) {
    [btnFiltreTout, btnFiltreDepots, btnFiltreRetraits].forEach(btn => btn.classList.remove("actif"));
    boutonSelectionne.classList.add("actif");
    filtreCourant = nouveauFiltre;
    rendreHistorique();
}

btnFiltreTout.addEventListener("click", () => changerFiltre(btnFiltreTout, "tout"));
btnFiltreDepots.addEventListener("click", () => changerFiltre(btnFiltreDepots, "depots"));
btnFiltreRetraits.addEventListener("click", () => changerFiltre(btnFiltreRetraits, "retraits"));



selectTri.addEventListener("change", () => {
    triCourant = selectTri.value;
    rendreHistorique();
});


initialiserUtilisateur();
rafraichirInterface();