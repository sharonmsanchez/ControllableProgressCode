//%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%
//%%%%%%%%%%%%%% TASK %%%%%%%%%%%%%%%%%%%%%%%%%%
//%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%

//%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%
/***********%%%%%%%%%%%%%%%%% GENERIC %%%%%%%%%%%%%%%%%%%%%%%%%%***************/
/*******************************************************************************/
var blank = {
  type: 'html-keyboard-response',
  stimulus: function(){
    return  "<div style='font-size:45px;'></div>"
  },
  choices: jsPsych.NO_KEYS,
  trial_duration: 500,
  on_finish:function(data){
    data.test_part = 'blank';
  },
};

// fixation cross
var fixation_cross = {
    type: 'html-keyboard-response',
    stimulus: function(){
        return  "<div style='font-size:45px;'>+</div>"
    },
    choices: jsPsych.NO_KEYS,
    trial_duration: 500,
    on_finish:function(data){
      /********************************************************************************/
    start_time = performance.now();
    data.test_part = 'fixation';
    var fixationTimeTmp = jsPsych.data.get().filter({test_part:'fixation'}).select('time_elapsed').values[0];
    data.gettimeFixation = fixationTimeTmp[0] - 500;    
  },
};

// happiness ratings
var happyTrial = {
  type: 'html-slider-response',
  stimulus: "À quel point êtes-vous heureux actuellement ?<br><br>",
  labels: ['très mécontent','très heureux'],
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
    var happyTimeTmp = jsPsych.data.get().filter({test_part:'happy'}).select('time_elapsed').values[0];
    var happyRT = jsPsych.data.get().filter({test_part:'happy'}).select('happyRT').values[0];
    data.getimeHappy = happyTimeTmp[0] - happyRT[0];
  }
};


//%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%
/********************************************************************************/
/***********%%%%%%%%%%%%%%%%% ATTENTION CHECK %%%%%%%%%%%%%%%%%%%%%%%%%%***************/
/*******************************************************************************/

var attentionCheckInst = {
  type: 'html-button-response',
  // stimulus: `Est-ce que ce score <strong>${47}</strong> était présent dans le dernier bloc?<br><br>`,
  stimulus: `Avez-vous reçu le chiffre <strong>${47}</strong> comme score dans le jeu qui vient de se terminer?<br><br>`,
  choices: ['Oui', 'Non'],
  response_ends_trial:true,
  // trial_duration: 1000,
  on_finish:function(data){
    data.test_part = 'attentionCheckInst';
  }
};


var trialAttention = {
  type: 'html-button-response',
  stimulus: `Avez-vous reçu le chiffre <strong>${47}</strong> comme score dans le jeu qui vient de se terminer?`,
  data: {
    attScore: "from feedback" // "random" 
  },
  on_start: function(trialAttention){
    const randomValue = (Math.random()>0.5)+1; 
    console.log("randomV: ", randomValue)
    // latestFeedback = jsPsych.data.get().filter({test_part:'rlInfo'}).last(nTrajTrials).values()[0].feedbackTrial;
    latestFeedback = jsPsych.data.get().filter({test_part:'rlInfo'}).last(nTrajTrials).select("feedbackTrial").values;
    console.log("Latest feedback: ", latestFeedback)
    if (randomValue == 1) {
      // get random element of feedback trajectory of latest block
      attentionScore = getRandomTrainStimuli(latestFeedback)
      trialAttention.data.attScore = "from feedback";
      console.log("attention score - feed", attentionScore)
    } else {
      // propose a random number not in the feedback sequence (bw 0-100)
      attentionScore = getRandomUniqueNumber(latestFeedback)
      trialAttention.data.attScore = "random";
      console.log("attention score - random", attentionScore)
    }
    html = `Avez-vous reçu le chiffre <strong>${attentionScore}</strong> comme score dans le jeu qui vient de se terminer?<br><br>`

    trialAttention.stimulus = html;
  },
  choices: ['Oui', 'Non'],
  response_ends_trial:true,
  // trial_duration: timeAttention,
  on_finish:function(data){
    data.test_part = 'attentionCheck';
    data.attentionSession = session;
    data.attentionCondition = jsPsych.data.get().filter({test_part:'rlInfo'}).last(1).values()[0].condition;
    data.attentionEnvironment = jsPsych.data.get().filter({test_part:'rlInfo'}).last(1).values()[0].trajectoryEnvironment;
    data.attentionBlock = jsPsych.data.get().filter({test_part:'rlInfo'}).last(1).values()[0].BlockNb;
    data.attentionTrial = jsPsych.data.get().filter({test_part:'rlInfo'}).last(1).values()[0].TrialNb;
    data.attentionTrialIndex = jsPsych.data.get().filter({test_part:'rlInfo'}).last(1).values()[0].trialIndex;
    data.attention   = data.response;

    console.log("dir: ", data.response)

    if (data.response == null) {
      correct = 0; // No response, considered incorrect
    } else {
      // Check if the response is correct based on the direction
      if ((data.attScore == "from feedback" && data.response == 0) || (data.attScore == "random" && data.response == 1)) {
        correct = 1; // Correct response
      } else {
        correct = 0; // Incorrect response
      }
    }

    data.attentionCorrect  = correct;

    data.attentionRT = data.rt;
    var attentionRT = jsPsych.data.get().filter({test_part:'attentionCheck'}).select('attentionRT').values[0];
    var attentionTimeTmp = jsPsych.data.get().filter({test_part:'attentionCheck'}).select('time_elapsed').values[0];
    // data.gettimeattentionCheck = attentionTimeTmp[0] - attentionRT[0];
  }
};


var ifAttentionCheck = { // NEW
  timeline: [trialAttention],
  // timeline: [returnRandomTrial(attentionTrialLeft, attentionTrialRight)], // [attentionCheck]
  conditional_function: function(){

    if (session == "liking" ){
      return attIndx.includes(rlInfoTrialNb)

    }
  }
}


//%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%
/********************************************************************************/
/***********%%%%%%%%%%%%%%%%% TASK %%%%%%%%%%%%%%%%%%%%%%%%%%***************/
/*******************************************************************************/
// show coloured square at beginning of block
var squareTrial = {
type:'html-keyboard-response',
on_start: function(squareTrial){
  set_html_NoBorder()
  // set_html_border()
  squareColor = colorTrajectory[trialIndex]
  trajectoryEnvironment = getKeyByValue(trajDict, squareColor);
  if (session == "liking"){ // reset attention array

    if (trajectoryEnvironment == "2D"){
      incIdxAtt= []

    } else if (trajectoryEnvironment == "3D") {
      decIdxAtt= []

    } else {
      highIdxAtt = []
    }
  }

},
stimulus: function(){ // function(data)?

  squareColor = colorTrajectory[trialIndex]
  squareName = colorDict[squareColor][0]
  // console.log("SQUARE COLOR NAME: " + squareName);
  // console.log("SQUARE TRIAL COLOR: " + squareColor);

  html=
  `<svg width="150" height="150" style="position:absolute;top:50%;left:50%;margin-top: -50px;margin-left: -50px">`
  +`<rect x="5" y="5" rx="20" ry="20" width="140" height="140" style="fill:${squareColor};stroke:${squareColor};stroke-width:5;opacity:1"/>`
  +`</svg>`

  return html

},
choices: jsPsych.NO_KEYS,
trial_duration:timeRlOutcome, // here!
on_finish:function(data){
  squareColor = colorTrajectory[trialIndex]
  squareName = colorDict[squareColor][0]
  condition = agency[trialIndex]
  session = "liking"

  data.test_part = 'squareTrial';
  data.squareSession = session;
  data.squareCondition = condition;
  data.agencyOrder = iAgency2Start;
  data.agencySequence = agencySequence;
  data.trajectoryOrder = iTrajectory2Start; //
  trajectoryEnvironment = getKeyByValue(trajDict, squareColor);
  data.trajectorySequence = trajectoryEnvironment//trajectorySequence[trialIndex];
  data.squareName = squareName //getKeyByValue(trajDict,squareColor);
  data.squareColor = squareColor;
  data.squareTrialNb = rlInfoTrialNb;
  data.squareTrialIndex = trialIndex;
  data.squareBlockNb = rlBlockNb;

  // select icons
  iStimuli+=1
  console.log("iStimuli square: ", iStimuli)
  if (iStimuli = newStimuli.length){
    iStimuli = 0;
    newStimuli = shuffle(newStimuli);
  }
  icons = newStimuli[iStimuli]

  if (rlInfoTrialNb!= 0){ rlInfoTrialNb = 0} // reset trial counter

  // confidence trial + attention trial
  if (trajectoryEnvironment == "2D"){


    incIdx = chooseNonConsecutiveIncreasingValuesWithVariance(nTrajTrials, nConfTrial);
    console.log("Increasing idx: ", incIdx)
    // console.log("Lenght INC", incIdx.length)
    attIndx = chooseNonConsecutiveIncreasingIndicesExcluding(nTrajTrials, attentionTrial, incIdx);
  }  else if (trajectoryEnvironment == "1D") { // if high



    // iconHIGH = findSmallestAndLargestFigures(icons, figData),

    // Call the function to get the array of indices for probabilityTmpWinHigh_temp
    highIdx = chooseNonConsecutiveIncreasingValuesWithVariance(nTrajTrials, nConfTrial);
    console.log("High idx: ", highIdx)
    // console.log("Lenght H", highIdx.length)
    attIndx = chooseNonConsecutiveIncreasingIndicesExcluding(nTrajTrials, attentionTrial, highIdx);
    
  } else {
    decIdx = chooseNonConsecutiveIncreasingValuesWithVariance(nTrajTrials, nConfTrial);
    console.log("Dec idx: ", decIdx)
    // console.log("Lenght INC", incIdx.length)
    attIndx = chooseNonConsecutiveIncreasingIndicesExcluding(nTrajTrials, attentionTrial, decIdx);
  }
  console.log("atte", attIndx)
  

  },
};

