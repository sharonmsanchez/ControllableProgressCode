//%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%
//%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%
//%%%%%% EXPERIMENT ORDER
//%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%
//%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%

var formCheck = {
  timeline: [form_trial],
  loop_function: function(){
      if(has_undefined_values === true){
          return true;
      } else {
          return false;
      }
  }
}


// STARTING PROCEDURE
  var start_procedure = [
    welcome,
    ethicsScreen,
    formCheck, // to capture data!
    fullscreen,
    happyTrial,
    demo_questionaire
  ];

 
  var ifUnderstandPass = {
    timeline: [endTraining], //happy,
    conditional_function: function() { // rlInfoTrialNb
      if (isMatching === true) {
        return true;
      } else {
        return false;
      }
    },
  }

  
  var loopUnderstand = {
    timeline: [wrongUnderstanding, instReview2, surveyUnderstanding],
    loop_function: function(){
      // console.log("Loop function:", isMatching)
      if(isMatching === true){
          return false;
      } else {
          return true;
      }
    }
}

var ifNoUnderstand = {
  timeline: [loopUnderstand],
  conditional_function: function(){
    // console.log("Loop function:", isMatching)
    if(isMatching === true){
        return false;
    } else {
        return true;
    }
  }
}


  var experimentQuestions = {
    timeline:[
      instExpQuestions, // confidence, enjoy, attention check
      // confidenceTrialInst_1,
      // confidenceTrialInst, 
      attentionCheckInst_1,
      attentionCheckInst,
      enjoyTrialInst_1,
      enjoyTrialInst,
      boredomTrialInst_1,
      boredomTrialInst,
      performanceRatingInst_1,
      performanceRatingInst,
      instReview,

      // instMain
    ],
    repetitions:1
  };

  var experimentTraining = {
    timeline:  [
      instTraining,
      ruleTrial,
      taskTrain_HA_HIGH,
      ruleTrial,
      taskTrain_HA_INC,
      ruleTrial,
      taskTrain_HA_DEC,

      instTraining2,
      ruleTrial,
      taskTrain_LA_HIGH,
      ruleTrial,
      taskTrain_LA_INC,
      ruleTrial,
      taskTrain_LA_DEC,

      // instReview,
      // instMain

    ]
  }

  // MAIN EXPERIMENT

  // Trials 
  var ifHighAgency_inc = {
    timeline: [block_HA_INC], //happy,
    conditional_function: function() {
      trajectoryEnv = trajectory[trialIndex];
      agencyCondition = agency[trialIndex];

      if (trajectoryEnv == "2D" && agencyCondition == "High Agency") {
        // console.log("HA-INC");
        return true;
      } else {
        return false;
      }
    },
  }

  var ifHighAgency_dec = {
    timeline: [block_HA_DEC], //happy,
    conditional_function: function() {
      trajectoryEnv = trajectory[trialIndex];
      agencyCondition = agency[trialIndex];

      if (trajectoryEnv == "3D" && agencyCondition == "High Agency") {
        // console.log("HA-DEC");
        return true;
      } else {
        return false;
      }
    },
  }

  var ifHighAgency_high = {
    timeline: [block_HA_HIGH], //happy,
    conditional_function: function() {
      trajectoryEnv = trajectory[trialIndex];
      agencyCondition = agency[trialIndex];

      if (trajectoryEnv == "1D" && agencyCondition == "High Agency") {
        // console.log("HA-HIGH");
        return true;
      } else {
        return false;
      }
    },
  }

  var ifLowAgency_inc = {
    timeline: [block_LA_INC], //happy,
    conditional_function: function() {
      trajectoryEnv = trajectory[trialIndex];
      agencyCondition = agency[trialIndex];

      if (trajectoryEnv == "2D" && agencyCondition == "Low Agency") {
        // console.log("LA-INC");
        return true;
      } else {
        return false;
      }
    },
  }

  var ifLowAgency_dec = {
    timeline: [block_LA_DEC], //happy,
    conditional_function: function() {
      trajectoryEnv = trajectory[trialIndex];
      agencyCondition = agency[trialIndex];

      if (trajectoryEnv == "3D" && agencyCondition == "Low Agency") {
        // console.log("LA-DEC");
        return true;
      } else {
        return false;
      }
    },
  }

  var ifLowAgency_high = {
    timeline: [block_LA_HIGH], //happy,
    conditional_function: function() {
      trajectoryEnv = trajectory[trialIndex];
      agencyCondition = agency[trialIndex];

      if (trajectoryEnv == "1D" && agencyCondition == "Low Agency") {
        // console.log("LA-HIGH");
        return true;
      } else {
        return false;
      }
    },
  }

  // start of trajectory = show square
  var ifTrajectoryStart = {
    timeline: [
      // squareTrial, 
      ruleTrial], //happy,
    conditional_function: function() { // rlInfoTrialNb
      if (rlInfoTrialNb % nrlTrial == 0) {
        // console.log("Show square, trial number: " + rlInfoTrialNb);
        return true;
      } else {
        return false;
      }
    },
  }

  var ifTrajectoryStart_LA = {
    timeline: [
      // squareTrial_LA, 
      ruleTrial], //happy,
    conditional_function: function() { // rlInfoTrialNb
      if ((rlInfoTrialNb % nrlTrial) == 0) {
        // console.log("Show square, trial number: " + rlInfoTrialNb);
        return true;
      } else {
        return false;
      }
    },
  }

    // start of liking session
    var ifTrajectoryEnd = {
      timeline: [
        trialAttention,
        enjoyTrial, 
        performanceRating, 
        // //knowledgeTrial, 
        boredomTrial,
        bangs

      ], //happy,
      conditional_function: function() {
        // if ((trialIndex % nrlTrial) == 0) {
        //   console.log("END TRAJ, trialIndex=", trialIndex) //
        if ((trialIndex % nrlTrial) == 0  && rlInfoTrialNb > 0) { // original
          // console.log("End trajectory, trial number: " + rlInfoTrialNb);
          return true;
          // console.log("Reset trial index: " + rlInfoTrialNb);
        } else {
          return false;
        }
      },
    }

