//%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%
// %%%%%%%%%%%% STARTING PROCEDURE %%%%%%%%%%%%%%%%%%%
//%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%

// WELCOME MESSAGE
var welcome = {
  type: "html-button-response",
  stimulus: "<p id='instTxt'>Bienvenue dans l'expérience. <br>"+
  `Veuillez commencer l'expérience uniquement si vous pouvez consacrer environ <strong>${timeExp} minutes</strong> sur cette tâche, sans changer d'onglets.<br>`+
  "Veuillez fermer tous les autres onglets de votre navigateur <!--(à l'exception de celui de Prolific)--> avant de commencer.<br></p>"
,
  // "<p id='instTxt'>Press 'Space bar' key to continue</p>"+
  // "<img id='instPict' src='img/instructions/spacebar.jpg' alt='Landscape' width='300' height='70'>",
  choices: ["Continuer"],
  response_ends_trial: true
};

// ENTER FULL SCREEN MODE
var fullscreen = {
  type:"fullscreen",
  message:"Appuyez sur Continuer pour entrer en mode plein écran. <br>",
  fullscreen_mode: true,
  on_finish: function(data){
    data.test_part = 'full_screen';
    if (data.success == true){
      data.fullScreen = "yes" ;
    } else {
      data.fullScreen = "no";
    }
  }
}

// CONSENT FORM
var ethicsScreen = {
  type: 'external-html',
  url: "consent-form-information-NEW.html",
  cont_btn: "continue_btn", // id of button in consent-form-information.html
}

// FORM SCREEN
var form_trial = {
  type: 'survey-html-form',
  preamble: '<p>Quelques questions à propos de vous avant de commencer...</p>',
  // html: '<p> Prolific ID <input name="id" type="text" /></p> Âge <input name="age" type="number" /><br><br>  <input type="radio" name="gender" value="male"> Homme<br> <input type="radio" name="gender" value="female"> Femme<br> <input type="radio" name="gender" value="other"> Autre<br><br>',
  html: '<p>Âge <input name="age" type="number" /><br><br>  <input type="radio" name="gender" value="male"> Homme<br> <input type="radio" name="gender" value="female"> Femme<br> <input type="radio" name="gender" value="other"> Autre<br><br>',
  data: {test_part:'form'},
  on_finish: function(data){
    responses = data.response

    // Check for undefined values in the responses
    has_undefined_values = Object.values(data.response).some(value => value === '');

    // If there are undefined values, display an error message and repeat the trial
    if (has_undefined_values === true) {
      alert("Veuillez remplir toutes les questions avant de continuer.");
      // jsPsych.endCurrentTimelineNode(); // Repeat the trial
    } else {

      // Get the current date
      var currentDate = new Date();

      uid = generateRandomId(); //(original: responses.id) here random alphanumeric id
      // try{ // for firestore
      //   var userData = db.collection("users").doc(uid).collection("taskData").doc("userData");
      // }
      // catch{
      //   document.write("There is some error with your prolific id. Please refresh the page and try again");
      // }
      data.prolific_id = uid;
      data.date = currentDate;
      data.session = 'basicDemo';
      data.age = responses.age;
      data.gender = responses.gender;
      data.fullScreen = jsPsych.data.get().filter({test_part:'full_screen'}).select('fullScreen').values;
      
    } 
  },
};




// ENJOY TRIAL INSTRUCTION + EXAMPLE
var enjoyTrialInst_1 = {
  type: "html-button-response",
  stimulus: function(){
    html = 
    `<p id='instTxt'>Après avoir joué à un jeu, on peut vous demander à quel point vous avez apprécié le jeu.<br></p>`

    return html
  },
  choices: ["Voir l'exemple"],
  response_ends_trial: true
};

var enjoyTrialInst = {
  type: 'html-slider-response',
  stimulus: "À quel point avez-vous aimé le jeu précédent ?<br><br>", //'How much did you like the previous game?<br><br>'
  labels: ['0 (pas du tout apprécié)', '10 (beaucoup apprécié)'],
  min: 0,
  max: 100,
  start:50,
  response_ends_trial:true,
  // prompt: `<p id='instTxt'>Click "Continuer" to see an example.<br></p>`,
  slider_width:800,
  on_finish:function(data){
    data.test_part = 'enjoyInst';
    data.enjoyInstRT = data.rt;
    var enjoyInstRT = jsPsych.data.get().filter({test_part:'enjoyInst'}).select('enjoyInstRT').values;
    var enjoyInstTimeTmp = jsPsych.data.get().filter({test_part:'enjoyInst'}).select('time_elapsed').values;
    data.gettimeEnjoyInst = enjoyInstTimeTmp[0] - enjoyInstRT[0];
  },
};