var squareTrial_LA = {
    type:'html-keyboard-response',
    on_start: function(squareTrial){
      set_html_NoBorder()
      // set_html_border()
      squareColor = colorTrajectory[trialIndex]
      trajectoryEnvironment = getKeyByValue(trajDict_LA, squareColor);
    
      if (session == "liking"){ // reset attention array
    
        if (trajectoryEnvironment == "2D"){
          incIdxAtt= []
    
        } else if (trajectoryEnvironment == "3D") {
          decIdxAtt= []
    
        } else {
          highIdxAtt = []
        }
      }
    },
    stimulus: function(){ // function(data)?
    
      squareColor = colorTrajectory[trialIndex]
      console.log("SQUARE TRIAL COLOR: " + squareColor);
      squareName = colorDict_LA[squareColor][0]
      // console.log("SQUARE COLOR NAME: " + squareName);
    
    
      html=
      `<svg width="150" height="150" style="position:absolute;top:50%;left:50%;margin-top: -50px;margin-left: -50px">`
      +`<rect x="5" y="5" rx="20" ry="20" width="140" height="140" style="fill:${squareColor};stroke:${squareColor};stroke-width:5;opacity:1"/>`
      +`</svg>`
    
      return html
    
    },
    choices: jsPsych.NO_KEYS,
    trial_duration:timeRlOutcome, // here!
    on_finish:function(data){
        squareColor = colorTrajectory[trialIndex]
        squareName = colorDict_LA[squareColor][0]
        condition = agency[trialIndex]
        session = "liking"
        
        data.test_part = 'squareTrial';
        data.squareSession = session;
        data.squareCondition = condition;
        data.agencyOrder = iAgency2Start;
        data.agencySequence = agencySequence;
        data.trajectoryOrder = iTrajectory2Start_LA; //
        data.trajectorySequence = trajectorySequence[trialIndex];
        data.squareName = squareName //getKeyByValue(trajDict_LA,squareColor);
        data.squareColor = squareColor;
        data.squareTrialNb = rlInfoTrialNb;
        data.squareTrialIndex = trialIndex;
        data.squareBlockNb = rlBlockNb;
    
      // select icons
        iStimuli+=1
        console.log("iStimuli square: ", iStimuli)
        if (iStimuli = newStimuli.length){
            console.log("IF statement - reset icons")
            iStimuli = 0;
            newStimuli = shuffle(newStimuli);
        }
        icons = newStimuli[iStimuli]

        if (rlInfoTrialNb!= 0){ rlInfoTrialNb = 0} // reset trial counter
    
        // confidence trial + attention trial
        if (trajectoryEnvironment == "2D"){
        
        
            incIdx = chooseNonConsecutiveIncreasingValuesWithVariance(nTrajTrials, nConfTrial);
            console.log("Increasing idx: ", incIdx)
            // console.log("Lenght INC", incIdx.length)
            attIndx = chooseNonConsecutiveIncreasingIndicesExcluding(nTrajTrials, attentionTrial, incIdx);
        }  else if (trajectoryEnvironment == "1D") { // if high
        
        
        
            // iconHIGH = findSmallestAndLargestFigures(icons, figData),
        
            // Call the function to get the array of indices for probabilityTmpWinHigh_temp
            highIdx = chooseNonConsecutiveIncreasingValuesWithVariance(nTrajTrials, nConfTrial);
            console.log("High idx: ", highIdx)
            // console.log("Lenght H", highIdx.length)
            attIndx = chooseNonConsecutiveIncreasingIndicesExcluding(nTrajTrials, attentionTrial, highIdx);
            
        } else {
            decIdx = chooseNonConsecutiveIncreasingValuesWithVariance(nTrajTrials, nConfTrial);
            console.log("Dec idx: ", decIdx)
            // console.log("Lenght INC", incIdx.length)
            attIndx = chooseNonConsecutiveIncreasingIndicesExcluding(nTrajTrials, attentionTrial, decIdx);
        }
        console.log("atte", attIndx)
  
    
    },
};

var ruleTrial = {
    type: 'html-keyboard-response',
    stimulus: '<p style="font-size: 30px;">Nouveau jeu !</p>', 
    choices: jsPsych.NO_KEYS,
    trial_duration: timeRlOutcome,
    on_start: function(){
      // squareColor = colorTrajectory[trialIndex]
      // trajectoryEnvironment = getKeyByValue(trajDict_LA, squareColor);
      trajectoryEnvironment = trajectory[trialIndex]

    },
    on_finish: function(){
      // select icons
      iStimuli+=1
      console.log("iStimuli square: ", iStimuli)
      if (iStimuli == newStimuli.length){
          console.log("IF statement - reset icons")
          iStimuli = 0;
          newStimuli = shuffle(newStimuli);
      }
      icons = newStimuli[iStimuli]

      if (rlInfoTrialNb!= 0){ rlInfoTrialNb = 0} // reset trial counter

      // confidence trial
      vectorConf = getConfTrials();
      console.log("Conf: ", vectorConf)
      
    }
};


var confidenceTrial = {
  // type: 'html-slider-response',
  type: 'html-slider-response-value',
  stimulus: function(data){
    // html = `Do you think this option will get you more points?<br><br>` //response
    // html = "Êtes-vous sûr d'avoir trouvé l'option cible ?<br><br>" //response
    html = `Que pensez-vous que seront vos points ?`
    
    return html
  },
  labels: ['0','100'],
  min: 0,
  max: 100,
  start:50,
  require_movement: true,
  response_ends_trial:true,
  slider_width:800,
  slider_number: true,
  on_finish:function(data){
    data.test_part = 'confidence';
    data.squareColor = jsPsych.data.get().filter({test_part: "rlInfo"}).last(1).values()[0].squareColor; // new
    data.squareName = jsPsych.data.get().filter({test_part: "rlInfo"}).last(1).values()[0].squareName;
    data.trajectoryEnvironment  =  jsPsych.data.get().filter({test_part: "rlInfo"}).last(1).values()[0].trajectoryEnvironment;
    data.confidenceTrial =  jsPsych.data.get().filter({test_part: "rlInfo"}).last(1).values()[0].TrialNb;
    data.confidenceTrialIndex =  jsPsych.data.get().filter({test_part: "rlInfo"}).last(1).values()[0].trialIndex;
    data.confidenceBlock =  jsPsych.data.get().filter({test_part: "rlInfo"}).last(1).values()[0].BlockNb;
    data.confidence   = data.response;
    data.confidenceRT = data.rt;
    data.confidenceCondition = jsPsych.data.get().filter({test_part: "rlInfo"}).last(1).values()[0].condition;
  }
};

var confidenceTrialInst = {
  type: 'html-slider-response', // html-slider-response-value
  stimulus: function(data){
    // html = "Êtes-vous sûr d'avoir trouvé l'option cible ?<br><br>" //response
    html = `Que pensez-vous que seront vos points ?`
    return html
  },
  // labels: ['0 (pas du tout confiant)','10 (très confiant)'],
  labels: ['0','100'],
  min: 0,
  max: 100,
  start:50,
  // require_movement: true,
  response_ends_trial:true,
  slider_width:800,
  on_finish:function(data){
    data.test_part = 'confidenceTrialInst';

  }
};

//%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%
/********************************************************************************/
/***********%%%%%%%%%%%%%%%%% GENERIC %%%%%%%%%%%%%%%%%%%%%%%%%%***************/
/*******************************************************************************/

/////////////// TRAINING TRIAL /////////////////////


/////////////// RL TASK CONTEXTS - HA /////////////////////



