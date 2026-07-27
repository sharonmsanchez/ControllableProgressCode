var train_HA_INC = {
    type: 'html-button-response-image-8x8',
    prompt: function(){
      return `<p><strong>${rlInfoTrialNb+1}/${nTrajTrials}</strong></p>`
    },

    on_start: function(train_HA_INC){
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
  
      train_HA_INC.stimulus = instructionGrid(trajDimensions)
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
        //icons = shuffle(icons);
    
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
                trainReplay_inc.push(game)
        
                // // reset
                figuresTrajectory = [];
                scoreTrajectory= [];
            }
        }  
             
    }
  };

  var train_HA_HIGH = {
    type: 'html-button-response-image-8x8',
    prompt: function(){
      return `<p><strong>${rlInfoTrialNb+1}/${nTrajTrials}</strong></p>`
    },
    on_start: function(train_HA_HIGH){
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
        console.log("Distance points: ", distancePoints)
  
      }
  
      // train_HA_HIGH.stimulus = "Choisissez une forme en utilisant seulement " + formatDimensions(trajDimensions);
      train_HA_HIGH.stimulus = instructionGrid(trajDimensions)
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
        //icons = shuffle(icons);
    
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
                trainReplay_high.push(game)
        
                // // reset
                figuresTrajectory = [];
                scoreTrajectory= [];
            }
        }
       
    }
  };

  var train_HA_DEC = {
    type: 'html-button-response-image-8x8',
    prompt: function(){
      return `<p><strong>${rlInfoTrialNb+1}/${nTrajTrials}</strong></p>`
    },
    on_start: function(train_HA_DEC){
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
  
      // train_HA_DEC.stimulus = "Choisissez une forme en utilisant seulement " + formatDimensions(trajDimensions);
      train_HA_DEC.stimulus = instructionGrid(trajDimensions)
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
        //icons = shuffle(icons);
    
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
                trainReplay_dec.push(game)
                console.log("Vector replay: ", trainReplay_dec)
        
                // // reset
                figuresTrajectory = [];
                scoreTrajectory= [];
            }
        }


    }
  };

/////////////// RL TASK CONTEXTS - HA /////////////////////


var train_LA_INC = {
    type: 'html-button-response-image-forced-8x8',
    prompt: function(){
      return `<p><strong>${rlInfoTrialNb+1}/${nTrajTrials}</strong></p>`
    },
    // type: 'html-button-response-image-forced-4x4-NEW',
    on_start: function(train_LA_INC){
      squareColor = incColor_LA
      // set_html_border_preference(squareColor)
  
      if (rlInfoTrialNb == 0){
  
        console.log("============ NEW GAME (LA – REMAPPED) ===========")
   
        //// icons and target of trial
        figData_s = cleanVectorAndFilterJSON(icons, figData)
        console.log(figData_s)
  
        // get parameters for replay 
        console.log("VECTOR GAMES: ", trainReplay_inc)
        console.log("traj counter: ",trajCounter_inc)
        replay = trainReplay_inc[trajCounter_inc];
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
  
      train_LA_INC.forced_choice = forcedChoice;
      train_LA_INC.stimulus = instructionGrid(trajDimensions)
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
      //icons = shuffle(icons);

      // if end game..
      if (rlInfoTrialNb+1 == nTrajTrials){
        // update counter
        // trajCounter_inc++
        // // reset
        figuresTrajectory_LA = [];
        scoreTrajectory_LA= [];
      }  
  
  
    }
  };

  var train_LA_HIGH = {
    type: 'html-button-response-image-forced-8x8',
    prompt: function(){
      return `<p><strong>${rlInfoTrialNb+1}/${nTrajTrials}</strong></p>`
    },
    // type: 'html-button-response-image-forced-4x4-NEW',
    on_start: function(train_LA_HIGH){
      squareColor = highColor_LA
      // set_html_border_preference(squareColor)
  
      if (rlInfoTrialNb == 0){
  
        console.log("============ NEW GAME (LA – REMAPPED) ===========")
   
        //// icons and target of trial
        figData_s = cleanVectorAndFilterJSON(icons, figData)
        console.log(figData_s)
  
        // get parameters for replay 
        console.log("VECTOR GAMES: ", trainReplay_high)
        console.log("traj counter: ",trajCounter_high)
        replay = trainReplay_high[trajCounter_high];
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
  
      train_LA_HIGH.forced_choice = forcedChoice;
      train_LA_HIGH.stimulus = instructionGrid(trajDimensions)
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
      //icons = shuffle(icons);

      // if end game..
      if (rlInfoTrialNb+1 == nTrajTrials){
        // update counter
        // trajCounter_high++
        // // reset
        figuresTrajectory_LA = [];
        scoreTrajectory_LA= [];
      }  
      
  
    }
  };

  var train_LA_DEC = {
    type: 'html-button-response-image-forced-8x8',
    prompt: function(){
      return `<p><strong>${rlInfoTrialNb+1}/${nTrajTrials}</strong></p>`
    },
    // type: 'html-button-response-image-forced-4x4-NEW',
    on_start: function(train_LA_DEC){
      squareColor = decColor_LA
      // set_html_border_preference(squareColor)
  
      if (rlInfoTrialNb == 0){
  
        console.log("============ NEW GAME (LA – REMAPPED) ===========")
   
        //// icons and target of trial
        figData_s = cleanVectorAndFilterJSON(icons, figData)
        console.log(figData_s)
  
        // get parameters for replay 
        console.log("VECTOR GAMES: ", trainReplay_dec)
        console.log("traj counter: ",trajCounter_dec)
        replay = trainReplay_dec[trajCounter_dec];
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
  
      train_LA_DEC.forced_choice = forcedChoice;
      train_LA_DEC.stimulus = instructionGrid(trajDimensions)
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
      //icons = shuffle(icons);

      // if end game..
      if (rlInfoTrialNb+1 == nTrajTrials){
        // update counter
        // trajCounter_dec++
        // // reset
        figuresTrajectory_LA = [];
        scoreTrajectory_LA= [];
      }  

   
  
    }
  };
  //#######################
  //#######################



var taskTrain_HA_INC = {
    timeline:[
      fixation_cross,
      train_HA_INC,
      // ifFeedback,
    feedback
    ],
    repetitions:nrlTrial
  };
  
  var taskTrain_HA_HIGH = {
    timeline:[
      fixation_cross,
      train_HA_HIGH,
      // ifFeedback,
    feedback
    ],
    repetitions:nrlTrial
  };
  
  var taskTrain_HA_DEC = {
    timeline:[
      fixation_cross,
      train_HA_DEC,
      // ifFeedback,
    feedback
    ],
    repetitions:nrlTrial
  };
  
  var taskTrain_LA_INC = {
    timeline:[
      fixation_cross,
      train_LA_INC,
      // ifFeedback,
    feedback
    ],
    repetitions:nrlTrial
  };
  
  var taskTrain_LA_HIGH = {
    timeline:[
      fixation_cross,
      train_LA_HIGH,
      // ifFeedback,
    feedback
    ],
    repetitions:nrlTrial
  };
  
  var taskTrain_LA_DEC = {
    timeline:[
      fixation_cross,
      train_LA_DEC,
      // ifFeedback,
      feedback
    ],
    repetitions:nrlTrial
  };