var knowledgeTrialInst_1 = {
  type: "html-button-response",
  stimulus: function(){
    html = 
    `<p id='instTxt'>On peut vous demander si vous avez trouvé l'option cible.<br></p>`

    return html
  },
  choices: ["Voir l'exemple"],
  response_ends_trial: true
};

var boredomTrialInst_1 = {
  type: "html-button-response",
  stimulus: function(){
    html = 
    `<p id='instTxt'>On peut vous demander si vous avez trouvé un jeu ennuyeux.<br></p>`
    // +`<p id='instTxt'>Click "Continuer" to see an example.<br></p>`
    // +"<p id='instTxt'><br>"
    // +"<p id='instTxt'><br>"

    return html
  },
  choices: ["Voir l'exemple"],
  response_ends_trial: true
};

var performanceRatingInst_1 = {
  type: "html-button-response",
  stimulus: function(){
    html = 
    `<p id='instTxt'>On peut vous demander des informations sur votre performance dans le jeu.<br></p>`
    // +`<p id='instTxt'>Click "Continuer" to see an example.<br></p>`
    // +"<p id='instTxt'><br>"
    // +"<p id='instTxt'><br>"

    return html
  },
  choices: ["Voir l'exemple"],
  response_ends_trial: true
};

var confidenceTrialInst_1 = {
  type: "html-button-response",
  stimulus: function(){
    html = 
    // `<p id='instTxt'>On peut vous demander à quel point vous êtes sûr que votre sélection est l'option cible.<br></p>`
    `<p id='instTxt'>On peut vous demander combien de points l'option que vous avez choisie vous rapportera.<br></p>`
    // +`<p id='instTxt'>Click "Continuer" to see an example.<br></p>`
    // +"<p id='instTxt'><br>"
    // +"<p id='instTxt'><br>"

    return html
  },
  choices: ["Voir l'exemple"],
  response_ends_trial: true
};

var attentionCheckInst_1 = {
  type: "html-button-response",
  stimulus: function(){
    html = 
    `<p id='instTxt'>Il y aura notamment pendant l'expérience des vérifications d'attention <i>chronométrées</i> qui vous demanderont de déplacer un curseur dans la direction requise.<br></p>`
+`<p id='instTxt'>Ces vérifications sont nécessaires pour vérifier que vous êtes attentif pendant l'expérience et que votre participation est valide.</p>`


    return html
  },
  choices: ["Voir l'exemple"],
  response_ends_trial: true
};


// HAPPINESS RATINGS
var happyTrial = {
  type: 'html-slider-response',
  stimulus: "À quel point êtes-vous heureux actuellement ?<br><br>",
  labels: ['très mécontent', 'très heureux'],
  min: 0,
  max: 100,
  start:50,
  require_movement: true,
  response_ends_trial:true,
  slider_width:800,
  on_finish:function(data){
    data.test_part = 'happy';
    data.happyBlock =  jsPsych.data.get().last(2).values()[0].test_part;
    data.happy   = data.response;
    data.happyRT = data.rt;
    var happyTimeTmp = jsPsych.data.get().filter({test_part:'happy'}).select('time_elapsed').values;
    var happyRT = jsPsych.data.get().filter({test_part:'happy'}).select('happyRT').values;
    data.getimeHappy = happyTimeTmp[0] - happyRT[0];
  }
};

//%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%
/********************************************************************************/
/***********%%%%%%%%%%%%%%%%% TASK INSTRUCTIONS %%%%%%%%%%%%%%%%%%%%%%%%%%***************/
/*******************************************************************************/