var block_HA_INC = {
    type: 'html-button-response-image-8x8',
    prompt: function(){
      return `<p><strong>${rlInfoTrialNb+1}/${nTrajTrials}</strong></p>`
    },
    // on_load: function() { // after rendering? maybe in plugin
    //   // wait for 3 seconds, then show the prompt
    //   setTimeout(function() {
    //     // document.getElementById("jspsych-html-button-response-image-btngroup").style.visibility = "visible";
    //     // document.getElementById("jspsych-html-button-response-image-btngroup").style.visibility = "hidden";
    //     document.getElementById("jspsych-html-button-response-image-stimulus").style.visibility = "visible";
    //     // document.style.visibility = "visible";
    //   }, 5000);
    // },
    on_start: function(block_HA_INC){
      squareColor = incColor
      // set_html_border_preference(squareColor)
  
      if (rlInfoTrialNb == 0){
  
        console.log("============ NEW GAME===========")
        
        //// icons and target of trial
        figData_s = cleanVectorAndFilterJSON(icons, figData)
        console.log("Fig DATA: ", figData_s)
        
        target = getTargetOption(figData_s);
        targetPath = "shapes/" + target;
        console.log("target", target)
        // console.log("targetPath", targetPath)
  
        //  select trajectory (ie relevant dimensions)
        // console.log("Trajectory: EASY")
        // trajDimensions = shuffle([0,0,1]); // easy 
        // trajDimensions = [1,0,0]; // easy - color
        console.log("Trajectory: MEDIUM")
        trajDimensions = shuffle([0,1,1]); // medium
        // trajDimensions = [1,0,1]; // easy - color + sf
        // console.log("Trajectory: HARD")
        // trajDimensions = shuffle([1,1,1]); // hard
         
        console.log("Trajectory dimensions :", trajDimensions)
  
        distancePoints = getPointsFromTarget(figData_s, target, trajDimensions)
        // console.log("Distance points: ", distancePoints)
  
      }

      block_HA_INC.stimulus = instructionGrid(trajDimensions)
    },

    stimulus: "Choisissez une forme",
    choices:function(){return icons},
    // trial_duration: 20000,
    on_finish: function(data){
      squareColor = incColor
      squareName = colorDict[squareColor][0]
      condition = "High Agency"
      trajectoryEnvironment = incTrajectory[rlInfoTrialNb];
  
      console.log("========================")
      console.log("CONDITION: ", condition)
      console.log("TRAJECTORY ENVIRONMENT: ", trajectoryEnvironment)
      console.log("TRIAL NUMBER: ", rlInfoTrialNb)
      console.log("TRIAL INDEX: ", trialIndex)
      console.log("BLOCK NUMBER: ", rlBlockNb)
      console.log("SESSION NUMBER: ", session)
      // console.log("COLOR TRAJECTORY: ", squareColor)
      // console.log("COLOR TRAJECTORY (name): ", squareName)
      // console.log("FEEDBACK TRIAL RESPONSE (actual trajectory): ", probabilityTmpWinInc[rlInfoTrialNb])
  
      data.test_part = 'rlInfo';
      data.TrialNb = rlInfoTrialNb;
      data.trialIndex = trialIndex;
      data.BlockNb = rlBlockNb;
      data.condition = condition;
      data.session = session;
      data.trajectoryEnvironment = trajectoryEnvironment;
      data.squareName = squareName;
      data.squareColor = squareColor
      data.choiceOrder = JSON.stringify(data.option_order);
      // console.log("Grid order: ", JSON.stringify(data.option_order))
      data.rlRT = data.rt;
      // console.log("RT", jsPsych.data.get().filter({test_part:'rlInfo'}).select('rlRT').values[0])
      var rlTrialRT = jsPsych.data.get().filter({test_part:'rlInfo'}).select('rlRT').values[0];
      var rlTrialTimeTmp = jsPsych.data.get().filter({test_part:'rlInfo'}).select('time_elapsed').values[0];
      data.gettimeRlTrial = rlTrialTimeTmp[0] - rlTrialRT[0];
  
      // ppt answer
      pptPosition = data.responses["position"]
      pptLabel = data.responses["choice"];
      data.choicePosition = pptPosition;
      data.choiceLabel = pptLabel;
      console.log("PPT POsition: ", pptPosition)
      console.log("PPT Label: ", pptLabel)
      // track choices
      // pptPositionList.push(pptPosition);
      // pptLabelList.push(pptLabel);
  
      response = data.responses["choice"];
      response += ".png";
      console.log("Target: ", target)
      // target_figure = figure_data[target_option];
      console.log("Target Values: ", figData_s[target])
      console.log("Response: ", response)
      console.log("Response Values: ", figData_s[response])
      console.log("Response Points: ", distancePoints[response].points)
  
  
       // Save ppt response for LA
      //  responsePath = "shapes/" + response;
       score = distancePoints[response].points;
       figuresTrajectory.push(response);
       scoreTrajectory.push(score)
   
       console.log("Figures trajectory: ", figuresTrajectory)
       console.log("Score trajectory: ", scoreTrajectory)
  
        data.feedbackTrial = distancePoints[response].points;
        data.feedbackLabel = "NA"; //feedLabel;
  
        if (distancePoints[response].points == 100){
            isCorrect = 1;
        } else {
            isCorrect = 0;
        }
        data.correct = isCorrect;// depends if target option
        data.target = target;
        data.dimensions= trajDimensions;
        data.nameDimensions = formatDimensions(trajDimensions);
        let gameID = trajectoryEnvironment + "-" + rlBlockNb;
        console.log("GameID: ", gameID)
        data.gameID = gameID;
  
        // shuffle grid
        icons = shuffle(icons);
    
        // if end game save parametera for replay
        if (session != 'preference'){
            if (rlInfoTrialNb+1 == nTrajTrials){
                console.log("SAVING GAME")
                game = {
                target: target,
                dimensions: trajDimensions,
                score: scoreTrajectory, 
                figures: figuresTrajectory,
                gameID: gameID
                }
                replay_inc.push(game)
        
                // // reset
                figuresTrajectory = [];
                scoreTrajectory= [];
            }
        }

        

    }
  };

  var block_HA_HIGH = {
    type: 'html-button-response-image-8x8',
    prompt: function(){
      return `<p><strong>${rlInfoTrialNb+1}/${nTrajTrials}</strong></p>`
    },
    on_start: function(block_HA_HIGH){
      squareColor = highColor
      // set_html_border_preference(squareColor)
  
      if (rlInfoTrialNb == 0){
  
        console.log("============ NEW GAME===========")
        
        //// icons and target of trial
        figData_s = cleanVectorAndFilterJSON(icons, figData)
        // console.log("Fig DATA: ", figData_s)
        
        target = getTargetOption(figData_s);
        targetPath = "shapes/" + target;
        console.log("target", target)
        // console.log("targetPath", targetPath)
  
        //  select trajectory (ie relevant dimensions)
        console.log("Trajectory: EASY")
        trajDimensions = shuffle([0,0,1]); // easy 
        // trajDimensions = [1,0,0]; // easy - color
         
        console.log("Trajectory dimensions :", trajDimensions)
  
        distancePoints = getPointsFromTarget(figData_s, target, trajDimensions)
        // console.log("Distance points: ", distancePoints)
  
      }
  
      // block_HA_HIGH.stimulus = "Choisissez une forme en utilisant seulement " + formatDimensions(trajDimensions);
      block_HA_HIGH.stimulus = instructionGrid(trajDimensions)
    },
    stimulus: "Choisissez une forme",
    choices:function(){return icons},
    // trial_duration: 20000,
    on_finish: function(data){
      squareColor = highColor
      squareName = colorDict[squareColor][0]
      condition = "High Agency"
      trajectoryEnvironment = highTrajectory[rlInfoTrialNb];
  
      console.log("========================")
      console.log("CONDITION: ", condition)
      console.log("TRAJECTORY ENVIRONMENT: ", trajectoryEnvironment)
      console.log("TRIAL NUMBER: ", rlInfoTrialNb)
      console.log("TRIAL INDEX: ", trialIndex)
      console.log("BLOCK NUMBER: ", rlBlockNb)
      console.log("SESSION NUMBER: ", session)
      // console.log("COLOR TRAJECTORY: ", squareColor)
      // console.log("COLOR TRAJECTORY (name): ", squareName)
      // console.log("FEEDBACK TRIAL RESPONSE (actual trajectory): ", probabilityTmpWinInc[rlInfoTrialNb])
  
      data.test_part = 'rlInfo';
      data.TrialNb = rlInfoTrialNb;
      data.trialIndex = trialIndex;
      data.BlockNb = rlBlockNb;
      data.condition = condition;
      data.session = session;
      data.trajectoryEnvironment = trajectoryEnvironment;
      data.squareName = squareName;
      data.squareColor = squareColor
      data.choiceOrder = JSON.stringify(data.option_order);
      // console.log("Grid order: ", JSON.stringify(data.option_order))
      data.rlRT = data.rt;
      // console.log("RT", jsPsych.data.get().filter({test_part:'rlInfo'}).select('rlRT').values[0])
      var rlTrialRT = jsPsych.data.get().filter({test_part:'rlInfo'}).select('rlRT').values[0];
      var rlTrialTimeTmp = jsPsych.data.get().filter({test_part:'rlInfo'}).select('time_elapsed').values[0];
      data.gettimeRlTrial = rlTrialTimeTmp[0] - rlTrialRT[0];
  
      // ppt answer
      pptPosition = data.responses["position"]
      pptLabel = data.responses["choice"];
      data.choicePosition = pptPosition;
      data.choiceLabel = pptLabel;
      console.log("PPT POsition: ", pptPosition)
      console.log("PPT Label: ", pptLabel)
      // track choices
      // pptPositionList.push(pptPosition);
      // pptLabelList.push(pptLabel);
  
      response = data.responses["choice"];
      response += ".png";
      console.log("Target: ", target)
      // target_figure = figure_data[target_option];
      console.log("Target Values: ", figData_s[target])
      console.log("Response: ", response)
      console.log("Response Values: ", figData_s[response])
      console.log("Response Points: ", distancePoints[response].points)
  
  
       // Save ppt response for LA
      //  responsePath = "shapes/" + response;
       score = distancePoints[response].points;
       figuresTrajectory.push(response);
       scoreTrajectory.push(score)
   
       console.log("Figures trajectory: ", figuresTrajectory)
       console.log("Score trajectory: ", scoreTrajectory)
  
        data.feedbackTrial = distancePoints[response].points;
        data.feedbackLabel = "NA"; //feedLabel;
  
        if (distancePoints[response].points == 100){
            isCorrect = 1;
        } else {
            isCorrect = 0;
        }
        data.correct = isCorrect;// depends if target option
        data.target = target;
        data.dimensions= trajDimensions;
        data.nameDimensions = formatDimensions(trajDimensions);
        let gameID = trajectoryEnvironment + "-" + rlBlockNb;
        console.log("GameID: ", gameID)
        data.gameID = gameID;
  
        // shuffle grid
        icons = shuffle(icons);
    
        // if end game save parametera for replay
        if (session != 'preference'){
            if (rlInfoTrialNb+1 == nTrajTrials){
              console.log("SAVING GAME")
                game = {
                target: target,
                dimensions: trajDimensions,
                score: scoreTrajectory, 
                figures: figuresTrajectory,
                gameID: gameID
                }
                replay_high.push(game)
        
                // // reset
                figuresTrajectory = [];
                scoreTrajectory= [];
            }
        }

    }
  };

  var block_HA_DEC = {
    type: 'html-button-response-image-8x8',
    prompt: function(){
      return `<p><strong>${rlInfoTrialNb+1}/${nTrajTrials}</strong></p>`
    },
    on_start: function(block_HA_DEC){
      squareColor = decColor
      // set_html_border_preference(squareColor)
  
      if (rlInfoTrialNb == 0){
  
        console.log("============ NEW GAME===========")
        
        //// icons and target of trial
        figData_s = cleanVectorAndFilterJSON(icons, figData)
        // console.log("Fig DATA: ", figData_s)
        
        target = getTargetOption(figData_s);
        targetPath = "shapes/" + target;
        console.log("target", target)
        // console.log("targetPath", targetPath)
  
        //  select trajectory (ie relevant dimensions)
        console.log("Trajectory: HARD")
        trajDimensions = shuffle([1,1,1]); // hard
         
        console.log("Trajectory dimensions :", trajDimensions)
  
        distancePoints = getPointsFromTarget(figData_s, target, trajDimensions)
        // console.log("Distance points: ", distancePoints)
  
      }
  
      // block_HA_DEC.stimulus = "Choisissez une forme en utilisant seulement " + formatDimensions(trajDimensions);
      block_HA_DEC.stimulus = instructionGrid(trajDimensions)
    },
    stimulus: "Choisissez une forme",
    choices:function(){return icons},
    // trial_duration: 20000,
    on_finish: function(data){
      squareColor = decColor
      squareName = colorDict[squareColor][0]
      condition = "High Agency"
      trajectoryEnvironment = decTrajectory[rlInfoTrialNb];
  
      console.log("========================")
      console.log("CONDITION: ", condition)
      console.log("TRAJECTORY ENVIRONMENT: ", trajectoryEnvironment)
      console.log("TRIAL NUMBER: ", rlInfoTrialNb)
      console.log("TRIAL INDEX: ", trialIndex)
      console.log("BLOCK NUMBER: ", rlBlockNb)
      console.log("SESSION NUMBER: ", session)
      // console.log("COLOR TRAJECTORY: ", squareColor)
      // console.log("COLOR TRAJECTORY (name): ", squareName)
      // console.log("FEEDBACK TRIAL RESPONSE (actual trajectory): ", probabilityTmpWinInc[rlInfoTrialNb])
  
      data.test_part = 'rlInfo';
      data.TrialNb = rlInfoTrialNb;
      data.trialIndex = trialIndex;
      data.BlockNb = rlBlockNb;
      data.condition = condition;
      data.session = session;
      data.trajectoryEnvironment = trajectoryEnvironment;
      data.squareName = squareName;
      data.squareColor = squareColor
      data.choiceOrder = JSON.stringify(data.option_order);
      // console.log("Grid order: ", JSON.stringify(data.option_order))
      data.rlRT = data.rt;
      // console.log("RT", jsPsych.data.get().filter({test_part:'rlInfo'}).select('rlRT').values[0])
      var rlTrialRT = jsPsych.data.get().filter({test_part:'rlInfo'}).select('rlRT').values[0];
      var rlTrialTimeTmp = jsPsych.data.get().filter({test_part:'rlInfo'}).select('time_elapsed').values[0];
      data.gettimeRlTrial = rlTrialTimeTmp[0] - rlTrialRT[0];
  
      // ppt answer
      pptPosition = data.responses["position"]
      pptLabel = data.responses["choice"];
      data.choicePosition = pptPosition;
      data.choiceLabel = pptLabel;
      console.log("PPT POsition: ", pptPosition)
      console.log("PPT Label: ", pptLabel)
      // track choices
      // pptPositionList.push(pptPosition);
      // pptLabelList.push(pptLabel);
  
      response = data.responses["choice"];
      response += ".png";
      console.log("Target: ", target)
      // target_figure = figure_data[target_option];
      console.log("Target Values: ", figData_s[target])
      console.log("Response: ", response)
      console.log("Response Values: ", figData_s[response])
      console.log("Response Points: ", distancePoints[response].points)
  
  
       // Save ppt response for LA
      //  responsePath = "shapes/" + response;
       score = distancePoints[response].points;
       figuresTrajectory.push(response);
       scoreTrajectory.push(score)
   
       console.log("Figures trajectory: ", figuresTrajectory)
       console.log("Score trajectory: ", scoreTrajectory)
  
        data.feedbackTrial = distancePoints[response].points;
        data.feedbackLabel = "NA"; //feedLabel;
  
        if (distancePoints[response].points == 100){
            isCorrect = 1;
        } else {
            isCorrect = 0;
        }
        data.correct = isCorrect;// depends if target option
        data.target = target;
        data.dimensions= trajDimensions;
        data.nameDimensions = formatDimensions(trajDimensions);
        let gameID = trajectoryEnvironment + "-" + rlBlockNb;
        console.log("GameID: ", gameID)
        data.gameID = gameID;
  
        // shuffle grid
        icons = shuffle(icons);
    
        // if end game save parametera for replay
        if (session != 'preference'){
            if (rlInfoTrialNb+1 == nTrajTrials){
              console.log("SAVING GAME")
                game = {
                target: target,
                dimensions: trajDimensions,
                score: scoreTrajectory, 
                figures: figuresTrajectory,
                gameID: gameID
                }
                replay_dec.push(game)
                console.log("Vector replay: ", replay_dec)
        
                // // reset
                figuresTrajectory = [];
                scoreTrajectory= [];
            }
        }

    }
  };

/////////////// RL TASK CONTEXTS - HA /////////////////////


