
//shaps
var shaps_qn = ['1) I would enjoy my favorite television or radio program',
'2) I would enjoy being with family or close friends',
'3) I would find pleasure in my hobbies and pastimes',
'4) I would be able to enjoy my favorite meal',
'5) I would enjoy a warm bath or refreshing shower',
'6) I would find pleasure in the scent of flowers or the smell of a fresh sea breeze or freshly baked bread',
'7) I would enjoy seeing other people’s smiling faces',
'8) I would enjoy looking smart when I have made an effort with my appearance',
'9) I would enjoy reading a book, magazine or newspaper',
'10) I would enjoy a cup of tea or coffee or my favorite drink',
'11) I would find pleasure in small things; e.g., bright sunny day, a telephone call from a friend',
'12) I would be able to enjoy a beautiful landscape or view',
'13) I would get pleasure from helping others',
'14) Please select "Definitely agree"',
'15) I would feel pleasure when I receive praise from other people'];
var shaps_preamble = "Below you will find a list of statements that you may or may not be agree with. Please read each statement carefully and indicate if you agree. Please respond to all items.";
var shaps_options = ['Definitely agree', 'Agree', 'Disagree', 'Strongly Disagree'];
var shaps_questions = [];
for (var i = 0; i < shaps_qn.length; i ++){
  var this_q = {prompt: shaps_qn[i], options: shaps_options, required: true};
  shaps_questions.push(this_q);
}
var shaps_questionaire = {
  type: "evan-quiz",
  preamble: ["<p align='center'> " + shaps_preamble + "</p>"],
  questions: shaps_questions,
  data: {Q_name: 'shaps', block_number: 'Q'} // what block is this?
}

// DEMO
var demo_column = ['Éducation',
'Travail',
'Revenu',
'État civil',
'Satisfaction de vie'
];

var demo_qn = ['Éducation',
'Travail',
'Quelle est la fourchette de votre revenu mensuel?',
'État civil',
'En général, à quel point êtes-vous satisfait de votre vie actuellement?'
];

var demo_options1 = [
  `enseignement niveau collège ou pré-collège`,
 `enseignement niveau lycée (CAP, baccalauréat)`,
 `enseignement supérieur court (bac+2)`, 
 `enseignement supérieur niveau licence (bac+3)`,
 `enseignement supérieur niveau master (bac+5)`,
 `enseignement supérieur niveau doctorat (bac+8)`,
 `Préfère ne pas dire`
 ];
 
 var demo_options2 = [`Employé à plein temps (35 heures ou plus par semaine)`,
 `Employé à temps partiel (jusqu'à 34 heures par semaine)`,
 `Chômeur et actuellement à la recherche d'un emploi`,
 `Chômeur et ne recherche pas actuellement d'emploi`,
 `Chômage partiel`,
 `Étudiant`,
 `Retraité`,
 `Manuel`,
 `Auto-entrepreneur`,
 `Incapable de travailler`,
 `Préfère ne pas dire`
 ];
 var demo_options3 = [`moins de €500`,
 `entre €500 et €1000`,
 `entre €1000 et €1500`,
 `entre €1500 et €2000`,
 `entre €2000 et €3000`,
 `entre €3000 et €5000`,
 `plus de €5000`,
 `Préfère ne pas dire`];
 
 var demo_options4 = [
 `Célibataire`,
 `Marié ou en partenariat domestique`,
 `Divorcé/Séparé`,
 `Veuf`,
 `Préfère ne pas dire`];
 
 var demo_options5 = [
   `0 (pas du tout)`,
   `1`,
   `2`,
   `3`,
   `4`,
   `5`,
   `6`,
   `7`,
   `8`,
   `9`,
   `10 (très)`,
   `Préfère ne pas dire`
 ];