// var ifPrefSession = {
//   timeline: [getPrefConf_sess],
//   conditional_function: function() {
//     if ((rlBlockNb % 3  )== 0 && rlBlockNb != 0) {
//       console.log("If session one, ask: " + rlBlockNb);
//       return true;
//       // console.log("If session two, don't " + rlBlockNb);
//     } else {
//       return false;
//     }
//   },
// }

var ifPrefSession = {
  timeline: [getPrefConf1, getPrefConf2, getPrefConf3],
  conditional_function: function() {
    if ((rlBlockNb % 3  )== 0 && rlBlockNb != 0) {
      console.log("If session one, ask: " + rlBlockNb);
      return true;
      // console.log("If session two, don't " + rlBlockNb);
    } else {
      return false;
    }
  },
}

// var ifApproachPreference = { // play after first preference question
//   timeline:[getPrefConf,ifPrefBlock_HA],
//   conditional_function: function() {
//     if (rlBlockNb == 2 ){
//       // console.log("If session one, ask: " + rlBlockNb);
//       return true;
//       // console.log("If session two, don't " + rlBlockNb);
//     } else {
//       return false;
//     }
//   },
// };



var ifConfidenceTrial = { // ORIGINAL WITH INC/DEC without 0/1 in traj 3/11
  timeline: [confidenceTrial],
  conditional_function: function(){

    if (session == "main"){

      if (vectorConf[rlInfoTrialNb] == 1) {
        return true
      } else { return false}

      // if (trajectoryEnvironment == "2D"){

      //   return incIdx.includes(rlInfoTrialNb)

      // } else if (trajectoryEnvironment == "3D") {

      //   return decIdx.includes(rlInfoTrialNb)

      // } else { // if high
      //   // if trial is in highIdx vector ask for confidence rating
      //   return highIdx.includes(rlInfoTrialNb)
      // }

    }
  }
}


  // HIGH AGENCY
  var rlInfoTask = {
    timeline:[
      fixation_cross,
      ifHighAgency_inc,
      ifHighAgency_high,
      ifHighAgency_dec,
      // ifConfidenceTrial,
      // ifAttentionCheck,
      // ifFeedback // 
      feedback, // trial is updated
    ],
    repetitions:nrlTrial
  };


  var rlInfoTaskwInst = {
    timeline:[
      ifTrajectoryStart, // square or mulitple choice
      rlInfoTask,
      ifTrajectoryEnd,
      ifPrefSession,
      // ifApproachPreference,
      blank
    ],
    repetitions:nBlocks
  };

  // LOW AGENCY
  var rlInfoTask_LA = {
    timeline:[
      fixation_cross,
      ifLowAgency_inc,
      ifLowAgency_dec,
      ifLowAgency_high,
      // ifConfidenceTrial,
      // ifAttentionCheck,
      // ifFeedback// 
      feedback, // trial is updated

    ],
    repetitions:nrlTrial
  };


  var rlInfoTaskwInst_LA = {
    timeline:[
      ifTrajectoryStart_LA, // square or mulitple choice
      rlInfoTask_LA,
      ifTrajectoryEnd,
      ifPrefSession,
      blank
    ],
    repetitions:nBlocks
  };


  var approachPreference = {
    timeline:[
      instApproachChoice,
      getPrefConf,
      ifPrefBlock_HA,
      ifPrefBlock_LA
    ],
    repetitions:1
  };

  var block_grid = {
    type: 'html-button-response-image-8x8',
    on_start: function(block_grid){

      console.log("iStimuli: ", iStimuli)

    },
    stimulus: "Choisissez une forme",
    choices:function(){return icons},
    // choices:function(){return shuffle(icons)},
    on_finish: function(data){

      iStimuli+=1
      if (iStimuli == newStimuli.length){
          console.log("Reset icons")
          iStimuli = 0;
          newStimuli = shuffle(newStimuli);
      }
      icons = shuffle(newStimuli[iStimuli])
       
    }
  };


  var grid_show = {
    timeline:[
      block_grid
    ],
    repetitions:newStimuli.length
  };


  var newBlock = {
    timeline:[
      ruleTrial,
      taskBlock_HA_INC
    ],
    repetitions:4
  };

  var questionnaires_order = { 
    timeline: shuffle([anxiety_questionaire, phq_questionaire,
      // zung_questionaire,
      apathy_questionaire, shaps_questionaire]),
    }; 