var experimentInstructions = {
  type: 'instructions',
  pages: [
  // p 1    
`Dans cette étude, vous allez jouer à un certain nombre de jeux et les évaluer.
<br><br>Tous ces jeux sont construits sur le même principe très simple :
<br>Une grille de 8 x 8 symboles est présentée.
<br><br>A chaque symbole correspond un nombre de points, entre 0 et 100. 
<br><strong>Il faut essayer de trouver le symbole rapportant le plus de points.</strong>`
,
// p 2
`Dans chaque jeu, les symboles de la grille peuvent varier selon 3 caractéristiques : <strong>couleur, orientation et texture.</strong> 
<br> Ces caractéristiques vont déterminer les points associés à chaque symbole.
<br><br>Voici un exemple de symboles avec différentes <strong>couleurs.</strong>`
+ "<br><img src='img/instructions/example_symbol_colours.png' alt='Paysage' width='400' height='200' style='border:5px solid black'>"
+`<br>Regardez le contour du cercle. Il peut être rouge, bleu, violet ou de toute autre couleur.`
,
//
`Voici à la place un exemple de symboles avec différentes <strong>orientations.</strong>`
+ "<br><img src='img/instructions/example_symbol_orientation.png' alt='Paysage' width='400' height='200' style='border:5px solid black'>"
+ `<br>Les lignes présentes dans les cercles sont plus ou moins obliques. `
,
//
`Enfin, voici un exemple de symboles avec différentes <strong>textures.</strong>`
+ "<br><img src='img/instructions/example_symbol_textures.png' alt='Paysage' width='400' height='200' style='border:5px solid black'>"
+ `<br>Regardez à nouveau les lignes à l'intérieur des cercles.<br>Parfois, il y a beaucoup de lignes fines serrées les unes contre les autres, créant une texture dense. D'autres fois, la texture est moins dense, avec des lignes plus épaisses.`
,
//
`Pour résumer, chaque symbole peut varier selon <strong>la couleur du contour, l'orientation et la texture des lignes intérieures.</strong>`
,
//
`Dans chaque jeu, vous verrez une grille de 8 par 8 symboles.
<br><br>A chaque symbole correspond un nombre de points, entre 0 et 100. 
<br><strong>Un de ces symboles est associé avec le plus grand nombre de points, c’est la cible.</strong>
<br><br>Dans chaque jeu, une ou plusieurs caractéristiques des symboles sont pertinentes pour trouver la cible.
<br>Cela veut dire que les points associés aux symboles dépendent de leur similarité avec la cible sur ces caractéristiques.
<br><br><i>La ou les caractéristiques pertinentes seront affichées à l'écran.</i>`
,
// Tutorial
`Voici un exemple de grille avec les points associés à chaque symbole. `
+ "<br><img src='img/instructions/example_symbol_points_target.png' alt='Paysage' width='500' height='500' style='border:5px solid black'>"
+ `<br>Les dimensions pertinentes pour le jeu sont indiquées en haut de la grille. Il s'agit ici de la couleur et de la texture.
<br>La cible (ici indiquée par le carré vert) est associée au maximum de 100 points. Les points pour les autres symboles dépendent de leur similarité avec la cible, sur les dimensions pertinentes (ici la couleur et la texture).
<br><br><strong>Votre tâche est de collecter le nombre maximum de points en trouvant la cible.<strong>`
,
//
`Dans le vrai jeu, les points ne seront pas révélés au début du jeu.`
+ "<br><img src='img/instructions/example_symbol_screen.png' alt='Paysage' width='500' height='500' style='border:5px solid black'>"
+ `<br>Vous devrez cliquer sur un symbole pour voir les points associés à ce symbole.
<br><br>N'oubliez pas que les points dépendent toujours de la similarité avec la "cible", que vous devriez essayer de découvrir. <strong>Vous aurez ${nrlTrial} tentatives dans chaque jeu pour trouver la cible.<strong>`
,
//
`Par exemple, voyez cette grille, dans laquelle la cible est surlignée en vert.`
+ "<br><img src='img/instructions/example_symbol_correct.png' alt='Paysage' width='500' height='500' style='border:5px solid black'>"
+`<br>L'option cible est de couleur rouge foncé, avec une texture peu dense (c'est-à-dire quelques lignes noires et blanches). Si vous la sélectionnez, vous recevrez 100 points.`
,
//
`À votre première tentative, vous choisissez l'option surlignée en bleu:<br>`
+ "<br><img src='img/instructions/example_symbol_wrong.png' alt='Paysage' width='500' height='500' style='border:5px solid black'>"
+`<br>Pas de chance, vous recevez 0 point car c’est l’une des options les plus dissimilaires à la cible!<br>Cette option est violette avec une texture très dense, tandis que la cible est d'un rouge foncé avec une texture peu dense.`
,
//
`À votre deuxième tentative, vous choisissez une autre option, ici en bleu:<br>`
+ "<br><img src='img/instructions/example_symbol_med2.png' alt='Paysage' width='500' height='500' style='border:5px solid black'>"
+`<br>C’est mieux, vous recevez 50 points. Cette option est un peu plus proche de la cible. Elle est plus rouge comme la cible. Mais elle a une texture trop dense par rapport à la cible.`
,
//
`<br><br>À votre troisième tentative, vous choisissez l'option suivante:<br>`
+ "<br><img src='img/instructions/example_symbol_med.png' alt='Paysage' width='500' height='500' style='border:5px solid black'>"
+`<br>Vous recevez ici 65 points. Cette option est assez proche de la cible! Cette option est d'un rouge violet et a la même texture que la cible.`
,
// preference trial d
`Pendant l'expérience, vous jouerez à différents jeux avec différentes règles pour trouver la cible.
<br>Tous les trois jeux, on vous demandera lequel d'entre eux vous avez préféré, de la façon suivante.`
+ "<br><br><img src='img/instructions/inst-pref-new.png' alt='Paysage' width='500' height='250' style='border:2px solid black'>"
,
// shuffling
// `Dans chaque jeu <strong>essayez de trouver l'option cible</strong> et lorsque vous l’avez trouvée, <strong>continuez à la sélectionner ! </strong>
`<br><br><strong>Attention, après chaque tentative, la position des symboles sur la grille est mélangée, ce qui va rendre cette tâche plus difficile... </strong>`
+`<br>Dans chaque jeu <strong>essayez de trouver l'option cible</strong> et lorsque vous l’avez trouvée, <strong>continuez à la sélectionner ! </strong>`
,
// bonus
// `<br><br>À la fin de l'expérience, vous recevrez un paiement fixe de <strong>€${payout}</strong> pour votre participation. 
// <br><br>Vous pourriez également gagner un <i>bonus supplémentaire de €1 !</i>
// <br><br>Pour le bonus, nous sélectionnerons au hasard un essai parmi tous les essais du jeu que vous avez joués. Si vous avez trouvé la cible dans cet essai, vous recevrez un bonus de 1 euro.
// <br><strong>C'est pourquoi vous devez continuer à sélectionner la cible lorsque vous l'avez trouvée, même si la grille est mélangée ! </strong>`
`<br><br>À la fin de l'expérience, vous recevrez un paiement fixe de <strong>€${payout}</strong> pour votre participation. 
<br><br>Vous pourriez également gagner un <i>bonus supplémentaire de €1 !</i>
<br><br>Pour le bonus, nous sélectionnerons au hasard un essai parmi tous les essais du jeu que vous avez joués. Si vous avez trouvé la cible dans cet essai, vous recevrez un bonus de 1 euro.`
// +`<br><strong>C'est pourquoi vous devez continuer à sélectionner la cible lorsque vous l'avez trouvée.</strong>`
+`<br><strong>C'est pourquoi vous devez continuer à sélectionner la cible lorsque vous l'avez trouvée, même si la grille est mélangée ! </strong>`
,
// HA/LA
`Vous jouerez aux jeux dans <strong>deux types d'environnements.</strong>
<br><br>Dans un environnement, <strong>vous pourrez choisir les symboles</strong> sur la grille, observer les points associés et trouver l'option cible (comme expliqué précédemment).
<br><br>Dans un autre environnement, <strong>l'ordinateur choisira les symboles pour vous</strong> et vous pourrez observer ces choix et les points associés.`
  ],
  button_label_next: "Suivant",
  button_label_previous: "Précédent",
  show_clickable_nav: true
}