var demo_preamble = '<strong>Démographique</strong>';
var demo_questions = [];
for (var i = 0; i < demo_qn.length; i ++){
  if (i==0){
    var this_q = {prompt: demo_qn[i], options: demo_options1, required: true};
    demo_questions.push(this_q);
  } else if (i==1){
    var this_q = {prompt: demo_qn[i], options: demo_options2, required: true};
    demo_questions.push(this_q);
  } else if (i==2){
    var this_q = {prompt: demo_qn[i], options: demo_options3, required: true};
    demo_questions.push(this_q);
  } else if (i==3){
    var this_q = {prompt: demo_qn[i], options: demo_options4, required: true};
    demo_questions.push(this_q);
  } else if (i==4){
    var this_q = {prompt: demo_qn[i], options: demo_options5, required: true};
    demo_questions.push(this_q);
  }
}
var demo_questionaire = {
  type: "evan-quiz",
  preamble: ["<p align='center'> " + demo_preamble + "</p>"],
  questions: demo_questions,
  data: {Q_name: 'DEMO', block_number: 'Q'} // what block is this?
}

//IQ
//	IQ QUESTIONAIRE PLUGIN
var  iq_qn1 = ['1) What number is one fifth of one fourth of one ninth of 900?',
'2) Zach is taller than Matt and Richard is shorter than Zach. Which of the following statements would be the most accurate?',
'3) Joshua is 12 years old and his sister is three times as old as he. When Joshua is 23 years old, how old will his sister be?',
'4) If the day after tomorrow is two days before Thursday then what day is it today?',
'5) In the following alphanumeric series, what letter comes next? K N P S U',
'6) In the following alphanumeric series, what letter comes next? V Q M J H',
'7) In the following alphanumeric series, what letter comes next? I J L O S',
'8) In the following alphanumeric series, what letter comes next? Q S N P L'];

var  iq_qn2 = [	'<center><img src="mx45_q.png"><br><img src="mx45_a.png"><br></center>'+
'9) Which figure fits into the missing slot?',

'<center><img src="mx46_q.png"><br><img src="mx46_a.png"><br></center>'+
'10) Which figure fits into the missing slot?',

'<center><img src="mx47_q.png"><br><img src="mx47_a.png"><br></center>'+
'11) Which figure fits into the missing slot?',

'<center><img src="mx55_q.png"><br><img src="mx55_a.png"><br></center>'+
'12) Which figure fits into the missing slot?'];


var  iq_qn3 = [	'13) All the cubes below have a different image on each side. Select the choice that represents a rotation of the cube labeled X.<br>' +
'<center><img src="rsd3_q.png"></center>',

'14) All the cubes below have a different image on each side. Select the choice that represents a rotation of the cube labeled X.<br>' +
'<center><img src="rsd4_q.png"></center>',

'15) All the cubes below have a different image on each side. Select the choice that represents a rotation of the cube labeled X.<br>' +
'<center><img src="rsd6_q.png"></center>',

'16) All the cubes below have a different image on each side. Select the choice that represents a rotation of the cube labeled X.<br>' +
'<center><img src="rsd8_q.png"></center>'];

var iq_options1 = ["2", "3", "4", "5", "6","7"];
var iq_options2 = ["Richard is taller than Matt", "Richard is shorter than Matt",  "Richard is as tall as Matt" ,"It's impossible to tell"];
var iq_options3 = ["25" ,"39", "44", "47" ,"53", "57"];
var iq_options4 = ["Friday" ,"Monday", "Wednesday",  "Saturday" ,"Tuesday", "Sunday"];
var iq_options5 = ["S" ,"T", "U",  "V" ,"W", "X"];
var iq_options6 = ["E" ,"F", "G", "H" ,"I", "J"];
var iq_options7 = ["T" ,"U", "V",  "X" ,"Y", "Z"];
var iq_options8 = ["J" ,"H", "I", "N" ,"M", "L"];
var iq_options9 = ["A" ,"B", "C", "D" ,"E", "F"];
var iq_options10 = ["A" ,"B", "C", "D" , "E", "F","G","H"];

var iq_preamble = '<strong>Please read each question carefully and answer as best as you can.</strong>';

