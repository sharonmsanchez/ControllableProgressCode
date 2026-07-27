// var likert_scale = [
// //   "Strongly Disagree", 
// //   "Disagree", 
// //   "Neutral", 
// //   "Agree", 
// //   "Strongly Agree"
//     "Pas du tout d'accord",
//     "Pas d'accord",
//     "Neutre",
//     "D'accord",
//     "Tout à fait d'accord"
// ];

var likert_scale = [ // 
    "1 - Pas du tout d'accord",
    "2",
    "3",
    "4 - Neutre",
    "5",
    "6",
    "7 - Tout à fait d'accord"
  ];



// var bangs = { // original - ALL
//   type: 'survey-likert',
//   questions: [
//     // {prompt: "", name: '', labels: likert_scale},
//     {prompt: "Je pouvais faire des choix concernant la manière de jouer au jeu.", name: 'autonomy_1', labels: likert_scale, required: true},
//     {prompt: "Je pouvais jouer au jeu comme je le voulais.", name: 'autonomy_2', labels: likert_scale, required: true},
//     {prompt: "Je pouvais diriger ma propre expérience de jeu.", name: 'autonomy_3', labels: likert_scale, required: true},
//     {prompt: "Je me sentais obligé de prendre certaines actions dans le jeu.", name: 'autonomy_4', labels: likert_scale, required: true},
//     {prompt: "Beaucoup d'activités dans le jeu étaient ennuyeuses.", name: 'autonomy_5', labels: likert_scale, required: true},
//     {prompt: "Je me surprenais souvent à souhaiter pouvoir faire autre chose dans le jeu.", name: 'autonomy_6', labels: likert_scale, required: true},
//     {prompt: "Je sentais que je m'améliorais en jouant au jeu.", name: 'competence_1', labels: likert_scale, required: true},
//     {prompt: "Je sentais que je faisais des progrès en jouant au jeu.", name: 'competence_2', labels: likert_scale, required: true},
//     {prompt: "Je ressentais un sentiment d'accomplissement en jouant au jeu.", name: 'competence_3', labels: likert_scale, required: true},
//     {prompt: "Je n'arrivais pas à accomplir ce que je voulais en jouant au jeu.", name: 'competence_4', labels: likert_scale, required: true},
//     {prompt: "Je me sentais déçu par ma performance dans le jeu.", name: 'competence_5', labels: likert_scale, required: true},
//     {prompt: "J'avais l'impression de nouer des relations avec d'autres joueurs et/ou personnages dans le jeu.", name: 'competence_6', labels: likert_scale, required: true},
//   ],
//   randomize_question_order: true,
// //   scale_width: 200,
//   on_finish: function(data){

//     console.log("Data traj: ", jsPsych.data.get().filter({test_part: "rlInfo"}).last(1).values()[0].trajectoryEnvironment)
//     data.test_part = 'bangs';
//     data.squareColor = jsPsych.data.get().filter({test_part: "rlInfo"}).last(1).values()[0].squareColor; // new
//     data.squareName = jsPsych.data.get().filter({test_part: "rlInfo"}).last(1).values()[0].squareName;
//     data.bangsCondition = jsPsych.data.get().filter({test_part: "rlInfo"}).last(1).values()[0].condition;
//     data.bangsSession = jsPsych.data.get().filter({test_part: "rlInfo"}).last(1).values()[0].session;
//     data.bangsTrajectory  =  jsPsych.data.get().filter({test_part: "rlInfo"}).last(1).values()[0].trajectoryEnvironment;
//     data.bangsTrial =  jsPsych.data.get().filter({test_part: "rlInfo"}).last(1).values()[0].TrialNb;
//     data.bangsTrialIndex =  jsPsych.data.get().filter({test_part: "rlInfo"}).last(1).values()[0].trialIndex;
//     data.bangsBlock =  jsPsych.data.get().filter({test_part: "rlInfo"}).last(1).values()[0].BlockNb;
//     data.bangs = JSON.stringify(data.response);
//     data.bangsQorder = JSON.stringify(data.question_order);
//     data.bangsRT = data.rt;

//     // console.log(data.response)
    

//   }
// };