var block_LA_INC = {
    type: 'html-button-response-image-forced-8x8',
    prompt: function(){
      return `<p><strong>${rlInfoTrialNb+1}/${nTrajTrials}</strong></p>`
    },
    // type: 'html-button-response-image-forced-4x4-NEW',
    on_start: function(block_LA_INC){
      squareColor = incColor_LA
      // set_html_border_preference(squareColor)
  
      if (rlInfoTrialNb == 0){
  
        console.log("============ NEW GAME (LA – REMAPPED) ===========")
   
        //// icons and target of trial
        figData_s = cleanVectorAndFilterJSON(icons, figData)
        console.log(figData_s)
  
        // get parameters for replay 
        console.log("VECTOR GAMES: ", replay_inc)
        console.log("traj counter: ",trajCounter_inc)
        replay = replay_inc[trajCounter_inc];
        console.log("Replay parameters: ", replay)
        console.log("Previous target HA: ", replay.target)
        console.log("Previous dimensions HA: ", replay.dimensions)

        // Remap dimensions (same difficulty, different dims)
        var remapResult = remapGameSetup(replay, figData_s);
        target = remapResult.newTarget;
        trajDimensions = remapResult.newDims;
        distancePoints = remapResult.distancePoints;

        console.log("LA target (remapped):", target)
        console.log("LA dimensions (remapped):", trajDimensions)
  
      } 
  
      ///// MAP HA FIGURE → LA FIGURE FOR THIS TRIAL
      console.log("Previous figures", replay.figures)
      figure = replay.figures[rlInfoTrialNb]
      console.log("Figure previous traj (HA):", figure)
  
      // Remap the HA figure to the LA grid
      var matchingKey = remapTrialFigure(figure, figData_s, trajDimensions);
      console.log("Replay figure (LA remapped):", matchingKey);
      forcedChoice = "shapes/" + matchingKey;
  
      block_LA_INC.forced_choice = forcedChoice;
      block_LA_INC.stimulus = instructionGrid(trajDimensions)
    },
    stimulus: "Choisissez une forme",
    choices:function(){return icons},
    // forced_choice: function(){return icons[item]},
    forced_choice: function(){return forcedChoice},
    on_finish: function(data){
      squareColor = incColor_LA
      squareName = colorDict_LA[squareColor][0]
      condition = "Low Agency"
      trajectoryEnvironment = incTrajectory[rlInfoTrialNb];
  
      console.log("========================")
      console.log("CONDITION: ", condition)
      console.log("TRAJECTORY ENVIRONMENT: ", trajectoryEnvironment)
      console.log("TRIAL NUMBER: ", rlInfoTrialNb)
      console.log("TRIAL INDEX: ", trialIndex)
      console.log("BLOCK NUMBER: ", rlBlockNb)
      console.log("SESSION NUMBER: ", session)
      // console.log("COLOR TRAJECTORY: ", squareColor)
      // console.log("COLOR TRAJECTORY (name): ", squareName)
      // console.log("FEEDBACK TRIAL RESPONSE (actual trajectory): ", probabilityTmpWinInc[rlInfoTrialNb])
  
      data.test_part = 'rlInfo';
      data.TrialNb = rlInfoTrialNb;
      data.trialIndex = trialIndex;
      data.BlockNb = rlBlockNb;
      data.condition = condition;
      data.session = session;
      data.trajectoryEnvironment = trajectoryEnvironment;
      data.squareName = squareName;
      data.squareColor = squareColor
      data.choiceOrder = JSON.stringify(data.option_order);
      data.rlRT = data.rt;
      // console.log("RT", jsPsych.data.get().filter({test_part:'rlInfo'}).select('rlRT').values[0])
      var rlTrialRT = jsPsych.data.get().filter({test_part:'rlInfo'}).select('rlRT').values[0];
      var rlTrialTimeTmp = jsPsych.data.get().filter({test_part:'rlInfo'}).select('time_elapsed').values[0];
      data.gettimeRlTrial = rlTrialTimeTmp[0] - rlTrialRT[0];
  
      // ppt answer
      pptPosition = data.responses["position"]
      pptLabel = data.responses["choice"];
      data.choicePosition = pptPosition;
      data.choiceLabel = pptLabel;
      // console.log("PPT POsition: ", pptPosition)
      // console.log("PPT Label: ", pptLabel)
      // track choices
      // pptPositionList.push(pptPosition);
      // pptLabelList.push(pptLabel);
  
      response = data.responses["choice"];
      response += ".png";
      console.log(response)
      data.feedbackTrial = distancePoints[response].points;
      data.feedbackLabel = "NA"; //feedLabel;
  
      if (distancePoints[response].points == 100){
        isCorrect = 1;
      } else {
        isCorrect = 0;
      }
      data.correct = isCorrect;// depends if target option
      data.target = target;
      data.dimensions= trajDimensions;
      data.nameDimensions = formatDimensions(trajDimensions);
      console.log("GameID: ", replay.gameID)
      data.gameID = replay.gameID;
  
      // item = icons[Math.floor(Math.random()*icons.length)]; for the option, not the index
      // item = Math.floor(Math.random() * icons.length);
  
      // Save ppt response
      // responsePath = "shapes/" + response;
      score = distancePoints[response].points;
      figuresTrajectory_LA.push(response);
      scoreTrajectory_LA.push(score)
  
      console.log("Previous Figures trajectory: ", figuresTrajectory)
      console.log("Figures trajectory: ", figuresTrajectory_LA)
      console.log("Previous Score trajectory: ", scoreTrajectory)
      console.log("Score trajectory: ", scoreTrajectory_LA)
  
      // shuffle grid
      icons = shuffle(icons);
  
      // if end game.. LA
      if (rlInfoTrialNb+1 == nTrajTrials){
        // update counter
        trajCounter_inc++
        // // reset
        figuresTrajectory_LA = [];
        scoreTrajectory_LA= [];
      }  
  
  
    }
  };

  var block_LA_HIGH = {
    type: 'html-button-response-image-forced-8x8',
    prompt: function(){
      return `<p><strong>${rlInfoTrialNb+1}/${nTrajTrials}</strong></p>`
    },
    // type: 'html-button-response-image-forced-4x4-NEW',
    on_start: function(block_LA_HIGH){
      squareColor = highColor_LA
      // set_html_border_preference(squareColor)
  
      if (rlInfoTrialNb == 0){
  
        console.log("============ NEW GAME (LA – REMAPPED) ===========")
   
        //// icons and target of trial
        figData_s = cleanVectorAndFilterJSON(icons, figData)
        console.log(figData_s)
  
        // get parameters for replay 
        console.log("VECTOR GAMES: ", replay_high)
        console.log("traj counter: ",trajCounter_high)
        replay = replay_high[trajCounter_high];
        console.log("Replay parameters: ", replay)
        console.log("Previous target HA: ", replay.target)
        console.log("Previous dimensions HA: ", replay.dimensions)

        // Remap dimensions (same difficulty, different dims)
        var remapResult = remapGameSetup(replay, figData_s);
        target = remapResult.newTarget;
        trajDimensions = remapResult.newDims;
        distancePoints = remapResult.distancePoints;

        console.log("LA target (remapped):", target)
        console.log("LA dimensions (remapped):", trajDimensions)
  
      } 
  
      ///// MAP HA FIGURE → LA FIGURE FOR THIS TRIAL
      console.log("Previous figures", replay.figures)
      figure = replay.figures[rlInfoTrialNb]
      console.log("Figure previous traj (HA):", figure)
  
      // Remap the HA figure to the LA grid
      var matchingKey = remapTrialFigure(figure, figData_s, trajDimensions);
      console.log("Replay figure (LA remapped):", matchingKey);
      forcedChoice = "shapes/" + matchingKey;
  
      block_LA_HIGH.forced_choice = forcedChoice;
      block_LA_HIGH.stimulus = instructionGrid(trajDimensions)
    },
    stimulus: "Choisissez une forme",
    choices:function(){return icons},
    // forced_choice: function(){return icons[item]},
    forced_choice: function(){return forcedChoice},
    on_finish: function(data){
      squareColor = highColor_LA
      squareName = colorDict_LA[squareColor][0]
      condition = "Low Agency"
      trajectoryEnvironment = highTrajectory[rlInfoTrialNb];
  
      console.log("========================")
      console.log("CONDITION: ", condition)
      console.log("TRAJECTORY ENVIRONMENT: ", trajectoryEnvironment)
      console.log("TRIAL NUMBER: ", rlInfoTrialNb)
      console.log("TRIAL INDEX: ", trialIndex)
      console.log("BLOCK NUMBER: ", rlBlockNb)
      console.log("SESSION NUMBER: ", session)
      // console.log("COLOR TRAJECTORY: ", squareColor)
      // console.log("COLOR TRAJECTORY (name): ", squareName)
      // console.log("FEEDBACK TRIAL RESPONSE (actual trajectory): ", probabilityTmpWinInc[rlInfoTrialNb])
  
      data.test_part = 'rlInfo';
      data.TrialNb = rlInfoTrialNb;
      data.trialIndex = trialIndex;
      data.BlockNb = rlBlockNb;
      data.condition = condition;
      data.session = session;
      data.trajectoryEnvironment = trajectoryEnvironment;
      data.squareName = squareName;
      data.squareColor = squareColor
      data.choiceOrder = JSON.stringify(data.option_order);
      data.rlRT = data.rt;
      // console.log("RT", jsPsych.data.get().filter({test_part:'rlInfo'}).select('rlRT').values[0])
      var rlTrialRT = jsPsych.data.get().filter({test_part:'rlInfo'}).select('rlRT').values[0];
      var rlTrialTimeTmp = jsPsych.data.get().filter({test_part:'rlInfo'}).select('time_elapsed').values[0];
      data.gettimeRlTrial = rlTrialTimeTmp[0] - rlTrialRT[0];
  
      // ppt answer
      pptPosition = data.responses["position"]
      pptLabel = data.responses["choice"];
      data.choicePosition = pptPosition;
      data.choiceLabel = pptLabel;
      // console.log("PPT POsition: ", pptPosition)
      // console.log("PPT Label: ", pptLabel)
      // track choices
      // pptPositionList.push(pptPosition);
      // pptLabelList.push(pptLabel);
  
      response = data.responses["choice"];
      response += ".png";
      console.log(response)
      data.feedbackTrial = distancePoints[response].points;
      data.feedbackLabel = "NA"; //feedLabel;
  
      if (distancePoints[response].points == 100){
        isCorrect = 1;
      } else {
        isCorrect = 0;
      }
      data.correct = isCorrect;// depends if target option
      data.target = target;
      data.dimensions= trajDimensions;
      data.nameDimensions = formatDimensions(trajDimensions);
      console.log("GameID: ", replay.gameID)
      data.gameID = replay.gameID;
  
      // Save ppt response
      // responsePath = "shapes/" + response;
      score = distancePoints[response].points;
      figuresTrajectory_LA.push(response);
      scoreTrajectory_LA.push(score)
  
      console.log("Previous Figures trajectory: ", figuresTrajectory)
      console.log("Figures trajectory: ", figuresTrajectory_LA)
      console.log("Previous Score trajectory: ", scoreTrajectory)
      console.log("Score trajectory: ", scoreTrajectory_LA)
  
      // shuffle grid
      icons = shuffle(icons);

      // if end game..
      if (rlInfoTrialNb+1 == nTrajTrials){
        // update counter
        trajCounter_high++
        // // reset
        figuresTrajectory_LA = [];
        scoreTrajectory_LA= [];
      }     
  
    }
  };

  var block_LA_DEC = {
    type: 'html-button-response-image-forced-8x8',
    prompt: function(){
      return `<p><strong>${rlInfoTrialNb+1}/${nTrajTrials}</strong></p>`
    },
    // type: 'html-button-response-image-forced-4x4-NEW',
    on_start: function(block_LA_DEC){
      squareColor = decColor_LA
      // set_html_border_preference(squareColor)
  
      if (rlInfoTrialNb == 0){
  
        console.log("============ NEW GAME (LA – REMAPPED) ===========")
   
        //// icons and target of trial
        figData_s = cleanVectorAndFilterJSON(icons, figData)
        console.log(figData_s)
  
        // get parameters for replay 
        console.log("VECTOR GAMES: ", replay_dec)
        console.log("traj counter: ",trajCounter_dec)
        replay = replay_dec[trajCounter_dec];
        console.log("Replay parameters: ", replay)
        console.log("Previous target HA: ", replay.target)
        console.log("Previous dimensions HA: ", replay.dimensions)

        // Remap dimensions (same difficulty, different dims)
        var remapResult = remapGameSetup(replay, figData_s);
        target = remapResult.newTarget;
        trajDimensions = remapResult.newDims;
        distancePoints = remapResult.distancePoints;

        console.log("LA target (remapped):", target)
        console.log("LA dimensions (remapped):", trajDimensions)
  
      } 
  
      ///// MAP HA FIGURE → LA FIGURE FOR THIS TRIAL
      console.log("Previous figures", replay.figures)
      figure = replay.figures[rlInfoTrialNb]
      console.log("Figure previous traj (HA):", figure)
  
      // Remap the HA figure to the LA grid
      var matchingKey = remapTrialFigure(figure, figData_s, trajDimensions);
      console.log("Replay figure (LA remapped):", matchingKey);
      forcedChoice = "shapes/" + matchingKey;
  
      block_LA_DEC.forced_choice = forcedChoice;
      block_LA_DEC.stimulus = instructionGrid(trajDimensions)
    },
    stimulus: "Choisissez une forme",
    choices:function(){return icons},
    // forced_choice: function(){return icons[item]},
    forced_choice: function(){return forcedChoice},
    on_finish: function(data){
      squareColor = decColor_LA
      squareName = colorDict_LA[squareColor][0]
      condition = "Low Agency"
      trajectoryEnvironment = decTrajectory[rlInfoTrialNb];
  
      console.log("========================")
      console.log("CONDITION: ", condition)
      console.log("TRAJECTORY ENVIRONMENT: ", trajectoryEnvironment)
      console.log("TRIAL NUMBER: ", rlInfoTrialNb)
      console.log("TRIAL INDEX: ", trialIndex)
      console.log("BLOCK NUMBER: ", rlBlockNb)
      console.log("SESSION NUMBER: ", session)
      // console.log("COLOR TRAJECTORY: ", squareColor)
      // console.log("COLOR TRAJECTORY (name): ", squareName)
      // console.log("FEEDBACK TRIAL RESPONSE (actual trajectory): ", probabilityTmpWinInc[rlInfoTrialNb])
  
      data.test_part = 'rlInfo';
      data.TrialNb = rlInfoTrialNb;
      data.trialIndex = trialIndex;
      data.BlockNb = rlBlockNb;
      data.condition = condition;
      data.session = session;
      data.trajectoryEnvironment = trajectoryEnvironment;
      data.squareName = squareName;
      data.squareColor = squareColor
      data.choiceOrder = JSON.stringify(data.option_order);
      data.rlRT = data.rt;
      // console.log("RT", jsPsych.data.get().filter({test_part:'rlInfo'}).select('rlRT').values[0])
      var rlTrialRT = jsPsych.data.get().filter({test_part:'rlInfo'}).select('rlRT').values[0];
      var rlTrialTimeTmp = jsPsych.data.get().filter({test_part:'rlInfo'}).select('time_elapsed').values[0];
      data.gettimeRlTrial = rlTrialTimeTmp[0] - rlTrialRT[0];
  
      // ppt answer
      pptPosition = data.responses["position"]
      pptLabel = data.responses["choice"];
      data.choicePosition = pptPosition;
      data.choiceLabel = pptLabel;
      // console.log("PPT POsition: ", pptPosition)
      // console.log("PPT Label: ", pptLabel)
      // track choices
      // pptPositionList.push(pptPosition);
      // pptLabelList.push(pptLabel);
  
      response = data.responses["choice"];
      response += ".png";
      console.log(response)
      data.feedbackTrial = distancePoints[response].points;
      data.feedbackLabel = "NA"; //feedLabel;
  
      if (distancePoints[response].points == 100){
        isCorrect = 1;
      } else {
        isCorrect = 0;
      }
      data.correct = isCorrect;// depends if target option
      data.target = target;
      data.dimensions= trajDimensions;
      data.nameDimensions = formatDimensions(trajDimensions);
      console.log("GameID: ", replay.gameID)
      data.gameID = replay.gameID;
  
      // Save ppt response
      // responsePath = "shapes/" + response;
      score = distancePoints[response].points;
      figuresTrajectory_LA.push(response);
      scoreTrajectory_LA.push(score)
  
      console.log("Previous Figures trajectory: ", figuresTrajectory)
      console.log("Figures trajectory: ", figuresTrajectory_LA)
      console.log("Previous Score trajectory: ", scoreTrajectory)
      console.log("Score trajectory: ", scoreTrajectory_LA)
  
      // shuffle grid
      icons = shuffle(icons);

      // if end game..
      if (rlInfoTrialNb+1 == nTrajTrials){
        // update counter
        trajCounter_dec++
        // // reset
        figuresTrajectory_LA = [];
        scoreTrajectory_LA= [];
      }  
      
  
    }
  };