var iq_questions = [];
for (var i = 0; i < iq_qn1.length; i ++){
  if (i==0){
    var this_q = {prompt: iq_qn1[i], options: iq_options1, required: true};
    iq_questions.push(this_q);
  }
  else if(i==1){
    var this_q = {prompt: iq_qn1[i], options: iq_options2, required: true};
    iq_questions.push(this_q);
  }
  else if(i==2){
    var this_q = {prompt: iq_qn1[i], options: iq_options3, required: true};
    iq_questions.push(this_q);
  }
  else if(i==3){
    var this_q = {prompt: iq_qn1[i], options: iq_options4, required: true};
    iq_questions.push(this_q);
  }
  else if(i==4){
    var this_q = {prompt: iq_qn1[i], options: iq_options5, required: true};
    iq_questions.push(this_q);
  }
  else if(i==5){
    var this_q = {prompt: iq_qn1[i], options: iq_options6, required: true};
    iq_questions.push(this_q);
  }
  else if(i==6){
    var this_q = {prompt: iq_qn1[i], options: iq_options7, required: true};
    iq_questions.push(this_q);
  }
  else if(i==7){
    var this_q = {prompt: iq_qn1[i], options: iq_options8, required: true};
    iq_questions.push(this_q);
  }
};
for (var i = 0; i < iq_qn2.length; i ++){
  var this_q = {prompt: iq_qn2[i], options: iq_options9, required: true};
  iq_questions.push(this_q);
};
for (var i = 0; i < iq_qn3.length; i ++){
  var this_q = {prompt: iq_qn3[i], options: iq_options10, required: true};
  iq_questions.push(this_q);
};

var iq_questionaire = {
  type: "evan-quiz",
  preamble: ["<p align='center'> " + iq_preamble + "</p>"],
  questions: iq_questions,
  data: {Q_name: 'iq', block_number: 'Q'} // what block is this?
}

// DOPS (ANHEDONIA)
var dops_qn = ['1)<strong> I enjoy a good meal</strong>',
'<strong>Compared with normal</strong>, this is:',
'2)<strong> I enjoy swapping stories and experiences with other people</strong>',
'<strong>Compared with normal</strong>, this is:',
'3)<strong> I enjoy those moments when I can really relax</strong>',
'<strong>Compared with normal</strong>, this is:',
'4)<strong> I enjoy listening to music</strong>',
'<strong>Compared with normal</strong>, this is:',
'5)<strong> I enjoy sex (alone or with someone else)</strong>',
'<strong>Compared with normal</strong>, this is:',
'6)<strong> I enjoy winning in games or in sports</strong>',
'<strong>Compared with normal</strong>, this is:',
'7)<strong> I enjoy physical activity (anything from light exercise to intensive sports)</strong>',
'<strong>Compared with normal</strong>, this is:',
'8)<strong> I enjoy a hot bath or a refreshing shower</strong>',
'<strong>Compared with normal</strong>, this is:',
'9) I enjoy pleasant smells</strong>',
'<strong>Compared with normal</strong>, this is:',
'10)<strong> I enjoy a nice drink (for example coffee, tea, coke, beer)</strong>',
'<strong>Compared with normal</strong>, this is:',
'11)<strong> I enjoy having close friendships</strong>',
'<strong>Compared with normal</strong>, this is:',
'12)<strong> I enjoy being with family or good friends</strong>',
'<strong>Compared with normal</strong>, this is:',
'13)<strong> I enjoy meeting new people</strong>',
'<strong>Compared with normal</strong>, this is:',
'14)<strong> Select "very much"</strong>',
'<strong>Select "much more"</strong>, this is:',
'15)<strong> I enjoy the small things in life</strong>',
'<strong>Compared with normal</strong>, this is:',
'16)<strong> I enjoy sexual intimacy (for example kissing, touching each other, cuddling)</strong>',
'<strong>Compared with normal</strong>, this is:',
'17)<strong> I enjoy seeing beautiful things</strong>',
'<strong>Compared with normal</strong>, this is:',
'18)<strong> I enjoy spending time on my hobbies</strong>',
'<strong>Compared with normal</strong>, this is:',
'19)<strong> I enjoy getting better at something</strong>',
'<strong>Compared with normal</strong>, this is:',
'20)<strong> I enjoy doing things with other people</strong>',
'<strong>Compared with normal</strong>, this is:',
'21)<strong> I enjoy feeling sexually aroused</strong>',
'<strong>Compared with normal</strong>, this is:',
'22)<strong> I enjoy learning new things</strong>',
'<strong>Compared with normal</strong>, this is:'];