var instExpQuestions = {
  type: "html-button-response",
  on_start: function(){
    set_html_NoBorder()
  },
  stimulus: function(){

    html =
    `<p id='instTxt'>Pendant l'expérience, il se peut que l'on vous pose différentes questions.<br></p>`
    +`<p id='instTxt'>Cliquez sur "Continuer" pour voir des exemples de ces questions.<br></p>`

    return html
  },
  choices: ["Continuer"],
  response_ends_trial: true
}

var instReview = {
  type: "html-button-response",
  stimulus: `<p id='instTxt'>Pour récapituler, dans cette expérience :<br><br>`
  +`<p id='instTxt'><br>Chaque jeu est basé sur une grille de symboles.</p>`
  +`<p id='instTxt'>Les symboles peuvent varier en couleur, orientation et texture.</p>`
  + `<p id='instTxt'><br>Chaque symbole recevra un nombre de points entre 0 et 100.</p>`            
  + "<p id='instTxt'><br><strong>Un des symboles rapporte 100 points, c’est la cible. Les points des autres options dépendent de leur similarité avec la cible, sur la ou les dimensions pertinentes dans chaque jeu.</strong><br></p>"
  +`<p id='instTxt'>Les dimensions pertinentes pour trouver la cible sont indiquées à l'écran durant le jeu, au-dessus de la grille.</p>`
  +`<strong>Votre objectif est de collecter le maximum de points en trouvant l'option cible dans chaque jeu.</strong><br></p>`
  +`<br>N’oubliez pas qu’il faut continuer à sélectionner la cible lorsque vous l’avez trouvée, même si la grille est mélangée ! </strong>`
  // +`<br>N’oubliez pas qu’il faut continuer à sélectionner la cible lorsque vous l’avez trouvée.</strong>`
  ,      
  choices: ["Continuer"],
  response_ends_trial: true
};

var wrongUnderstanding = {
  type: "html-button-response",
  stimulus: `<p id='instTxt'>You've answered incorrectly!<br><br>`,
  choices: ['Review experiment instructions'],
  response_ends_trial: true
};