// //////////////////////////////////
//////////////////////////////////////
var feedbackTraining = {
  data: {screen_id: 'feedbackTraining'},
  type: 'html-keyboard-response',
  choices: jsPsych.NO_KEYS,
  trial_duration: 500,
  on_start: function(){
    if (trainSquare == "inc"){
      set_html_border_freeTrial()
    } if (trainSquare == "1D"){
      set_html_border_forcedTrial()
    } else {
    set_html_border_freeTrial()
    }
  },
  stimulus: function() {
      var trialFeedback = 1//(Math.random()>0.5)+1;
      // console.log("Trial Feedback Training: ", trialFeedback)
      if (trialFeedback == 1){
          return "<p style=color:green;font-size:30px;font-weight:bold>You get 1 point!</p>"
          // "<p style=color:green;font-size:30px;font-weight:bold>Your selection was correct!</p>"
      } else {
          return "<p style=color:red;font-size:30px;font-weight:bold>You get not points!</p>"
      }
  },
  choices: jsPsych.NO_KEYS,
  trial_duration:timeRlOutcome,
  post_trial_gap: 500
};

// 

var feedback = {
  data: {screen_id: 'feedback'},
  type: 'html-keyboard-response',
  choices: jsPsych.NO_KEYS,
  trial_duration: 500,
  on_start: function(){
    // squareColor = colorTrajectory[trialIndex]
    // squareColor = jsPsych.data.get().filter({test_part:'rlInfo'}).last(1).select('squareColor').values[0];
    // set_html_border_preference(squareColor)
  },
  stimulus: function() {
      // var trialFeedback = feedbackTrajectory[rlInfoTrialNb]
      var trialFeedback = jsPsych.data.get().filter({test_part:'rlInfo'}).last(1).select('feedbackTrial').values[0];
      // jsPsych.data.get().last(1).values()[0].feedbackTrial;
      // console.log("Trial Feedback: ", trialFeedback)
      return `<p style=color:black;font-size:60px;font-weight:bold>${trialFeedback}</p>`

  },
  choices: jsPsych.NO_KEYS,
  on_finish:function(data){
    // data.test_part = 'rlInfo';
    var session = jsPsych.data.get().filter({test_part:'rlInfo'}).last(1).select('session').values[0];
    // console.log("Session feedback: ", session)
    if (session == "preference"){
      rlInfoTrialNb +=1;
      trialIndex +=1;
    } else {
      rlInfoTrialNb +=1;
      trialIndex +=1;
    }

  },
  trial_duration:timeRlOutcome,
};

var ifFeedback = { // ORIGINAL WITH INC/DEC without 0/1 in traj 3/11
  timeline: [feedback],
  conditional_function: function(){
    var feedbackLabel = jsPsych.data.get().filter({test_part:'rlInfo'}).last(1).values()[0].feedbackLabel;
    // console.log("Feedback Label: ", feedbackLabel)

    if (feedbackLabel == "incorrect" || feedbackLabel == "correct" || feedbackLabel == "no feedback"){
      return true;
    }

  }
}


// ENJOYMENT (AT END OF BLOCK, BEFORE BLOCK SCORE)
var enjoyTrial = {
  type: 'html-slider-response',
  stimulus: function(data){
    squareColor = jsPsych.data.get().filter({test_part:'rlInfo'}).last(1).select('squareColor').values[0];
    condition = jsPsych.data.get().filter({test_part:'rlInfo'}).last(1).select('condition').values[0];

    // console.log("Square color enjoy: ", squareColor)
    // console.log("square condition: ", condition)

    if (condition == "High Agency"){
      squareName = colorDict[squareColor][0]
    } else {
      squareName = colorDict_LA[squareColor][0]
    }
    squareColor = "black";

    html = `À quel point avez-vous aimé le <span style='color: ${squareColor}'><strong>jeu</strong></span> précédent ?<br><br>`
    
    return html
  },
  labels: ['0 (pas du tout apprécié)', '10 (beaucoup apprécié)'],
  min: 0,
  max: 100,
  start:50,
  require_movement: true,
  response_ends_trial:true,
  slider_width:800, // => check visual appearence of slider (show ticks)
  post_trial_gap: 1200, //
  on_finish:function(data){
    data.test_part = 'enjoy';
    data.enjoySession = session;
    data.enjoyCondition = condition;

    var dict = 0;
    if (condition == "High Agency"){
      dict =  trajDict;
    } else {
      dict =  trajDict_LA;
    }


    data.enjoyEnvironment = jsPsych.data.get().filter({test_part:'rlInfo'}).last(1).select('trajectoryEnvironment').values[0];
    data.squareColor = jsPsych.data.get().filter({test_part:'rlInfo'}).last(1).select('squareColor').values[0];
    data.squareName = jsPsych.data.get().filter({test_part:'rlInfo'}).last(1).select('squareName').values[0];
    data.enjoyTrial =  jsPsych.data.get().filter({test_part:'rlInfo'}).last(1).select('TrialNb').values[0];
    data.enjoyTrialIndex = jsPsych.data.get().filter({test_part:'rlInfo'}).last(1).select('trialIndex').values[0];
    data.enjoyBlock = jsPsych.data.get().filter({test_part:'rlInfo'}).last(1).select('BlockNb').values[0];
    data.enjoy   = data.response;
    data.enjoyRT = data.rt;
    var enjoyTrialRT = jsPsych.data.get().filter({test_part:'enjoy'}).select('enjoyRT').values[0];
    var enjoyTrialTimeTmp = jsPsych.data.get().filter({test_part:'enjoy'}).select('time_elapsed').values[0];
    data.gettimeEnjoyTrial = enjoyTrialTimeTmp[0] - enjoyTrialRT[0];

    // update block
    rlBlockNb +=1;
    rlInfoTrialNb = 0;
  }
};


//%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%
/********************************************************************************/
/***********%%%%%%%%%%%%%%%%% // PREFERENCE BLOCKS (PPT CHOICE) %%%%%%%%%%%%%%%%%%%%%%%%%%***************/
/*******************************************************************************/