var dops_preamble = "This questionnaire is about how you experience pleasure. Everyone is different and enjoys different things. There is also a difference in the degree to which people can enjoy things. Alongside these differences between people, one and the same person can experience different levels of pleasure. We would like to ask you about how much you have enjoyed things in the past two weeks and to compare this to what is normal for you. <br><br>The questionnaire lists various situations and you will be asked how much you have enjoyed these situations <strong>in the past two weeks</strong>. Although you may not have experienced all of these situations in the past two weeks, please imagine what you would have felt in those situations. For example, if you see ‘I enjoy a beautiful snowy landscape’ but it hasn’t actually snowed recently, think about a snowy landscape and imagine how much you would have enjoyed it in the past two weeks.<br><br>There are two questions to answer for each situation. The first question is about how much you enjoyed this situation <strong>in the past two weeks</strong>. You can indicate this by clicking somewhere along the line that runs from ‘not at all’ to ‘very much’. The second question is about whether this amount of pleasure is more, just as much or less than you normally feel.";
var dops_options1 = ['-4 (Not at all)', '-3', '-2','-1','0','1','2','3','4 (Very Much)'];
var dops_options2 = ['Much less', 'Less', 'Just as much', 'More','Much more'];
var dops_questions = [];
for (var i = 0; i < dops_qn.length; i ++){
  if((i%2)==0){
    var this_q = {prompt: dops_qn[i], options: dops_options1, required: true};
  } else{
    var this_q = {prompt: dops_qn[i], options: dops_options2, required: true};
  }
  dops_questions.push(this_q);
}

var dops_questionaire = {
  type: "evan-quiz",
  preamble: ["<p align='center'> " + dops_preamble + "</p>"],
  questions: dops_questions,
  data: {Q_name: 'dops', block_number: 'Q'} // what block is this?
}



//SHAPS (ANHEDONIA)
var shaps_qn = ['1) I would enjoy my favorite television or radio program',
'2) I would enjoy being with family or close friends',
'3) I would find pleasure in my hobbies and pastimes',
'4) I would be able to enjoy my favorite meal',
'5) I would enjoy a warm bath or refreshing shower',
'6) I would find pleasure in the scent of flowers or the smell of a fresh sea breeze or freshly baked bread',
'7) I would enjoy seeing other people’s smiling faces',
'8) I would enjoy looking smart when I have made an effort with my appearance',
'9) I would enjoy reading a book, magazine or newspaper',
'10) I would enjoy a cup of tea or coffee or my favorite drink',
'11) I would find pleasure in small things; e.g., bright sunny day, a telephone call from a friend',
'12) I would be able to enjoy a beautiful landscape or view',
'13) I would get pleasure from helping others',
'14) Please select "Definitely agree"',
'15) I would feel pleasure when I receive praise from other people'];
var shaps_preamble = "Below you will find a list of statements that you may or may not be agree with. Please read each statement carefully and indicate if you agree. Please respond to all items.";
var shaps_options = ['Definitely agree', 'Agree', 'Disagree', 'Strongly Disagree'];
var shaps_questions = [];
for (var i = 0; i < shaps_qn.length; i ++){
  var this_q = {prompt: shaps_qn[i], options: shaps_options, required: true};
  shaps_questions.push(this_q);
}
var shaps_questionaire = {
  type: "evan-quiz",
  preamble: ["<p align='center'> " + shaps_preamble + "</p>"],
  questions: shaps_questions,
  data: {Q_name: 'shaps', block_number: 'Q'} // what block is this?
}
//timeline.push(shaps_questionaire)

// PHQ (LOW MOOD)
var phq_qn = ['Little interest or pleasure in doing things',
    'Feeling down, depressed or hopeless',
    'Trouble falling asleep, staying asleep, or sleeping too much',
    'Feeling tired or having little energy',
    'Poor appetite or overeating',
    'Select "Nearly every day"',
    'Feeling bad about yourself - or that you are a failure or have let yourself or your family down',
    'Trouble concentrating on things, such as reading the newspaper or watching television',
    'Moving or speaking so slowly that other people could have noticed. Or the opposite - being so fidgety or restless that you have been moving around a lot more than usual',
    'Thought that you would be better off dead, or of hurting yourself in some way'
  ];
  var phq_preamble = '<strong> Over the last 2 weeks, how often have you been bothered by any of the following problems?</strong>';
  var phq_options = ["Not at All",  "Several Days", "More than half the days",  "Nearly every day"];

  var phq_questions = [];
  for (var i = 0; i < phq_qn.length; i ++){
    var this_q = {prompt: phq_qn[i], options: phq_options, required: true};
    phq_questions.push(this_q);
  }
  var phq_questionaire = {
    type: "evan-quiz",
    preamble: ["<p align='center'> " + phq_preamble + "</p>"],
    questions: phq_questions,
    data: {Q_name: 'phq', block_number: 'Q'} // what block is this?
  }
  //timeline.push(phq_questionaire)  //timeline.push(anxiety_questionaire)