var instReview2 = {
  type: "html-button-response",
  stimulus: `<p id='instTxt'><br><strong>EXPERIMENT INSTRUCTIONS</strong><br></p>`
  +`<strong>Your goal is to collect the maximum amount of points by finding the target option in each game.</strong><br></p>`
            +`<p id='instTxt'>Each game will is based on a grid of geometrical shapes.<br><br></p>`
            +`<p id='instTxt'>The shapes can vary in height and width, <i>but they can also be the same.</p>`
            + `<p id='instTxt'>Each shape is associated with a number of points.</p>`
    
            + `<p id='instTxt'><br><br>The number of points that can be received vary from 0 to 100 points.<br></p>`
            
            + "<p id='instTxt'><strong>The target option is a 100 points. The points for other options depend on their similarity to the target option.</strong><br></p>"
            +`<p id='instTxt'>The more similar the option, the higher the points. The more dissimilar the option, the lower the points</p>`
                   
  // +`<p id='instTxt'>Also remember: <strong>the rule can change!</strong><br><br></p>`
  +`<p id='instTxt'>In the next section, you'll be asked questions to check you've understood the experiment instructions.<br><br>`
  ,
            // +`The points you collect will determine your final payment. </strong>Each point is worth £${payPerPoint}.</strong>`, // ie your performance
            // +`<br><br>Based on your performance <strong>you might also receive a bonus!</strong></p>`,
  // "<p id='instTxt'><br></p>"+
  // "<p id='instTxt'>Press 'Space bar' to continue.</p>"+
  // "<img id='instPict' src='img/instructions/spacebar.jpg' alt='Landscape' width='300' height='70' >",
  choices: ["Continuer"],
  response_ends_trial: true
};

var endTraining = {
  type: "html-button-response",
  stimulus: `<p id='instTxt'>In the next section, the experiment will begin.<br><br>`
            +`Remember, <strong>your goal is to select the correct option based on instructions or by finding the right combination of height and width.</strong><br>`
            // +`<p id='instTxt'> TEXT HERE </p>`
// +`The points you collect will determine your final payment. </strong>Each point is worth £${payPerPoint}.</strong>`, // ie your performance
            // +`<br><br>Based on your performance <strong>you might also receive a bonus!</strong></p>`,
  // "<p id='instTxt'><br></p>"+
  // "<p id='instTxt'>Press 'Space bar' to continue.</p>"+
  // "<img id='instPict' src='img/instructions/spacebar.jpg' alt='Landscape' width='300' height='70' >",
  ,
  choices: ["Continuer"],
  response_ends_trial: true
};

var template = {
  type: "html-button-response",
  stimulus: function(){

    html =
    `<p id='instTxt'><br></p>`
    // `<p id='instTxt'><br></p>`
    // + "<img id='instPict' src='/example-trial-screen.PNG' alt='Landscape' width='600' height='600'>"

    // +`<div style='margin:0 auto;position:relative;left:30%'><ol type="1">`
    // +'<li>the animal alone (eg. lion)</li>'
    // +'<li>the position on the grid (eg. the last position of the first row, here the koala)</li>'
    // +'<li>the combination of animal and position (eg. the bee, in the middle position of the second row)</li>'
    // +'</ol>'
    // +'<br></div>';

    +`<p id='instTxt'>Click "Continue" to .<br></p>`
    // "<img id='instPict' src='img/instructions/spacebar.jpg' alt='Landscape' width='300' height='70' >",
    return html
  },
  choices: ["Continuer"],
  response_ends_trial: true
}


var instMain = {
  type: "html-button-response",
  stimulus: `<p id='instTxt'>Dans la section suivante, l'expérience va commencer. 
  <br>Appuyez sur 'Commencer l'expérience' lorsque vous êtes prêt.<br><p>`
,
  choices: ["Commencer l'expérience"],
  on_start: function(squareTrial){
    set_html_NoBorder()
    session = "main";
    // update block
    rlBlockNb = 0;
    rlInfoTrialNb = 0;
    // trialIndex=0;
    // rlInfoTrialNb = -1; // for fixation cross as trial updater
  },
  on_finish: function(data){
    // expPart = "main"
    // session = "main"
    // blockNb = 0
  },
};

var instTraining = {
  type: "html-button-response",
  stimulus: `<p id='instTxt'>Ensuite, vous allez jouer une session d'entraînement pour vous assurer que vous avez bien compris les instructions.
  <br><br>Vous commencerez par des jeux de l'environnement où vous pouvez choisir les symboles.
  <br><br>Appuyez sur 'Commencer l'entraînement' lorsque vous êtes prêt.</p>`
,
  choices: ["Commencer l'entraînement"],
  on_start: function(){
    set_html_NoBorder()
    session = "training";
    // update block
    rlBlockNb = 0;
    rlInfoTrialNb = 0;
    trialIndex=0;
    // rlInfoTrialNb = -1; // for fixation cross as trial updater
  },
  on_finish: function(data){
    // expPart = "main"
    // session = "main"
    // blockNb = 0
  },
};

var instTraining2 = {
  type: "html-button-response",
  stimulus: `<p id='instTxt'>Maintenant, vous allez jouer une session d'entraînement dans l'environnement où l'ordinateur choisit les symboles pour vous.</p>`
,
  choices: ["Commencer l'entraînement"],
  on_start: function(){
    set_html_NoBorder()
    session = "training";
    // update block
    rlBlockNb = 0;
    rlInfoTrialNb = 0;
    // trialIndex=0;
    // rlInfoTrialNb = -1; // for fixation cross as trial updater
  },
};