var bangs = {
  type: 'survey-likert',
  questions: [
    {prompt: "Je pouvais diriger ma propre expérience de jeu.", name: 'autonomy_satisfaction', labels: likert_scale, required: true},
    {prompt: "Je me sentais obligé de prendre certaines actions dans le jeu.", name: 'autonomy_frustration', labels: likert_scale, required: true},
    {prompt: "Je sentais que je m'améliorais en jouant au jeu.", name: 'competence_satisfaction', labels: likert_scale, required: true},
    {prompt: "Je me sentais déçu par ma performance dans le jeu.", name: 'competence_frustration', labels: likert_scale, required: true},
    ],
  randomize_question_order: true,
//   scale_width: 200,
  on_finish: function(data){

    console.log("Data traj: ", jsPsych.data.get().filter({test_part: "rlInfo"}).last(1).values()[0].trajectoryEnvironment)
    data.test_part = 'bangs';
    data.squareColor = jsPsych.data.get().filter({test_part: "rlInfo"}).last(1).values()[0].squareColor; // new
    data.squareName = jsPsych.data.get().filter({test_part: "rlInfo"}).last(1).values()[0].squareName;
    data.bangsCondition = jsPsych.data.get().filter({test_part: "rlInfo"}).last(1).values()[0].condition;
    data.bangsSession = jsPsych.data.get().filter({test_part: "rlInfo"}).last(1).values()[0].session;
    data.bangsTrajectory  =  jsPsych.data.get().filter({test_part: "rlInfo"}).last(1).values()[0].trajectoryEnvironment;
    data.bangsTrial =  jsPsych.data.get().filter({test_part: "rlInfo"}).last(1).values()[0].TrialNb;
    data.bangsTrialIndex =  jsPsych.data.get().filter({test_part: "rlInfo"}).last(1).values()[0].trialIndex;
    data.bangsBlock =  jsPsych.data.get().filter({test_part: "rlInfo"}).last(1).values()[0].BlockNb;
    data.bangs = JSON.stringify(data.response);
    data.bangsQorder = JSON.stringify(data.question_order);
    data.bangsRT = data.rt;

    // console.log(data.response)
    

  }
};

var bangs2 = {
      type: 'survey-likert2',
      questions: [
        // {prompt: "", name: '', labels: likert_scale},
        // {prompt: "Je pouvais faire des choix concernant la manière de jouer au jeu.", name: 'autonomy_1', labels: likert_scale, required: true},
        // {prompt: "Je pouvais jouer au jeu comme je le voulais.", name: 'autonomy_2', labels: likert_scale, required: true},
        {prompt: "Je pouvais diriger ma propre expérience de jeu.", name: 'autonomy_3', labels: likert_scale, required: true},
        {prompt: "Je me sentais obligé de prendre certaines actions dans le jeu.", name: 'autonomy_4', labels: likert_scale, required: true},
        // {prompt: "Beaucoup d'activités dans le jeu étaient ennuyeuses.", name: 'autonomy_5', labels: likert_scale, required: true},
        // {prompt: "Je me surprenais souvent à souhaiter pouvoir faire autre chose dans le jeu.", name: 'autonomy_6', labels: likert_scale, required: true},
        {prompt: "Je sentais que je m'améliorais en jouant au jeu.", name: 'competence_1', labels: likert_scale, required: true},
        // {prompt: "Je sentais que je faisais des progrès en jouant au jeu.", name: 'competence_2', labels: likert_scale, required: true},
        // {prompt: "Je ressentais un sentiment d'accomplissement en jouant au jeu.", name: 'competence_3', labels: likert_scale, required: true},
        // {prompt: "Je n'arrivais pas à accomplir ce que je voulais en jouant au jeu.", name: 'competence_4', labels: likert_scale, required: true},
        {prompt: "Je me sentais déçu par ma performance dans le jeu.", name: 'competence_5', labels: likert_scale, required: true},
        // {prompt: "J'avais l'impression de nouer des relations avec d'autres joueurs et/ou personnages dans le jeu.", name: 'competence_6', labels: likert_scale, required: true},
      ],
      randomize_question_order: true,
    //   scale_width: 200
    };