//APATHY PLUGIN / Apathy evaluation scale
var  apathy_qn =[' 1) I am interested in things. ',
'2) I get things done during the day. ',
'3) Getting things started on my own is important to me.',
'4) I am interested in having new experiences.  ',
'5) I am interested in learning new things.  ',
'6) I put little effort into anything.  ',
'7) I approach life with intensity. ',
'8) Seeing a job through to the end is important to me. ',
'9) I spend time doing things that interest me. ',
'10) Someone has to tell me what to do each day. ',
'11) I am less concerned about my problems than I should be. ',
'12) I have friends.  ',
'13) Getting together with friends is important to me.',
'14) When something good happens, I get excited.' ,
'15) I have an accurate understanding of my problems. ',
'16) Please select "Not at all true". ',
'17) Getting things done during the day is important to me.',
'18) I have initiative.',
'19) I have motivation.' ];

var apathy_preamble = '<strong>For each question, choose the answer that best describes your thoughts, feelings, and actions during the past 4 weeks.</strong>';
var apathy_options = [ "Not at all true","Slightly true","Somewhat true","Very true"];

var apathy_questions = [];
for (var i = 0; i < apathy_qn.length; i ++){
  var this_q = {prompt: apathy_qn[i], options: apathy_options, required: true};
  apathy_questions.push(this_q);
}
var apathy_questionaire = {
  type: "evan-quiz",
  preamble: ["<p align='center'> " + apathy_preamble + "</p>"],
  questions: apathy_questions,
  data: {Q_name: 'apathy', block_number: 'Q'} // what block is this?
}