//////////////////
var instTaskInfoLearning = { // ANIMAL ICONS
  type: "html-button-response",
  on_start: function(squareTrial){
    set_html_NoBorder()
    session = "main";
    // update block
    rlBlockNb = 0;
    rlInfoTrialNb = 0;
    // trialIndex=0;
    // rlInfoTrialNb = -1; // for fixation cross as trial updater
  },
  stimulus: function(){
    html =

    `<p id='instTxt'>Vous êtes maintenant dans <strong>l'environnement ${instAgency_HA}</strong>, où vous pouvez sélectionner votre réponse.<br></p>`+
    `<p id='instTxt'><Dans chaque jeu, vous aurez ${nrlTrial} essais pour trouver la cible en fonction des dimensions pertinentes.<br></p>`

    return html
  },
  choices: ["Continuer"],
  response_ends_trial: true
};


var instTaskInfoLearning_LA = { // ANIMAL ICONS
  type: "html-button-response",
  on_start: function(squareTrial){
    set_html_NoBorder()
    session = "main";
    // update block
    rlBlockNb = 0;
    rlInfoTrialNb = 0;
    
    // randomise order of replay
    replay_inc = shuffle(replay_inc);
    replay_dec = shuffle(replay_dec);
    replay_high = shuffle(replay_high);

  },
  stimulus: function(){
    html =
    `<p id='instTxt'>Vous êtes maintenant dans <strong>l'environnement ${instAgency_LA}</strong>, où l'ordinateur choisit pour vous</p>`+
    `<p id='instTxt'>Dans chaque jeu, vous suivrez le choix de l'ordinateur et vous observerez les points obtenus.</p>`
    return html
  },
  choices: ["Continuer"],
  response_ends_trial: true
};



//%%%%%%%%%%%%%
// Instruction APPROACH PREFERENCE TASK - NEW
//%%%%%%%%%%%%%

var instTaskPrefApproach = {
  type: "html-button-response",
  on_start: function(squareTrial){
    set_html_NoBorder()
  },
  stimulus: function(){
    condition = jsPsych.data.get().filter({test_part:'rlInfo'}).last(1).select('condition').values;

    if (condition == "High Agency"){
      // increase
      incHexColor = incColor
      incHexName = incColorName
      incHexLetter = incColorLett
      // // decrease
      decHexColor = decColor
      decHexName = decColorName
      decHexLetter = decColorLett
      // high
      highHexColor = highColor
      highHexName = highColorName
      highHexLetter = highColorLett

    } else {
      // increase
      incHexColor = incColor_LA
      incHexName = incColorName_LA
      incHexLetter = incColorLett_LA
      // // decrease
      decHexColor = decColor_LA
      decHexName = decColorName_LA
      decHexLetter = decColorLett_LA
      // high
      highHexColor = highColor_LA
      highHexName = highColorName_LA
      highHexLetter = highColorLett_LA
    }

    html =
    `<p id='instTxt'>In this session, you will be asked how much you would rather play one of the square games (<span style='color: ${incHexColor}'><strong>${incHexName} square (${incHexLetter})</strong></span>, <span style='color:${decHexColor}'><strong>${decHexName} square (${decHexLetter})</strong></span>, <span style='color: ${highHexColor}'><strong>${highHexName} square (${highHexLetter})</strong></span>) over the other.<br>`+
    "In the next few screens you will see a scale similar to this:<br></p>"+
    "<img style='border: 1px solid #ddd' src='img/InstApproachPrefRatingScale.jpg' alt='Landscape' width='65%' height='15%' >"+
    "<p id='instTxt'>Use the mouse to select how much you want to do one or the other:<br>"+
    `<li>Move the cursor towards <strong>definitely ${nrlTrial} trials of ${incHexLetter}</strong> to indicate that you <strong>really</strong> want to play the <strong>${incHexName} square in the next session</strong>.<br></li>`+
    // `<li>Move the cursor towards <strong>definitely ${nrlTrial} trials of ${decHexLetter}</strong> to indicate that you <strong>really</strong> want to play the <strong>${decHexName} square in the next session</strong>,<br></li>`+
    `<li>Move the cursor towards <strong>definitely ${nrlTrial} trials of ${highHexLetter}</strong> to indicate that you <strong>really</strong> want to play the <strong>${highHexName} square in the next session</strong>.<br></li><br>`+
    `</p>` +
    "<p>The more extreme the cursor position towards the left or the right, the more you want to spend the next session performing the corresponding square game.<br> Instead, if the cursor position is centred, you have no preference in performing one or the other square game in the next session.<br></p>"

    return html
  },
  choices: ["Continuer"],
  on_finish:function(data){
    data.test_part = 'instPrefApproach';
    data.instPrefApproachRT = jsPsych.data.get().last(1).values()[0].rt;
    var InstlistPrefApproachTimeTmp = jsPsych.data.get().filter({test_part:'instPrefApproach'}).last(1).select('time_elapsed').values;
    var InstlistPrefApproachRT = jsPsych.data.get().filter({test_part:'instPrefApproach'}).last(1).select('instPrefApproachRT').values;
    data.gettimeInstPrefApproach =  InstlistPrefApproachTimeTmp[0]- InstlistPrefApproachRT[0];
  },
};

