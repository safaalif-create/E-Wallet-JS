
const inputEmail = document.querySelector("#email");
const inputMdp = document.querySelector("#mdp");
const btnConnexion = document.querySelector("#btn-connexion");
const btnAfficherMdp = document.querySelector("#btn-afficher-mdp");
const zoneErreur = document.querySelector("#message-erreur");
const lienInscription = document.querySelector("#lien-inscription");


const clientParDefaut = {
    email: "zakaria@ilsi.ma",
    mdp: "123456",
    nom: "Zakaria"
};


if (btnAfficherMdp) {
    btnAfficherMdp.addEventListener("click", function () {
        if (inputMdp.type === "password") {
            inputMdp.type = "text";
            btnAfficherMdp.textContent = "Masquer";
        } else {
            inputMdp.type = "password";
            btnAfficherMdp.textContent = "Afficher";
        }
    });
}


btnConnexion.addEventListener("click", tenterConnexion);

function tenterConnexion() {
    const emailSaisi = inputEmail.value.trim();
    const mdpSaisi = inputMdp.value.trim();

  
    zoneErreur.textContent = "";

    
    if (emailSaisi === "" || mdpSaisi === "") {
        zoneErreur.textContent = "Veuillez remplir tous les champs.";
        return;
    }

    
    if (emailSaisi === clientParDefaut.email && mdpSaisi === clientParDefaut.mdp) {
        
        sessionStorage.setItem("utilisateurConnecte", JSON.stringify({
            nom: clientParDefaut.nom,
            email: clientParDefaut.email
        }));
        
        
        window.location.href = "accueil.html";
    } else {
        zoneErreur.textContent = "Adresse e-mail ou mot de passe incorrect.";
    }
}

if (lienInscription) {
    lienInscription.addEventListener("click", function (e) {
        e.preventDefault();
        alert("Fonctionnalité d'inscription : Vous pouvez vous connecter directement avec l'identifiant demo : zakaria@ilsi.ma / 123456");
    });
}