// FRENCH VERSION
//ANXIETY PLUGIN
var  anxiety_qn =[' 1) Je me sens dans de bonnes dispositions.',
  '2) Je me sens nerveux(se) et agité(e).',
  '3) Je me sens content(e) de moi-même.',
  "4) Je voudrais être aussi heureux(se) que les autres semblent l'être.",
  "5) J'ai l'impression d'être un(e) raté(e).",
  '6) Je me sens reposé(e).',
  "7) Je suis d'un grand calme.",
  "8) Je sens que les difficultés s'accumulent au point où je n'arrive pas à les surmonter.",
  "9) Je m'en fais trop pour des choses qui n'en valent pas vraiment la peine.",
  '10) Je suis heureux(se).',
  "11) J'ai des pensées troublantes.",
  "12) Je manque de confiance en moi.",
  "13) Je me sens en sécurité.",
  "14) Prendre des décisions m'est facile.",
  "15) Je sens que je ne suis pas à la hauteur de la situation.",
  "16) Je suis satisfait(e).",
  "17) Je fais attention à cette question (veuillez répondre 'parfois' si c’est le cas).",
  "18) Des idées sans importance me passent par la tête et me tracassent.",
  "19) Je prends les déceptions tellement à cœur que je n'arrive pas à les chasser de mon esprit.",
  "20) Je suis une personne qui a les nerfs solides.",
  "21) Je deviens tendu(e) ou bouleversé(e) quand je songe à mes préoccupations et à mes intérêts récents."];
  
  var anxiety_preamble = '<strong>Lisez chaque déclaration et sélectionnez la réponse appropriée pour indiquer comment vous vous sentez en général. Il n’y a pas de bonnes ou mauvaises réponses. Ne passez pas trop de temps sur une déclaration, mais donnez la réponse qui semble décrire vos sentiments en général.</strong>';
  var anxiety_options = ["Presque jamais","Parfois","Souvent","Presque toujours"];
  
  var anxiety_questions = [];
  for (var i = 0; i < anxiety_qn.length; i ++){
    var this_q = {prompt: anxiety_qn[i], options: anxiety_options, required: true};
    anxiety_questions.push(this_q);
  }
  var anxiety_questionaire = {
    type: "evan-quiz",
    preamble: ["<p align='center'> " + anxiety_preamble + "</p>"],
    questions: anxiety_questions,
    data: {Q_name: 'stai', block_number: 'Q'} // what block is this?
  }
  
  var phq_qn = ['1) Peu d’intérêt ou de plaisir à faire des choses',
      '2) Être triste, déprimé(e) ou désespéré(e)',
      '3) Difficulté à s’endormir ou à rester endormi(e), ou à dormir trop',
      '4) Se sentir fatigué(e) ou manquer d’énergie',
      '5) Avoir peu d’appétit ou manger trop',
      '6) Sélectionnez "Presque tous les jours"',
      '7) Avoir une mauvaise opinion de soi-même, ou avoir le sentiment d’être nul(le), ou d’avoir déçu sa famille ou s’être déçu(e) soi-même',
      '8) Avoir du mal à se concentrer, par exemple, pour lire le journal ou regarder la télévision',
      '9) Bouger ou parler si lentement que les autres auraient pu le remarquer. Ou au contraire, être si agité(e) que vous avez eu du mal à tenir en place par rapport à d’habitude',
      '10) Penser qu’il vaudrait mieux mourir ou envisager de vous faire du mal d’une manière ou d’une autre'
    ];
    var phq_preamble = '<strong> Au cours des 2 dernières semaines, à quelle fréquence avez-vous été gêné par l’un des problèmes suivants ?</strong>';
    var phq_options = ["Jamais", "Plusieurs jours", "Plus de la moitié des jours", "Presque tous les jours"];
    
    
    var phq_questions = [];
    for (var i = 0; i < phq_qn.length; i ++){
    var this_q = {prompt: phq_qn[i], options: phq_options, required: true};
    phq_questions.push(this_q);
    }
    var phq_questionaire = {
    type: "evan-quiz",
    preamble: ["<p align='center'> " + phq_preamble + "</p>"],
    questions: phq_questions,
    data: {Q_name: 'phq', block_number: 'Q'} // what block is this?
    }
    
    
    //XUNG PLUGIN
    var zung_qn = ['1) Je me sens decouragé(e) et faible.',
      '2) Le matin est le moment où je me sens le mieux.',
      '3) J’ai des crises de larmes ou comme si j’en avais.',
      '4) J’ai du mal à dormir la nuit.',
      '5) Je mange autant que d’habitude.',
      '6) J’apprecié toujours le sexe.',
      '7) Je remarque que je perds du poids.',
      '8) J’ai des problèmes de constipation.',
      '9) Mon cœur bat plus vite que d’habitude.',
      '10) Je suis fatiguè(e) sans raison.',
      '11) Moin esprit est aussi clair que d’habitude.',
      '12) Je trouve aisé de faire les choses que j’ai l’habitude de faire.',
      "13) Je suis inquiet(e) et je ne peux pas rester tranquille.",
      '14) Je me sens optimiste envers le futur.',
      '15) Je suis plus irritable que d’habitude.',
      '16) Je trouve cela aisé de prendre des décisions.',
      '17) Je me sens utile et nécessaire.',
      '18) Je fais attention à cette question (choisissez "parfois").',
      '19) Ma vie est assez complète.',
      '20) Je pense que les autres se sentiraient mieux si j’etais mort(e).',
      '21) Je continue à apprécier les choses que je fais.'];
      
    var zung_preamble = '<strong>Veuillez lire chaque déclaration et décider À QUEL POINT celle-ci décrit ce que vous avez ressenti au cours des DERNIERS JOURS.</strong>';
    var zung_options = ["Un peu", "Parfois", "Une bonne partie du temps", "La plupart du temps"];
      
    
    var zung_questions = [];
    for (var i = 0; i < zung_qn.length; i ++){
    var this_q = {prompt: zung_qn[i], options: zung_options, required: true};
    zung_questions.push(this_q);
    }
    var zung_questionaire = {
    type: "evan-quiz",
    preamble: ["<p align='center'> " + zung_preamble + "</p>"],
    questions: zung_questions,
    data: {Q_name: 'ZUNG', block_number: 'Q'} // what block is this?
    }
    
    //APATHY PLUGIN / Apathy evaluation scale
    var apathy_qn = [
      '1) Je m’intéresse aux choses.',
      '2) Je fais des activités pendant la journée.',
      '3) Faire les choses de ma propre initiative est important pour moi.',
      '4) Je suis intéressé(e) à participer à des activités nouvelles.',
      '5) Je suis intéressé(e) à apprendre des choses nouvelles.',
      '6) Je fais peu d’effort.',
      '7) J’aborde la vie avec intensité.',
      '8) Terminer un travail est important pour moi.',
      '9) Je passe du temps à faire des choses qui m’intéressent.',
      '10) On doit me dire ce que je dois faire chaque jour.',
      '11) Je suis moins concerné(e) par mes difficultés que je ne devrais l’être.',
      '12) J’ai des amis.',
      '13) Rencontrer mes amis est important pour moi.',
      '14) Lorsque quelque chose de positif arrive, je suis tout excité(e).',
      '15) J’ai une connaissance juste de mes difficultés.',
      '16) Je fais attention à cette question (choisissez "un peu").',
      '17) Faire des activités pendant la journée est important pour moi.',
      '18) Je prends des initiatives.',
      '19) Je suis motivé(e).'
  ];
      
    var apathy_preamble = '<strong>Pour chaque question, choisissez la réponse qui décrit le mieux vos pensées, sentiments et actions au cours des 4 dernières semaines.</strong>';
    var apathy_options = ["Pas du tout", "Un peu", "Assez", "Beaucoup"];
      
    var apathy_questions = [];
    for (var i = 0; i < apathy_qn.length; i ++){
    var this_q = {prompt: apathy_qn[i], options: apathy_options, required: true};
    apathy_questions.push(this_q);
    }
    var apathy_questionaire = {
    type: "evan-quiz",
    preamble: ["<p align='center'> " + apathy_preamble + "</p>"],
    questions: apathy_questions,
    data: {Q_name: 'apathy', block_number: 'Q'} // what block is this?
    }
    
    var shaps_qn = [
      '1) Mon émission préférée de télévision ou de radio me procure beaucoup de plaisir.',
      '2) J’apprécie beaucoup d’être avec ma famille ou avec des amis intimes.',
      '3) Je trouve du plaisir dans mes hobbies et passe-temps.',
      '4) Je suis capable d’apprécier mon plat favori.',
      '5) J’aime beaucoup prendre un bain chaud ou une douche rafraîchissante.',
      '6) Je trouve du plaisir dans le parfum des fleurs ou dans l’odeur d’une fraîche brise de mer ou du pain fraîchement cuit.',
      '7) J’aime beaucoup voir des visages souriants autour de moi.',
      '8) J’apprécie beaucoup de paraître élégant(e) quand j’ai fait un effort pour soigner mon apparence.',
      '9) J’aime beaucoup lire un livre, un magazine ou un journal.',
      '10) J’apprécie beaucoup une tasse de thé ou de café ou un verre de ma boisson favorite.',
      '11) Je trouve du plaisir dans des petits riens tels qu’une journée ensoleillée ou un coup de téléphone d’un ami.',
      '12) Je suis capable d’apprécier un très beau paysage ou une très belle vue.',
      '13) Je prends plaisir à aider les autres.',
      '14) Veuillez sélectionner "Fortement d’accord".',
      '15) Je ressens du plaisir à recevoir les éloges d’autres personnes.'
  ];
  var shaps_preamble = "Ci-dessous, vous trouverez une liste de déclarations avec lesquelles vous pourriez ou non être d’accord. Veuillez lire chaque déclaration attentivement et indiquer si vous êtes d’accord. Veuillez répondre à tous les items.";
  // var shaps_options = ['Tout à fait d’accord', 'D’accord', 'Pas d’accord', 'Pas du tout d’accord'];
  var shaps_options = ['Fortement d’accord', 'D’accord', 'En désaccord', 'Fortement en désaccord'];
  
  
  var shaps_questions = [];
  for (var i = 0; i < shaps_qn.length; i ++){
  var this_q = {prompt: shaps_qn[i], options: shaps_options, required: true};
  shaps_questions.push(this_q);
  }
  var shaps_questionaire = {
  type: "evan-quiz",
  preamble: ["<p align='center'> " + shaps_preamble + "</p>"],
  questions: shaps_questions,
  data: {Q_name: 'shaps', block_number: 'Q'} // what block is this?
  }