var taskBlock_HA_INC = {
  timeline:[
    fixation_cross,
    block_HA_INC,
    // ifFeedback,
    feedback
  ],
  repetitions:nrlTrial
};

var taskBlock_HA_HIGH = {
  timeline:[
    fixation_cross,
    block_HA_HIGH,
    // ifFeedback,
    feedback
  ],
  repetitions:nrlTrial
};

var taskBlock_HA_DEC = {
  timeline:[
    fixation_cross,
    block_HA_DEC,
    // ifFeedback,
    feedback
  ],
  repetitions:nrlTrial
};

var taskBlock_LA_INC = {
  timeline:[
    fixation_cross,
    block_LA_INC,
    // ifFeedback,
    feedback
  ],
  repetitions:nrlTrial
};

var taskBlock_LA_HIGH = {
  timeline:[
    fixation_cross,
    block_LA_HIGH,
    // ifFeedback,
    feedback
  ],
  repetitions:nrlTrial
};

var taskBlock_LA_DEC = {
  timeline:[
    fixation_cross,
    block_LA_DEC,
    // ifFeedback,
    feedback
  ],
  repetitions:nrlTrial
};



var ifHA_INC = {
  timeline: [taskBlock_HA_INC],
  conditional_function: function(){
    if (prefConfChoice == "2D" && condition == "High Agency"){
      return true;
    } else {
      return false
    }
  }
}


var ifHA_HIGH = {
  timeline: [taskBlock_HA_HIGH],
  conditional_function: function(){
    if (prefConfChoice == "1D" && condition == "High Agency"){
      return true;
    } else {
      return false
    }
  }
}

var ifHA_DEC = {
  timeline: [taskBlock_HA_DEC],
  conditional_function: function(){
    if (prefConfChoice == "3D" && condition == "High Agency"){
      return true;
    } else {
      return false
    }
  }
}

var ifLA_INC = {
  timeline: [taskBlock_LA_INC],
  conditional_function: function(){
    if (prefConfChoice == "2D" && condition == "Low Agency"){
      return true;
    } else {
      return false
    }
  }
}


var ifLA_HIGH = {
  timeline: [taskBlock_LA_HIGH],
  conditional_function: function(){
    if (prefConfChoice == "1D" && condition == "Low Agency"){
      return true;
    } else {
      return false
    }
  }
}

var ifLA_DEC = {
  timeline: [taskBlock_LA_DEC],
  conditional_function: function(){
    if (prefConfChoice == "3D" && condition == "High Agency"){
      return true;
    } else {
      return false
    }
  }
}


var ifPrefBlock_HA = {
  timeline: [
    ifHA_INC,
    ifHA_DEC,
    ifHA_HIGH
  ],
  conditional_function: function(){
    if (condition == "High Agency"){
      return true;
    } else {
      return false
    }
  }
}

var ifPrefBlock_LA = {
  timeline: [
    ifLA_INC,
    ifLA_DEC,
    ifLA_HIGH
  ],
  conditional_function: function(){
    if (condition == "Low Agency"){
      return true;
    } else {
      return false
    }
  }
}


//%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%
/********************************************************************************/
/***********%%%%%%%%%%%%%%%%% // PREFERENCE RATINGS %%%%%%%%%%%%%%%%%%%%%%%%%%***************/
/*******************************************************************************/


// approch choice trial
var getPrefConf = {
  type:'html-button-response',
  // post_trial_gap: prefITI,
  on_start: function(){
    set_html_NoBorder()
    session = "preference";
    
  },
  stimulus: function(data){

    iPrefOptionOrder = (Math.random()>0.5)+1; 
    console.log("iPref: ",iPrefOptionOrder)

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


      html= "<div id='instSentence' style='font-size:30px;'>Quel jeu avez-vous préféré ?<br><br></div>" +

    "<svg width=450 height=150>"+

    `<rect x=5 y=5 rx=20 ry=20 width=135 height=135 style='fill:${highHexColor};stroke:${highHexColor};stroke-width=5;opacity:1'/>` +
    `<text x="72.5" y="77.5" text-anchor="middle" alignment-baseline="middle" fill="black" style="font-size: 16px;font-weight:bold;">1D</text>` +
    
    `<rect x=155 y=5 rx=20 ry=20 width=135 height=135 style='fill:${incHexColor};stroke:${incHexColor};stroke-width:5;opacity:1'/>`+
    `<text x="222.5" y="77.5" text-anchor="middle" alignment-baseline="middle" fill="black" style="font-size: 16px;font-weight:bold;">2D</text>` +
    
    `<rect x=305 y=5 rx=20 ry=20 width=135 height=135 style='fill:${decHexColor};stroke:${decHexColor};stroke-width=5;opacity:1'/>` +
    `<text x="372.5" y="77.5" text-anchor="middle" alignment-baseline="middle" fill="black" style="font-size: 16px;font-weight:bold;">3D</text>` +

    "</svg>";

    return html
    
    
  },
  choices: ["<", "^", ">"],
  on_finish:function(data){
    data.test_part = 'prefConf';
    condition = jsPsych.data.get().filter({test_part:'rlInfo'}).last(1).select('condition').values[0];
    // condition = agency[trialIndex-1]
    data.prefCondition = condition;
    response = jsPsych.data.get().last(1).values()[0].response;

    optionLeft = "1D"
    optionRight = "INC"

    if (response == 0){
        prefConfChoice = "1D"
        prefName = highHexName
      } else if (response == 1){
        prefConfChoice = "2D"
        prefName = incHexName
      } else {
        prefConfChoice = "3D"
        prefName = decHexName
      }


    data.optionLeft = optionLeft;
    data.optionRight = optionRight;
    console.log("iPref: ",iPrefOptionOrder)
    console.log("Condition choice: ", condition)
    console.log("Response choice: ", response)
    console.log("Preference: " + prefConfChoice)
    data.prefResponse= response;
    data.prefConfName   = prefName;
    data.prefConfChoice =   prefConfChoice;
    data.prefConfChoiceRT = jsPsych.data.get().last(1).values()[0].rt;
    var prefConfTimeTmp = jsPsych.data.get().filter({test_part:'prefConf'}).select('time_elapsed').values[0];
    var prefConfRT = jsPsych.data.get().filter({test_part:'prefConf'}).select('prefConfChoiceRT').values[0];
    data.getimeHappy = prefConfTimeTmp[0] - prefConfRT[0];

    // get random stimuli for preference task
    icons = getRandomTrainStimuli(newStimuli)
    // if (prefConfChoice == "3D"){
    //   icons = getRandomTrainStimuli(newStimuli_hard) 
    // } else {
    //   
    icons = getRandomTrainStimuli(newStimuli)
    // }
    // session = 'rlInfo';
  },
};


// approch choice trial - BETWEEN SESSIONS
var getPrefConf_sess = {
  type:'html-button-response',
  button_html: `<button class="jspsych-btn" style="width: 150px; height: 150px;white-space: normal;">%choice%</button>`
  // `<button class="jspsych-btn" style="width: 150px; height: 50px; font-size: 16px; background-color: #4CAF50; color: white; border: none; border-radius: 5px; cursor: pointer;">%choice%</button>`
  ,
  // post_trial_gap: prefITI,
  on_start: function(getPrefConf_sess){
    set_html_NoBorder()
    session = "preference";

    nValues = 3 * nTrajTrials; // Alert: modify if preference game is done (as 'rlInfo' is used)

    gameNum =Array.from(new Set(jsPsych.data.get().filter({test_part: 'rlInfo'}).last(nValues).select('BlockNb').values));
    console.log("Game/Block #: ",gameNum)
    
    gameDim =Array.from(new Set(jsPsych.data.get().filter({test_part: 'rlInfo'}).last(nValues).select('nameDimensions').values));
    console.log("Block Dim: ", gameDim)

    // gameNum =[0, 1, 2]
    // gameDim = ['couleur', 'orientation + texture', 'couleur + orientation + texture']
    prefChoices = generateChoices(gameNum, gameDim);
    console.log(prefChoices)
    prefChoices.push("Indifférent(e)")

    getPrefConf_sess.choices = prefChoices;
    
  },
  stimulus: function(getPrefConf_sess){

    html= "<div id='instSentence' style='font-size:30px;'>Quel jeu avez-vous préféré ?<br><br></div>" 

    return html

  },
  choices: prefChoices, // ["<", "^", ">"],
  post_trial_gap: 1200,
  on_finish:function(data){
    data.test_part = 'prefConf';
    condition = jsPsych.data.get().filter({test_part:'rlInfo'}).last(1).select('condition').values[0];
    data.prefCondition = condition;

    data.prefTrial =  jsPsych.data.get().filter({test_part: "rlInfo"}).last(1).values()[0].TrialNb;
    data.prefTrialIndex =  jsPsych.data.get().filter({test_part: "rlInfo"}).last(1).values()[0].trialIndex;
    data.prefBlock =  jsPsych.data.get().filter({test_part: "rlInfo"}).last(1).values()[0].BlockNb;

    data.prefOrderName = prefChoices;
    data.prefBlockNumber = gameNum;
    data.prefBlockDim = gameDim;
    response = jsPsych.data.get().last(1).values()[0].response;
    data.prefResponse= response;
    
    if (response == 3){
      prefConfChoice = 'indifferent';
      prefConfNumber = -1;
    } else {
      prefConfChoice = gameDim[response];
      prefConfNumber = gameNum[response];
    }
    
    console.log("Condition choice: ", condition)
    console.log("Response choice: ", response)
    console.log("Preference: " + prefConfChoice)
    
    data.prefConfName   = prefConfNumber; // colour
    data.prefConfChoice =   prefConfChoice;

    data.prefConfChoiceRT = jsPsych.data.get().last(1).values()[0].rt;
    var prefConfTimeTmp = jsPsych.data.get().filter({test_part:'prefConf'}).select('time_elapsed').values[0];
    var prefConfRT = jsPsych.data.get().filter({test_part:'prefConf'}).select('prefConfChoiceRT').values[0];
    data.getimeHappy = prefConfTimeTmp - prefConfRT;

    session = 'rlInfo';
  },
};

// PERFORMANCE (AFTER EACH BLOCK)