// instruction for wanting session (keys selection)
var instApproachChoice = {
  type: "html-button-response",
  on_start: function(){
    set_html_NoBorder()
    session = "preference";
    // // update block
    // rlBlockNb =0;
    // rlInfoTrialNb = 0;
  },
  stimulus: function(){
    condition = jsPsych.data.get().filter({test_part:'rlInfo'}).last(1).select('condition').values[0];

    if (condition == "High Agency"){
      // increase
      incHexColor = incColor
      incHexName = incColorName
      incHexLetter = incColorLett
      // // decrease
      decHexColor = decColor
      decHexName = decColorName
      decHexLetter = decColorLett
      // high
      highHexColor = highColor
      highHexName = highColorName
      highHexLetter = highColorLett

    } else {
      // increase
      incHexColor = incColor_LA
      incHexName = incColorName_LA
      incHexLetter = incColorLett_LA
      // // decrease
      decHexColor = decColor_LA
      decHexName = decColorName_LA
      decHexLetter = decColorLett_LA
      // high
      highHexColor = highColor_LA
      highHexName = highColorName_LA
      highHexLetter = highColorLett_LA
    }
    html =
    // `<p id='instTxt'>In the following part, you will be asked to choose the square game you found more enjoyable<br>(<span style='color: ${incHexColor}'><strong>${incHexName} square</strong></span>, <span style='color: ${decHexColor}'><strong>${decHexName} square</strong></span> or <span style='color: ${highHexColor}'><strong>${highHexName} square</strong></span>).<br></p>`+
    //     "Just indicate your preference by clicking the corresponding square game button, and you'll get to play it next.<br><br>"
    // `<p id='instTxt'>In the following part, you will be asked to choose the game you found most enjoyable<br>(<span style='color: ${incHexColor}'><strong>${incHexName} square</strong></span>, or <span style='color: ${highHexColor}'><strong>${highHexName} square</strong></span>).<br></p>`+

    `<p id='instTxt'>Dans la partie suivante, on vous demandera de choisir le jeu que vous avez trouvé le plus agréable.<br><br></p>`
        "Indiquez simplement votre préférence en cliquant sur le bouton correspondant au jeu.<br><br>"+
        "<p id='instTxt'><br><br>Remarque : Vous devrez alors jouer ce jeu entièrement, mais cette partie de l'expérience n'est pas prise en compte pour le bonus.</p>"


    return html

    // `<p id='instTxt'>In the following part, you may observe a <span style='color: ${incHexColor}'><strong>${incHexName} square</strong></span>, <span style='color: ${decHexColor}'><strong>${decHexName} square</strong></span> or <span style='color: ${highHexColor}'><strong>${highHexName} square</strong></span>.<br></p>`+
    //           "Just indicate what you prefer by pressing the 'up', 'left' or 'right' arrow.<br><br>"+
    //           `To choose the <span style='color: ${incHexColor}'><strong>${incHexName} square</strong></span> press the <strong>left</strong> arrow key.<br>`+
    //           `To choose the <span style='color: ${decHexColor}'><strong>${decHexName} square</strong></span> press the <strong>up</strong> arrow key.<br>`+
    //           `To choose the <span style='color: ${highHexColor}'><strong>${highHexName} square</strong></span> press the <strong>right</strong> arrow key.<br>`+
    //           "<p id='instTxt'></p>"
  },
  choices: ["Continuer"],
  response_ends_trial: true,
  on_finish:function(data){
    data.test_part = 'approachPref';
    data.instPrefApproachRT = jsPsych.data.get().last(1).values()[0].rt;
    var InstlistPrefApproachTimeTmp = jsPsych.data.get().filter({test_part:'approachPref'}).last(1).select('time_elapsed').values[0];
    var InstlistPrefApproachRT = jsPsych.data.get().filter({test_part:'approachPref'}).last(1).select('instPrefApproachRT').values[0];
    data.gettimeInstPrefApproach =  InstlistPrefApproachTimeTmp[0]- InstlistPrefApproachRT[0];
  },
};

