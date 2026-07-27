  /////////////// END
  var taskDoneScreen = {
    type: "html-button-response",
    on_start: function(){
      set_html_NoBorder()
    },
    stimulus: `Merci d’avoir participé à notre expérience!<br> La tâche est maintenant terminée.<br><br>
               Ensuite, il vous sera posé quelques dernières questions avant de finaliser votre participation.<br><br>`,
    choices: ["Continuer"],
    response_ends_trial: true,
    on_finish: function(data){

      // Get the current date
      endTimeExp = new Date();
      data.partID = uid;
      data.expID = "LPshapes";
      data.tsName = "endExp"; 
      data.endExperiment = endTimeExp;
      data.baseRate = baseRate;
    
      // final bonus
      feedbackArray = jsPsych.data.get().filter({test_part:'rlInfo'}).select('feedbackTrial').values;
      console.log("Feedback array :", feedbackArray)
      bonusTrial = getRandomTrainStimuli(feedbackArray.splice(-nTrajTrials, nTrajTrials));
      console.log("Bonus trial :", bonusTrial)
      if (bonusTrial == 100){
        finalBonus = 1;
      } else {
        finalBonus = 0;
      }
      console.log("Bonus:", finalBonus)

      data.bonus = Number(finalBonus);
      data.totalPayment = baseRate + Number(finalBonus);


    }
  }

  var participantFeedback = {
    type: 'survey-text',
    questions: [
      {prompt: 'Nous aimerions recueillir vos impressions sur cette expérience. Pourriez-vous partager vos commentaires et suggestions ?', rows:10, columns: 50}
    ],
    button_label: "Continuer",
    on_finish:function(data){
      data.test_part = "endFeedback";
      data.participantFeedback = data.response;
      data.feedRT = data.rt;
    }
  }

  var taskDoneSaving = {
    type:"html-button-response",
    stimulus: function(){
      html = "Appuyez sur Continuer pour sauvegarder les données et valider votre paiement.<br>" +

      "Le montant que vous avez gagné pour votre participation à cette tâche est de <br>"+
      `€${payout}.<br><br>`

      if (finalBonus == 1){
        html += "Vous avez également reçu 1 € en bonus !"
      }

      return html
    },
    choices: ["Continuer"],
    response_ends_trial: true,
    on_finish:function(){
      // (saveData(jsPsych.data.get().json()));
      resultJson = {

        // demographics
        prolific_id:jsPsych.data.get().filter({session:'basicDemo'}).select('prolific_id').values,
        date:jsPsych.data.get().filter({session:'basicDemo'}).select('date').values,
        session:jsPsych.data.get().filter({session:'basicDemo'}).select('session').values,
        age:jsPsych.data.get().filter({session:'basicDemo'}).select('age').values,
        gender:jsPsych.data.get().filter({session:'basicDemo'}).select('gender').values,
        fullScreen:jsPsych.data.get().filter({session:'basicDemo'}).select('fullScreen').values,
        // happy
        happy:jsPsych.data.get().filter({test_part:'happy'}).select('happy').values,
        happyRT:jsPsych.data.get().filter({test_part:'happy'}).select('happyRT').values,
        // getimeHappy:jsPsych.data.get().filter({test_part:'happy'}).select('getimeHappy').values,
        // enjoy trial
        enjoySession:jsPsych.data.get().filter({test_part:'enjoy'}).select('enjoySession').values,
        enjoyCondition:jsPsych.data.get().filter({test_part:'enjoy'}).select('enjoyCondition').values,
        enjoyTrajectory:jsPsych.data.get().filter({test_part:'enjoy'}).select('enjoyEnvironment').values,
        enjoyTrial:jsPsych.data.get().filter({test_part:'enjoy'}).select('enjoyTrial').values,
        enjoyTrialIndex:jsPsych.data.get().filter({test_part:'enjoy'}).select('enjoyTrialIndex').values,
        enjoyBlock:jsPsych.data.get().filter({test_part:'enjoy'}).select('enjoyBlock').values,
        // enjoySquareColor:jsPsych.data.get().filter({test_part:'enjoy'}).select('squareColor').values,
        // enjoySquareName:jsPsych.data.get().filter({test_part:'enjoy'}).select('squareName').values,
        enjoy:jsPsych.data.get().filter({test_part:'enjoy'}).select('enjoy').values,
        enjoyRT:jsPsych.data.get().filter({test_part:'enjoy'}).select('enjoyRT').values,
        // gettimeEnjoyTrial:jsPsych.data.get().filter({test_part:'enjoy'}).select('gettimeEnjoyTrial').values,
        // RL multichoice
        rlSession:jsPsych.data.get().filter({test_part:'rlInfo'}).select('session').values,
        rlCondition:jsPsych.data.get().filter({test_part:'rlInfo'}).select('condition').values,
        rlTrajectory:jsPsych.data.get().filter({test_part:'rlInfo'}).select('trajectoryEnvironment').values,
        // rlSquareName:jsPsych.data.get().filter({test_part:'rlInfo'}).select('squareName').values,
        // rlSquareColor:jsPsych.data.get().filter({test_part:'rlInfo'}).select('squareColor').values,
        rlBlock:jsPsych.data.get().filter({test_part:'rlInfo'}).select('BlockNb').values,
        rlTrial:jsPsych.data.get().filter({test_part:'rlInfo'}).select('TrialNb').values,
        rltrialIndex:jsPsych.data.get().filter({test_part:'rlInfo'}).select('trialIndex').values,
        rlFeedback:jsPsych.data.get().filter({test_part:'rlInfo'}).select('feedbackTrial').values,
        rlFeedbackLabel:jsPsych.data.get().filter({test_part:'rlInfo'}).select('feedbackLabel').values,
        rlResponse:jsPsych.data.get().filter({test_part:'rlInfo'}).select('choiceLabel').values,
        rlResponsePosition:jsPsych.data.get().filter({test_part:'rlInfo'}).select('choicePosition').values,
        rlOptionOrder:jsPsych.data.get().filter({test_part:'rlInfo'}).select('choiceOrder').values,
        rlRT: jsPsych.data.get().filter({test_part:'rlInfo'}).select('rlRT').values,
        rlCorrect:jsPsych.data.get().filter({test_part:'rlInfo'}).select('correct').values,
        rlTarget:jsPsych.data.get().filter({test_part:'rlInfo'}).select('target').values,
        rlDimensions:jsPsych.data.get().filter({test_part:'rlInfo'}).select('dimensions').values,
        rlDimensionsName:jsPsych.data.get().filter({test_part:'rlInfo'}).select('nameDimensions').values,
        rlGameID:jsPsych.data.get().filter({test_part:'rlInfo'}).select('gameID').values,
        // gettimeRlTrial : jsPsych.data.get().filter({test_part:'rlInfo'}).select('gettimeRlTrial').values,
        //  : jsPsych.data.get().filter({test_part:'rlInfo'}).select('').values,
        // metacognition - confidence
        confCondition:jsPsych.data.get().filter({test_part:'confidence'}).select('confidenceCondition').values,
        confTrajectory:jsPsych.data.get().filter({test_part:'confidence'}).select('trajectoryEnvironment').values,
        // confSquareName:jsPsych.data.get().filter({test_part:'confidence'}).select('squareName').values,
        // confSquareColor:jsPsych.data.get().filter({test_part:'confidence'}).select('squareColor').values,
        confBlock:jsPsych.data.get().filter({test_part:'confidence'}).select('confidenceBlock').values,
        confTrial:jsPsych.data.get().filter({test_part:'confidence'}).select('confidenceTrial').values,
        confTrialIndex:jsPsych.data.get().filter({test_part:'confidence'}).select('confidenceTrialIndex').values,
        confidence:jsPsych.data.get().filter({test_part:'confidence'}).select('confidence').values,
        confidenceRT:jsPsych.data.get().filter({test_part:'confidence'}).select('confidenceRT').values,
        // ATTENTION CHECK
        attention:jsPsych.data.get().filter({test_part:'attentionCheck'}).select('attention').values,
        attentionSession:jsPsych.data.get().filter({test_part:'attentionCheck'}).select('attentionSession').values,
        attentionCondition:jsPsych.data.get().filter({test_part:'attentionCheck'}).select('attentionCondition').values,
        attentionTrajectory:jsPsych.data.get().filter({test_part:'attentionCheck'}).select('attentionEnvironment').values,
        attentionBlock:jsPsych.data.get().filter({test_part:'attentionCheck'}).select('attentionBlock').values,
        attentionTrial:jsPsych.data.get().filter({test_part:'attentionCheck'}).select('attentionTrial').values,
        attentionTrialIndex:jsPsych.data.get().filter({test_part:'attentionCheck'}).select('attentionTrialIndex').values,
        attentionCorrect:jsPsych.data.get().filter({test_part:'attentionCheck'}).select('attentionCorrect').values,
        attentionRT:jsPsych.data.get().filter({test_part:'attentionCheck'}).select('attentionRT').values,
        // attentionGetTime:jsPsych.data.get().filter({test_part:'attentionCheck'}).select('attention').values,
        // // approach
        // approachCondition:jsPsych.data.get().filter({test_part: 'approachPref'}).select('approachCondition').values,
        // approachPref: jsPsych.data.get().filter({test_part: 'approachPref'}).select('approachPref').values,
        // approachPrefName: jsPsych.data.get().filter({test_part: 'approachPref'}).select('approachPrefName').values,
        // approachPrefRT: jsPsych.data.get().filter({test_part: 'approachPref'}).select('approachPrefRT').values,
        // color_1: jsPsych.data.get().filter({test_part: 'approachPref'}).select('color_1').values,
        // color_2: jsPsych.data.get().filter({test_part: 'approachPref'}).select('color_2').values,
        // decColor: jsPsych.data.get().filter({test_part: 'approachPref'}).select('incColorName').values,
        // incColor: jsPsych.data.get().filter({test_part: 'approachPref'}).select('decColorName').values,
        // highColor: jsPsych.data.get().filter({test_part: 'approachPref'}).select('highColorName').values,
        // choice PREFERENCE
        prefCondition: jsPsych.data.get().filter({test_part:'prefConf'}).select('prefCondition').values,
        prefChoiceOrder:jsPsych.data.get().filter({test_part:'prefConf'}).select('prefOrderName').values,
        prefChoiceBlock:jsPsych.data.get().filter({test_part:'prefConf'}).select('prefBlockNumber').values,
        prefChoiceDim:jsPsych.data.get().filter({test_part:'prefConf'}).select('prefBlockDim').values,
        prefPair:jsPsych.data.get().filter({test_part:'prefConf'}).select('prefPair').values,
        prefResponse: jsPsych.data.get().filter({test_part:'prefConf'}).select('prefResponse').values,
        prefConfGame: jsPsych.data.get().filter({test_part:'prefConf'}).select('prefConfName').values,
        prefConfChoice: jsPsych.data.get().filter({test_part:'prefConf'}).select('prefConfChoice').values,
        prefConfChoiceRT: jsPsych.data.get().filter({test_part:'prefConf'}).select('prefConfChoiceRT').values,
        prefTrial: jsPsych.data.get().filter({test_part:'prefConf'}).select('prefTrial').values,
        prefTrialIndex: jsPsych.data.get().filter({test_part:'prefConf'}).select('prefTrialIndex').values,
        prefBlock: jsPsych.data.get().filter({test_part:'prefConf'}).select('prefBlock').values,
        // performance evaluation
        perfCondition: jsPsych.data.get().filter({test_part:'perfRating'}).select('perfRatingCondition').values,
        perfTrajectory: jsPsych.data.get().filter({test_part:'perfRating'}).select('perfEnvironment').values,
        // perfSquareName: jsPsych.data.get().filter({test_part:'perfRating'}).select('perfSquareName').values,
        // perfSquareColor: jsPsych.data.get().filter({test_part:'perfRating'}).select('perfSquareColor').values,
        perfChoicePosition: jsPsych.data.get().filter({test_part:'perfRating'}).select('perfChoicePosition').values,
        perfChoiceLabel: jsPsych.data.get().filter({test_part:'perfRating'}).select('perfChoiceLabel').values,
        perfChoiceOrder: jsPsych.data.get().filter({test_part:'perfRating'}).select('perfChoiceOrder').values,
        perfRatingRT: jsPsych.data.get().filter({test_part:'perfRating'}).select('perfRatingRT').values,
        perfTrial: jsPsych.data.get().filter({test_part:'perfRating'}).select('perfTrial').values,
        perfTrialIndex: jsPsych.data.get().filter({test_part:'perfRating'}).select('perfTrialIndex').values,
        perfBlock: jsPsych.data.get().filter({test_part:'perfRating'}).select('perfBlock').values,
        // knowledge question
        // knowCondition:jsPsych.data.get().filter({test_part:'knowledge'}).select('knowledgeCondition').values,
        // knowTrajectory:jsPsych.data.get().filter({test_part:'knowledge'}).select('trajectoryEnvironment').values,
        // knowSquareName:jsPsych.data.get().filter({test_part:'knowledge'}).select('squareName').values,
        // knowSquareColor:jsPsych.data.get().filter({test_part:'knowledge'}).select('squareColor').values,
        // knowBlock:jsPsych.data.get().filter({test_part:'knowledge'}).select('knowledgeBlock').values,
        // knowTrial:jsPsych.data.get().filter({test_part:'knowledge'}).select('knowledgeTrial').values,
        // knowTrialIndex:jsPsych.data.get().filter({test_part:'knowledge'}).select('knowledgeTrialIndex').values,
        // knowledge:jsPsych.data.get().filter({test_part:'knowledge'}).select('knowledge').values,
        // knowledgeRT:jsPsych.data.get().filter({test_part:'knowledge'}).select('knowledgeRT').values,
        // control Rating
        // control:jsPsych.data.get().filter({test_part:'controlRating'}).select('control').values,
        // controlSession:jsPsych.data.get().filter({test_part:'controlRating'}).select('controlSession').values,
        // controlCondition:jsPsych.data.get().filter({test_part:'controlRating'}).select('controlCondition').values,
        // controlEnvironment:jsPsych.data.get().filter({test_part:'controlRating'}).select('controlEnvironment').values,
        // controlBlock:jsPsych.data.get().filter({test_part:'controlRating'}).select('controlBlock').values,
        // controlTrial:jsPsych.data.get().filter({test_part:'controlRating'}).select('controlTrial').values,
        // controlTrialIndex:jsPsych.data.get().filter({test_part:'controlRating'}).select('controlTrialIndex').values,
        // controlName:jsPsych.data.get().filter({test_part:'controlRating'}).select('controlName').values,
        // controlRT:jsPsych.data.get().filter({test_part:'controlRating'}).select('controlRT').values,
        //save response to questionnaires
        demo_responses: jsPsych.data.get().filter({Q_name:'DEMO'}).select('choice_idxs').values,
        iq_responses: jsPsych.data.get().filter({Q_name:'iq'}).select('choice_idxs').values,
        shaps_responses: jsPsych.data.get().filter({Q_name:'shaps'}).select('choice_idxs').values,
        apathy_responses: jsPsych.data.get().filter({Q_name:'apathy'}).select('choice_idxs').values,
        dops_responses: jsPsych.data.get().filter({Q_name:'dops'}).select('choice_idxs').values,
        phq_responses: jsPsych.data.get().filter({Q_name:'phq'}).select('choice_idxs').values,
        anxiety_responses: jsPsych.data.get().filter({Q_name:'stai'}).select('choice_idxs').values,
        zhung_responses: jsPsych.data.get().filter({Q_name:'ZUNG'}).select('choice_idxs').values,
        // rt
        demo_rt: jsPsych.data.get().filter({Q_name:'DEMO'}).select('rt').values,
        iq_rt: jsPsych.data.get().filter({Q_name:'iq'}).select('rt').values,
        shaps_rt: jsPsych.data.get().filter({Q_name:'shaps'}).select('rt').values,
        apathy_rt: jsPsych.data.get().filter({Q_name:'apathy'}).select('rt').values,
        dops_rt: jsPsych.data.get().filter({Q_name:'dops'}).select('rt').values,
        phq_rt: jsPsych.data.get().filter({Q_name:'phq'}).select('rt').values,
        anxiety_rt: jsPsych.data.get().filter({Q_name:'stai'}).select('rt').values,
        zhung_rt: jsPsych.data.get().filter({Q_name:'ZUNG'}).select('rt').values,
        // understanding survey
        // understanding:jsPsych.data.get().filter({test_part:'understanding'}).select('understanding').values,
        // understandingRT:jsPsych.data.get().filter({test_part:'understanding'}).select('understandingRT').values,
        // understandingQOrder:jsPsych.data.get().filter({test_part:'understanding'}).select('understandingQOrder').values,
        // boredom question
        boredomCondition:jsPsych.data.get().filter({test_part:'boredom'}).select('boredomCondition').values,
        boredomTrajectory:jsPsych.data.get().filter({test_part:'boredom'}).select('trajectoryEnvironment').values,
        boredomSquareName:jsPsych.data.get().filter({test_part:'boredom'}).select('squareName').values,
        boredomSquareColor:jsPsych.data.get().filter({test_part:'boredom'}).select('squareColor').values,
        boredomBlock:jsPsych.data.get().filter({test_part:'boredom'}).select('boredomBlock').values,
        boredomTrial:jsPsych.data.get().filter({test_part:'boredom'}).select('boredomTrial').values,
        boredomTrialIndex:jsPsych.data.get().filter({test_part:'boredom'}).select('boredomTrialIndex').values,
        boredom:jsPsych.data.get().filter({test_part:'boredom'}).select('boredom').values,
        boredomRT:jsPsych.data.get().filter({test_part:'boredom'}).select('boredomRT').values,
        // BANGS QUESTIONNAIRE
        bangs:jsPsych.data.get().filter({test_part:'bangs'}).select('bangs').values,
        bangsQorder:jsPsych.data.get().filter({test_part:'bangs'}).select('bangsQorder').values,
        bangsSession:jsPsych.data.get().filter({test_part:'bangs'}).select('bangsSession').values,
        bangsCondition:jsPsych.data.get().filter({test_part:'bangs'}).select('bangsCondition').values,
        bangsTrajectory:jsPsych.data.get().filter({test_part:'bangs'}).select('bangsTrajectory').values,
        bangsBlock:jsPsych.data.get().filter({test_part:'bangs'}).select('bangsBlock').values,
        bangsTrial:jsPsych.data.get().filter({test_part:'bangs'}).select('bangsTrial').values,
        bangsTrialIndex:jsPsych.data.get().filter({test_part:'bangs'}).select('bangsTrialIndex').values,
        bangsRT:jsPsych.data.get().filter({test_part:'bangs'}).select('bangsRT').values,
        // end experiment 
        totalPayment: jsPsych.data.get().filter({tsName:'endExp'}).select('totalPayment').values,
        endExperiment: jsPsych.data.get().filter({tsName:'endExp'}).select('endExperiment').values,
        baseRate: jsPsych.data.get().filter({tsName:'endExp'}).select('baseRate').values,
        endExperimentAll: new Date(),
        // final feedback
        pptFeedback:jsPsych.data.get().filter({test_part:'endFeedback'}).select('participantFeedback').values,
        feedRT:jsPsych.data.get().filter({test_part:'endFeedback'}).select('feedRT').values,

      };
    },
  }



  
                   