// PERFORMANCE RATINGS (for 3 consecutive asks)
var performanceRating2 = {
    type: 'img-multi-choice-4', //
    questions: [
        {
          prompt: function(){

            condition = jsPsych.data.get().filter({test_part:'rlInfo'}).last(1).select('condition').values[0];
            squareColor = jsPsych.data.get().filter({test_part:'rlInfo'}).last(1).select('squareColor').values[0];

            // condition = "High Agency"
            // squareColor = "#D62828"

            if (condition == "High Agency"){
              word = "your"
              trajSquare = getKeyByValue(trajDict,squareColor);
              // squareColor = trajDict[trajSquare]
              squareName = colorDict[squareColor][0]
            } else {
              word = "the"
              trajSquare = getKeyByValue(trajDict_LA,squareColor);
              // squareColor = trajDict_LA[trajSquare]
              squareName = colorDict_LA[squareColor][0]
            }

            // console.log("Performance rating CONDITION: " +  condition);
            // console.log("Performance rating TRAJECTORY: " + trajSquare);
            // console.log("Performance rating COLOR: " + squareName);

            html =
            // `What was your performance in the this square?`+
            // `What was ${word} performance in this <span style='color: ${squareColor}'><strong>game</strong></span> ?<br><br>`
            "Quelle a été votre performance dans ce <span style='color: ${squareColor}'><strong>jeu</strong></span> ?<br><br>"
            // add square
            // +`<svg width="150" height="150" style="position:relative;">`
            // +`<rect x="5" y="5" rx="20" ry="20" width="140" height="140" style="fill:${squareColor};stroke:${squareColor};stroke-width:5;opacity:1"/>`
            // +`</svg>`
            return html

          },
          options: imgTrajectories,
          required: true,
          horizontal: true
        },
    ],
    button_label: "Confirmer",
    // css_classes: [],
    on_finish:function(data){
      condition = jsPsych.data.get().filter({test_part:'rlInfo'}).last(1).select('condition').values[0];
      squareColor = jsPsych.data.get().filter({test_part:'rlInfo'}).last(1).select('squareColor').values[0];
      // condition = "Low Agency"

      if (condition == "High Agency"){
        trajSquare = getKeyByValue(trajDict,squareColor);
        // squareColor = trajDict[trajSquare]
        squareName = colorDict[squareColor][0]
      } else {
        trajSquare = getKeyByValue(trajDict_LA,squareColor);
        // squareColor = trajDict_LA[trajSquare]
        squareName = colorDict_LA[squareColor][0]
      }

      // console.log("Performance rating CONDITION: " +  condition);
      // console.log("Performance rating TRAJECTORY: " + trajSquare);

      // console.log("Performance rating COLOR: " + squareColor);
      // // console.log("COLOR TRAJECTORY: ", squareColor)
      // console.log("COLOR TRAJECTORY (name): ", squareName)
      data.test_part = 'perfRating';
      data.perfRatingCondition = condition;
      data.perfEnvironment = trajSquare;
      data.perfSquareName = squareName;
      data.perfSquareColor = squareColor;
      data.perfChoicePosition = data.responses["position"];
      data.perfChoiceLabel = data.responses["choice"];
      data.perfChoiceOrder = JSON.stringify(data.option_order);
      data.perfRatingRT = data.rt;
      data.perfTrial =  jsPsych.data.get().filter({test_part: "rlInfo"}).last(1).values()[0].TrialNb;
      data.perfTrialIndex =  jsPsych.data.get().filter({test_part: "rlInfo"}).last(1).values()[0].trialIndex;
      data.perfBlock =  jsPsych.data.get().filter({test_part: "rlInfo"}).last(1).values()[0].BlockNb;
      var perfRatingTrialRT = jsPsych.data.get().filter({test_part:'perfRating'}).select('perfRatingRT').values[0];
      var perfRatingTrialTimeTmp = jsPsych.data.get().filter({test_part:'perfRating'}).select('time_elapsed').values[0];
      data.gettimeperfRatingTrial = perfRatingTrialTimeTmp[0] - perfRatingTrialRT[0];


    }
};

var labels_reward = ["Certainement élevée", "Probablement élevée", "Probablement basse", "Certainement basse"]
var labels_slope = ["Certainement de mieux en mieux", "Probablement de mieux en mieux", "Probablement de pire en pire", "Certainement de pire en pire"]

var performanceRating = {
  type: 'survey-likert',
  preamble: "Votre performance dans ce jeu était", 
  questions: function(){
    if (iPerfOrder == 1){
      return [{prompt: "En moyenne :", name: 'reward', labels: labels_reward,required: true},{prompt: "Dans l'ensemble :", name: 'slope', labels: labels_slope,required: true}]
    } else {
      return [{prompt: "Dans l'ensemble :", name: 'slope', labels: labels_slope,required: true},{prompt: "En moyenne :", name: 'reward', labels: labels_reward,required: true}]
    }
  },
  randomize_question_order: false,
  button_label: "Confirmer",
  on_finish:function(data){
    condition = jsPsych.data.get().filter({test_part:'rlInfo'}).last(1).select('condition').values[0];
    squareColor = jsPsych.data.get().filter({test_part:'rlInfo'}).last(1).select('squareColor').values[0];
    // condition = "Low Agency"
    // squareColor = "#AB46D2"

    if (condition == "High Agency"){
      trajSquare = getKeyByValue(trajDict,squareColor);
      // squareColor = trajDict[trajSquare]
      squareName = colorDict[squareColor][0]
    } else {
      trajSquare = getKeyByValue(trajDict_LA,squareColor);
      // squareColor = trajDict_LA[trajSquare]
      squareName = colorDict_LA[squareColor][0]
    }

    // console.log("Performance rating CONDITION: " +  condition);
    // console.log("Performance rating TRAJECTORY: " + trajSquare);

    // console.log("Performance rating COLOR: " + squareColor);
    // // console.log("COLOR TRAJECTORY: ", squareColor)
    // console.log("COLOR TRAJECTORY (name): ", squareName)
    data.test_part = 'perfRating';
    data.perfRatingCondition = condition;
    data.perfEnvironment = trajSquare;
    data.perfSquareName = squareName;
    data.perfSquareColor = squareColor;
    if (iPerfOrder == 1){
      choiceLabels = [labels_reward[data.response["reward"]],labels_slope[data.response["slope"]]]
    } else {
      choiceLabels = [labels_slope[data.response["slope"]], labels_reward[data.response["reward"]]]
    }

    data.perfChoicePosition = data.response;   
    data.perfChoiceLabel = JSON.stringify(choiceLabels);
    data.perfChoiceOrder = iPerfOrder;// JSON.stringify(data.question_order);
    data.perfRatingRT = data.rt;
    data.perfTrial =  jsPsych.data.get().filter({test_part: "rlInfo"}).last(1).values()[0].TrialNb;
    data.perfTrialIndex =  jsPsych.data.get().filter({test_part: "rlInfo"}).last(1).values()[0].trialIndex;
    data.perfBlock =  jsPsych.data.get().filter({test_part: "rlInfo"}).last(1).values()[0].BlockNb;
    var perfRatingTrialRT = jsPsych.data.get().filter({test_part:'perfRating'}).select('perfRatingRT').values[0];
    var perfRatingTrialTimeTmp = jsPsych.data.get().filter({test_part:'perfRating'}).select('time_elapsed').values[0];
    data.gettimeperfRatingTrial = perfRatingTrialTimeTmp[0] - perfRatingTrialRT[0];


  }
};



var knowledgeTrial = {
  type: 'html-slider-response',
  stimulus: function(data){
    html = "À quel point êtes-vous sûr d'avoir trouvé la cible ?<br><br>" //response
    return html
  },
  labels: ['0 (pas du tout certain)','10 (très certain)'],
  min: 0,
  max: 100,
  start:50,
  require_movement: true,
  response_ends_trial:true,
  slider_width:800,
  on_finish:function(data){
    data.test_part = 'knowledge';
    data.squareColor = jsPsych.data.get().filter({test_part: "rlInfo"}).last(1).values()[0].squareColor; // new
    data.squareName = jsPsych.data.get().filter({test_part: "rlInfo"}).last(1).values()[0].squareName;
    data.trajectoryEnvironment  =  jsPsych.data.get().filter({test_part: "rlInfo"}).last(1).values()[0].trajectoryEnvironment;
    data.knowledgeTrial =  jsPsych.data.get().filter({test_part: "rlInfo"}).last(1).values()[0].TrialNb;
    data.knowledgeTrialIndex =  jsPsych.data.get().filter({test_part: "rlInfo"}).last(1).values()[0].trialIndex;
    data.knowledgeBlock =  jsPsych.data.get().filter({test_part: "rlInfo"}).last(1).values()[0].BlockNb;
    data.knowledge   = data.response;
    data.knowledgeRT = data.rt;
    data.knowledgeCondition = jsPsych.data.get().filter({test_part: "rlInfo"}).last(1).values()[0].condition;
    // var enjoyTrialRT = jsPsych.data.get().filter({test_part:'knowledge'}).select('knowledgeRT').values[0];
    // var enjoyTrialTimeTmp = jsPsych.data.get().filter({test_part:'knowledge'}).select('time_elapsed').values[0];
    // data.gettimeEnjoyTrial = enjoyTrialTimeTmp[0] - enjoyTrialRT[0];
  }
};


// Environment preference
var controlRating = {
  type: 'html-button-response',
  stimulus: 'What environment did you prefer?<br><br>', // of the previous response
  // choices: ['Environment A (4 options)', 'Environment B (1 option)'],
  choices: [`Environment ${instAgency_HA} (multiple options)`, `Environment ${instAgency_LA} (1 option)`],
  // trial_duration: 1000,
  response_ends_trial:true,
  on_finish:function(data){
    data.test_part = 'controlRating';
    data.controlSession = session;
    data.controlCondition = jsPsych.data.get().filter({test_part:'rlInfo'}).last(1).values()[0].condition;
    data.controlEnvironment = jsPsych.data.get().filter({test_part:'rlInfo'}).last(1).values()[0].trajectoryEnvironment;
    data.controlBlock = jsPsych.data.get().filter({test_part:'rlInfo'}).last(1).values()[0].BlockNb;
    data.controlTrial = jsPsych.data.get().filter({test_part:'rlInfo'}).last(1).values()[0].TrialNb;
    data.controlTrialIndex = jsPsych.data.get().filter({test_part:'rlInfo'}).last(1).values()[0].trialIndex;
    data.control   = data.response;
    // console.log("TYPE: ", data.response)

    if (data.response == null){ // if response not given in time
      env = "None";
    } else {
      if (data.response == 0){
        env = "agency";
      } else {
        env = "no agency";
      }
    }

    data.controlName  = env;

    data.controlRT = data.rt;
    var controlRT = jsPsych.data.get().filter({test_part:'controlRating'}).select('controlRT').values[0];
    var controlTimeTmp = jsPsych.data.get().filter({test_part:'controlRating'}).select('time_elapsed').values[0];
    data.gettimecontrolRating = controlTimeTmp[0] - controlRT[0];
  }
};