// PERFORMANCE IMPROVEMENT RATING - metacognition
var instTaskPerformanceRating = {
  type: "html-button-response",
  on_start: function(squareTrial){
    set_html_NoBorder()
  },
  stimulus: function(){
    condition = jsPsych.data.get().filter({test_part:'rlInfo'}).last(1).select('condition').values;
    // condition = "Low Agency"

    if (condition == "High Agency"){
      // increase
      incHexColor = incColor
      incHexName = incColorName
      incHexLetter = incColorLett
      // // decrease
      // decHexColor = decColor
      // decHexName = decColorName
      // decHexLetter = decColorLett
      // high
      highHexColor = highColor
      highHexName = highColorName
      highHexLetter = highColorLett

    } else {
      // increase
      incHexColor = incColor_LA
      incHexName = incColorName_LA
      incHexLetter = incColorLett_LA
      // decrease
      // decHexColor = decColor_LA
      // decHexName = decColorName_LA
      // decHexLetter = decColorLett_LA
      // high
      highHexColor = highColor_LA
      highHexName = highColorName_LA
      highHexLetter = highColorLett_LA
    }

    html =
    // `<p id='instTxt'>Now you will be asked about your performance in each of the square games (<span style='color: ${incHexColor}'><strong>${incHexName} square (${incHexLetter})</strong></span>, <span style='color:${decHexColor}'><strong>${decHexName} square (${decHexLetter})</strong></span>, <span style='color: ${highHexColor}'><strong>${highHexName} square (${highHexLetter})</strong></span>).<br><br>`+
    `<p id='instTxt'>Now you will be asked about your performance in each of the square games (<span style='color: ${incHexColor}'><strong>${incHexName} square (${incHexLetter})</strong></span> and <span style='color: ${highHexColor}'><strong>${highHexName} square (${highHexLetter})</strong></span>).<br><br>`+
    "In the next part, you will see a few screens similar to this:<br></p>"+
    "<img style='border: 1px solid #ddd' src='img/InstPrefRating.png' alt='Landscape' width='65%' height='15%' >"+
    "<p id='instTxt'>Simply use the mouse to select your response.<br>"+
    `</p>`

    return html
  },
  choices: ["Continuer"],
  on_finish:function(data){
    data.test_part = 'instPerfRating';
    data.instPerfRatingRT = jsPsych.data.get().last(1).values()[0].rt;
    var InstlistPrefApproachTimeTmp = jsPsych.data.get().filter({test_part:'instPerfRating'}).last(1).select('time_elapsed').values;
    var InstlistPrefApproachRT = jsPsych.data.get().filter({test_part:'instPerfRating'}).last(1).select('instPerfRatingRT').values;
    data.gettimeinstPerfRating =  InstlistPrefApproachTimeTmp[0]- InstlistPrefApproachRT[0];
  },
};


var surveyUnderstanding = {
  type: 'survey-multi-choice',
  preamble: "<br><br><strong>Answer the following questions to verify your understand the experimental instructions.</strong>",
  questions: [

    {
      prompt: "Based on what characteristics do the shapes vary?", 
      name: 'ShapesDimensions', 
      options: [
        'By colour',
        'By height alone',
        'By height and width'
    ], 
      required: true // false
    },
    // {
    //   prompt: "What type of environments are in the experiment?", 
    //   name: 'EnvironmentType', 
    //   options: [
    //     'Both environments give you multiple options to choose from',
    //     'In one enviroment you can choose from multiple option, in another you must choose one option',
    //     'Both environment present you with multiple options, but in one you can choose multiple options instead of one'
    //   ], 
    //   required: true // false
    // },
    {
      prompt: "In the environment where you have the correct option, how are points given?", 
      name: 'RulePoints', 
      options: [
        'The closest to the right combination of height and width, the more points',
        'Only one option will give you points',
        'Points are given at random'
    ], 
      required: true
    }, 
    // {
    //   prompt: "Receiving points is?", 
    //   name: 'PointsChance', 
    //   options: [
    //     'Probabilistic',
    //     'Deterministic'
    //   ], 
    //   required: true // false
    // },
    {
      prompt: "The rule of the game (ie. the right combination of heigth and width)...?", 
      name: 'RuleExperiment', 
      options: [
        'Is always the same',
        'Changes sometimes',
        'Is always changing'

      ], 
      required: true // false
    }
    // {
    //   prompt: "?", 
    //   name: '', 
    //   options: [], 
    //   required: true // false
    // }
  ],
  randomize_question_order: true, // randomly display the order of questions
  on_finish: function(data){
    // data structure: https://www.jspsych.org/6.3/plugins/jspsych-survey-multi-choice/
    data.test_part = 'understanding';
    responses = JSON.parse(JSON.stringify(data.response));
    console.log(responses)

    // Check if the response matches the correct answers
    isMatching = checkResponse(qUnderstanding, responses); 
    // Output the result
    console.log("Participant's response matches the correct answers:", isMatching);

    if (isMatching == true){
      data.understanding = JSON.stringify(responses);
      data.understandingRT = data.rt;
      data.understandingQOrder = JSON.stringify(data.question_order);
    } else {
      // show instructions again
      isMatching = false;
    }

    


  }
};