// ****************************************
// ****************************************
// ****************************************
// ******** TRIAL BUTTON GRID
// ****************************************
// ****************************************
// ****************************************


  var boredomTrial = {
    type: 'html-slider-response',
    stimulus: function(data){
      html = "Trouvez-vous ce jeu ennuyeux ?<br><br>" //response
      return html
    },
    labels: ['0 (pas du tout ennuyeux)','10 (très ennuyeux)'],
    min: 0,
    max: 100,
    start:50,
    require_movement: true,
    response_ends_trial:true,
    slider_width:800,
    on_finish:function(data){
      data.test_part = 'boredom';
      data.squareColor = jsPsych.data.get().filter({test_part: "rlInfo"}).last(1).values()[0].squareColor; // new
      data.squareName = jsPsych.data.get().filter({test_part: "rlInfo"}).last(1).values()[0].squareName;
      data.trajectoryEnvironment  =  jsPsych.data.get().filter({test_part: "rlInfo"}).last(1).values()[0].trajectoryEnvironment;
      data.boredomTrial =  jsPsych.data.get().filter({test_part: "rlInfo"}).last(1).values()[0].TrialNb;
      data.boredomTrialIndex =  jsPsych.data.get().filter({test_part: "rlInfo"}).last(1).values()[0].trialIndex;
      data.boredomBlock =  jsPsych.data.get().filter({test_part: "rlInfo"}).last(1).values()[0].BlockNb;
      data.boredom   = data.response;
      data.boredomRT = data.rt;
      data.boredomCondition = jsPsych.data.get().filter({test_part: "rlInfo"}).last(1).values()[0].condition;
      // var enjoyTrialRT = jsPsych.data.get().filter({test_part:'boredom'}).select('boredomRT').values[0];
      // var enjoyTrialTimeTmp = jsPsych.data.get().filter({test_part:'boredom'}).select('time_elapsed').values[0];
      // data.gettimeEnjoyTrial = enjoyTrialTimeTmp[0] - enjoyTrialRT[0];

      if ((rlBlockNb % 3  )== 0 && rlBlockNb != 0) {
        nValues = 3 * nTrajTrials; 
        gameNum =Array.from(new Set(jsPsych.data.get().filter({test_part: 'rlInfo'}).last(nValues).select('BlockNb').values));
        console.log("Game/Block #: ",gameNum)
        
        gameDim =Array.from(new Set(jsPsych.data.get().filter({test_part: 'rlInfo'}).last(nValues).select('nameDimensions').values));
        console.log("Block Dim: ", gameDim)
        prefChoices = generateChoices(gameNum, gameDim);
        console.log(prefChoices)
        // Generate pairs of games
        prefPairs = generatePairs(prefChoices);
        console.log("Pair", prefPairs)
      }

    }
  };

  var boredomTrialInst = {
    type: 'html-slider-response',
    stimulus: function(data){
      html = "Trouvez-vous ce jeu ennuyeux ?<br><br>" //response
      return html
    },
    labels: ['0 (pas du tout ennuyeux)','10 (très ennuyeux)'],
    min: 0,
    max: 100,
    start:50,
    // require_movement: true,
    response_ends_trial:true,
    slider_width:800,
    on_finish:function(data){
      data.test_part = 'boredomInst';
    }
  };

  var knowledgeTrialInst = {
    type: 'html-slider-response',
    stimulus: function(data){
      html = "À quel point êtes-vous sûr d'avoir trouvé la cible ?<br><br>" //response
      return html
    },
    labels: ['0 (pas du tout certain)','10 (très certain)'],
    min: 0,
    max: 100,
    start:50,
    // require_movement: true,
    response_ends_trial:true,
    slider_width:800,
    on_finish:function(data){
      data.test_part = 'knowledgeInst';

    }
  };

  var performanceRatingInst2 = {
    type: 'img-multi-choice-4', //
    questions: [
        {
          prompt: function(){

            condition = jsPsych.data.get().filter({test_part:'rlInfo'}).last(1).select('condition').values[0];
            squareColor = jsPsych.data.get().filter({test_part:'rlInfo'}).last(1).select('squareColor').values[0];

            condition = "High Agency"
            squareColor = "#D62828"

            if (condition == "High Agency"){
              word = "your"
              // trajSquare = getKeyByValue(trajDict,squareColor);
              // // squareColor = trajDict[trajSquare]
              // squareName = colorDict[squareColor][0]
            } else {
              word = "the"
              // trajSquare = getKeyByValue(trajDict_LA,squareColor);
              // // squareColor = trajDict_LA[trajSquare]
              // squareName = colorDict_LA[squareColor][0]
            }

            // console.log("Performance rating CONDITION: " +  condition);
            // console.log("Performance rating TRAJECTORY: " + trajSquare);
            // console.log("Performance rating COLOR: " + squareName);

            html =
            // `What was your performance in the this square?`+
            // `What was ${word} performance in this game?<br><br>`
            "Quelle a été votre performance dans ce jeu ?<br><br>"
            // `What was ${word} performance in the <span style='color: ${squareColor}'><strong>${squareName} square</strong></span> game?<br><br>`
            // +`<svg width="150" height="150" style="position:absolute;top:50%;left:50%;margin-top: -50px;margin-left: -50px">`
            // +`<svg width="150" height="150" style="position:relative;">`
            // +`<rect x="5" y="5" rx="20" ry="20" width="140" height="140" style="fill:${squareColor};stroke:${squareColor};stroke-width:5;opacity:1"/>`
            // +`</svg>`
            return html

          },
          options: imgTrajectories,
          required: true,
          horizontal: true
        },
    ],
    button_label: "Confirmer",
    // css_classes: [],
    on_finish:function(data){
      data.test_part = 'perfRatingInst';

    }
};

var performanceRatingInst = {
  type: 'survey-likert',
  preamble: "Votre performance dans ce jeu était", 
  questions: [
    {prompt: "Dans l'ensemble :", name: 'reward', labels: labels_reward, required:false},
    {prompt: "En moyenne :", name: 'slope', labels: labels_slope,required:false},
  ],
  randomize_question_order: true,
  button_label: "Confirmer",
  on_finish:function(data){
    data.test_part = 'perfRatingInst';
  }
};

  
  //// Preference pairwise

  var getPrefConf1 = {
    type:'html-button-response',
    button_html: `<button class="jspsych-btn" style="width: 150px; height: 150px;white-space: normal;">%choice%</button>`
    ,
    on_start: function(getPrefConf1){
      set_html_NoBorder()
      session = "preference";
      pair = prefPairs[0];
      getPrefConf1.choices = pair;
      
    },
    stimulus: function(getPrefConf1){
      html= "<div id='instSentence' style='font-size:30px;'>Quel jeu avez-vous préféré ?<br><br></div>" 
      return html
    },
    choices: prefPairs, 
    post_trial_gap: 1200,
    on_finish:function(data){
      data.test_part = 'prefConf';
      condition = jsPsych.data.get().filter({test_part:'rlInfo'}).last(1).select('condition').values[0];
      data.prefCondition = condition;
      data.prefTrial =  jsPsych.data.get().filter({test_part: "rlInfo"}).last(1).values()[0].TrialNb;
      data.prefTrialIndex =  jsPsych.data.get().filter({test_part: "rlInfo"}).last(1).values()[0].trialIndex;
      data.prefBlock =  jsPsych.data.get().filter({test_part: "rlInfo"}).last(1).values()[0].BlockNb;
      data.prefOrderName = prefChoices;
      data.prefBlockNumber = gameNum;
      data.prefBlockDim = gameDim;
      data.prefPair = pair;
      response = jsPsych.data.get().last(1).values()[0].response;
      data.prefResponse= response;
      
      var pairSplit = pair[response].split(':');
      prefConfNumber = parseInt(pairSplit[0].replace('Jeu', '').trim());
      prefConfChoice = pairSplit[1].trim();

      console.log("Condition choice: ", condition)
      console.log("Response choice: ", response)
      console.log("Preference: " + prefConfChoice)
      
      data.prefConfName   = prefConfNumber; // game number
      data.prefConfChoice =   prefConfChoice; // game dim
      data.prefConfChoiceRT = jsPsych.data.get().last(1).values()[0].rt;
      var prefConfTimeTmp = jsPsych.data.get().filter({test_part:'prefConf'}).select('time_elapsed').values[0];
      var prefConfRT = jsPsych.data.get().filter({test_part:'prefConf'}).select('prefConfChoiceRT').values[0];
      data.getimeHappy = prefConfTimeTmp - prefConfRT;
  
      session = 'main';
    },
  };

  var getPrefConf2 = {
    type:'html-button-response',
    button_html: `<button class="jspsych-btn" style="width: 150px; height: 150px;white-space: normal;">%choice%</button>`
    ,
    on_start: function(getPrefConf2){
      set_html_NoBorder()
      session = "preference";
      pair = prefPairs[1];
      getPrefConf2.choices = pair;
    },
    stimulus: function(getPrefConf2){
      html= "<div id='instSentence' style='font-size:30px;'>Quel jeu avez-vous préféré ?<br><br></div>" 
      return html
    },
    choices: prefPairs, 
    post_trial_gap: 1200,
    on_finish:function(data){
      data.test_part = 'prefConf';
      condition = jsPsych.data.get().filter({test_part:'rlInfo'}).last(1).select('condition').values[0];
      data.prefCondition = condition;
      data.prefTrial =  jsPsych.data.get().filter({test_part: "rlInfo"}).last(1).values()[0].TrialNb;
      data.prefTrialIndex =  jsPsych.data.get().filter({test_part: "rlInfo"}).last(1).values()[0].trialIndex;
      data.prefBlock =  jsPsych.data.get().filter({test_part: "rlInfo"}).last(1).values()[0].BlockNb;
      data.prefOrderName = prefChoices;
      data.prefBlockNumber = gameNum;
      data.prefBlockDim = gameDim;
      data.prefPair = pair;
      response = jsPsych.data.get().last(1).values()[0].response;
      data.prefResponse= response;
      
      var pairSplit = pair[response].split(':');
      prefConfNumber = parseInt(pairSplit[0].replace('Jeu', '').trim());
      prefConfChoice = pairSplit[1].trim();
      console.log("Condition choice: ", condition)
      console.log("Response choice: ", response)
      console.log("Preference: " + prefConfChoice)
      
      data.prefConfName   = prefConfNumber; // colour
      data.prefConfChoice =   prefConfChoice;
      data.prefConfChoiceRT = jsPsych.data.get().last(1).values()[0].rt;
      var prefConfTimeTmp = jsPsych.data.get().filter({test_part:'prefConf'}).select('time_elapsed').values[0];
      var prefConfRT = jsPsych.data.get().filter({test_part:'prefConf'}).select('prefConfChoiceRT').values[0];
      data.getimeHappy = prefConfTimeTmp - prefConfRT;
  
      session = 'main';
    },
  };

  var getPrefConf3 = {
    type:'html-button-response',
    button_html: `<button class="jspsych-btn" style="width: 150px; height: 150px;white-space: normal;">%choice%</button>`
    ,
    on_start: function(getPrefConf3){
      set_html_NoBorder()
      session = "preference";
      pair = prefPairs[2];
      getPrefConf3.choices = pair;
      
    },
    stimulus: function(getPrefConf1){
      html= "<div id='instSentence' style='font-size:30px;'>Quel jeu avez-vous préféré ?<br><br></div>" 
      return html
    },
    choices: prefPairs, 
    post_trial_gap: 1200,
    on_finish:function(data){
      data.test_part = 'prefConf';
      condition = jsPsych.data.get().filter({test_part:'rlInfo'}).last(1).select('condition').values[0];
      data.prefCondition = condition;
      data.prefTrial =  jsPsych.data.get().filter({test_part: "rlInfo"}).last(1).values()[0].TrialNb;
      data.prefTrialIndex =  jsPsych.data.get().filter({test_part: "rlInfo"}).last(1).values()[0].trialIndex;
      data.prefBlock =  jsPsych.data.get().filter({test_part: "rlInfo"}).last(1).values()[0].BlockNb;
      data.prefOrderName = prefChoices;
      data.prefBlockNumber = gameNum;
      data.prefBlockDim = gameDim;
      data.prefPair = pair;
      response = jsPsych.data.get().last(1).values()[0].response;
      data.prefResponse= response;
      
      var pairSplit = pair[response].split(':');
      prefConfNumber = parseInt(pairSplit[0].replace('Jeu', '').trim());
      prefConfChoice = pairSplit[1].trim();
      console.log("Condition choice: ", condition)
      console.log("Response choice: ", response)
      console.log("Preference: " + prefConfChoice)
      
      data.prefConfName   = prefConfNumber; // colour
      data.prefConfChoice =   prefConfChoice;
      data.prefConfChoiceRT = jsPsych.data.get().last(1).values()[0].rt;
      var prefConfTimeTmp = jsPsych.data.get().filter({test_part:'prefConf'}).select('time_elapsed').values[0];
      var prefConfRT = jsPsych.data.get().filter({test_part:'prefConf'}).select('prefConfChoiceRT').values[0];
      data.getimeHappy = prefConfTimeTmp - prefConfRT;
  
      session = 'main';
    },
  };