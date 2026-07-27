/**
 * jspsych-survey-likert2
 * a jspsych plugin for measuring items on a likert scale
 *
 * Josh de Leeuw
 *
 * documentation: docs.jspsych.org
 *
 */

jsPsych.plugins['survey-likert2'] = (function() {

  var plugin = {};

  plugin.info = {
    name: 'survey-likert2',
    description: '',
    parameters: {
      questions: {
        type: jsPsych.plugins.parameterType.COMPLEX,
        array: true,
        pretty_name: 'Questions',
        nested: {
          prompt: {
            type: jsPsych.plugins.parameterType.STRING,
            pretty_name: 'Prompt',
            default: undefined,
            description: 'Questions that are associated with the slider.'
          },
          labels: {
            type: jsPsych.plugins.parameterType.STRING,
            array: true,
            pretty_name: 'Labels',
            default: undefined,
            description: 'Labels to display for individual question.'
          },
          required: {
            type: jsPsych.plugins.parameterType.BOOL,
            pretty_name: 'Required',
            default: false,
            description: 'Makes answering the question required.'
          },
          name: {
            type: jsPsych.plugins.parameterType.STRING,
            pretty_name: 'Question Name',
            default: '',
            description: 'Controls the name of data values associated with this question'
          }
        }
      },
      randomize_question_order: {
        type: jsPsych.plugins.parameterType.BOOL,
        pretty_name: 'Randomize Question Order',
        default: false,
        description: 'If true, the order of the questions will be randomized'
      },
      preamble: {
        type: jsPsych.plugins.parameterType.STRING,
        pretty_name: 'Preamble',
        default: null,
        description: 'String to display at top of the page.'
      },
      scale_width: {
        type: jsPsych.plugins.parameterType.INT,
        pretty_name: 'Scale width',
        default: null,
        description: 'Width of the likert scales in pixels.'
      },
      button_label: {
        type: jsPsych.plugins.parameterType.STRING,
        pretty_name: 'Button label',
        default:  'Continue',
        description: 'Label of the button.'
      },
      autocomplete: {
        type: jsPsych.plugins.parameterType.BOOL,
        pretty_name: 'Allow autocomplete',
        default: false,
        description: "Setting this to true will enable browser auto-complete or auto-fill for the form."
      }
    }
  }

  plugin.trial = function(display_element, trial) {

    if(trial.scale_width !== null){
      var w = trial.scale_width + 'px';
    } else {
      var w = '100%';
    }

    // var html = ""; // original
    // // inject CSS for trial
    // html += '<style id="jspsych-survey-likert2-css">';
    // html += ".jspsych-survey-likert2-statement { display:block; font-size: 16px; padding-top: 40px; margin-bottom:10px; }"+
    //   ".jspsych-survey-likert2-opts { list-style:none; width:"+w+"; margin:auto; padding:0 0 35px; display:block; font-size: 14px; line-height:1.1em; }"+
    //   ".jspsych-survey-likert2-opt-label { line-height: 1.1em; color: #444; }"+
    //   ".jspsych-survey-likert2-opts:before { content: ''; position:relative; top:11px; /*left:9.5%;*/ display:block; background-color:#efefef; height:4px; width:100%; }"+
    //   ".jspsych-survey-likert2-opts:last-of-type { border-bottom: 0; }"+
    //   ".jspsych-survey-likert2-opts li { display:inline-block; /*width:19%;*/ text-align:center; vertical-align: top; }"+
    //   ".jspsych-survey-likert2-opts li input[type=radio] { display:block; position:relative; top:0; left:50%; margin-left:-6px; }"
    // html += '</style>';

    var html = "";
    // inject CSS for trial
    html += '<style id="jspsych-survey-likert2-css">';
    html += ".jspsych-survey-likert2-question-container { display: flex; justify-content: space-between; align-items: center; margin-bottom: 20px; }" +
      ".jspsych-survey-likert2-question-text { width: 40%; text-align: left; }" +
      ".jspsych-survey-likert2-options { width: 50%; text-align: right; }" +
      ".jspsych-survey-likert2-opt-label { display: inline-block; text-align: center; }" +
      ".jspsych-survey-likert2-statement { display:block; font-size: 16px; padding-top: 40px; margin-bottom:10px; }" +
      ".jspsych-survey-likert2-opts { list-style:none; width:"+w+"; margin:auto; padding:0 0 35px; display:block; font-size: 14px; line-height:1.1em; }" +
      ".jspsych-survey-likert2-opt-label { line-height: 1.1em; color: #444; }" +
      ".jspsych-survey-likert2-opts:before { content: ''; position:relative; top:11px; display:block; background-color:#efefef; height:4px; width:100%; }" +
      ".jspsych-survey-likert2-opts:last-of-type { border-bottom: 0; }" +
      ".jspsych-survey-likert2-opts li { display:inline-block; text-align:center; vertical-align: top; }" +
      ".jspsych-survey-likert2-opts li input[type=radio] { display:block; position:relative; top:0; left:50%; margin-left:-6px; }"
    html += '</style>';

    // show preamble text
    if(trial.preamble !== null){
      html += '<div id="jspsych-survey-likert2-preamble" class="jspsych-survey-likert2-preamble">'+trial.preamble+'</div>';
    }

    if ( trial.autocomplete ) {
      html += '<form id="jspsych-survey-likert2-form">';
    } else {
      html += '<form id="jspsych-survey-likert2-form" autocomplete="off">';
    }

    // add likert scale questions ///
    // generate question order. this is randomized here as opposed to randomizing the order of trial.questions
    // so that the data are always associated with the same question regardless of order
    var question_order = [];
    for(var i=0; i<trial.questions.length; i++){
      question_order.push(i);
    }
    if(trial.randomize_question_order){
      question_order = jsPsych.randomization.shuffle(question_order);
    }
    
    // for (var i = 0; i < trial.questions.length; i++) {
    //     // Create a container for the question and the likert scale
    //     var question_html = '<div class="jspsych-survey-likert2-question-container">';
      
    //     // Add the question prompt on the left
    //     question_html += '<div class="jspsych-survey-likert2-question-text" style="float:left;">' + trial.questions[i].prompt + '</div>';
      
    //     // Add the likert scale on the right
    //     question_html += '<div class="jspsych-survey-likert2-options" style="float:right;">';
    //     for (var j = 0; j < trial.questions[i].labels.length; j++) {
    //       var width = 100 / trial.questions[i].labels.length;
    //       question_html += '<label class="jspsych-survey-likert2-opt-label" style="width:' + width + '%;"><input type="radio" name="Q' + i + '" value="' + j + '">' + trial.questions[i].labels[j] + '</label>';
    //     }
    //     question_html += '</div>';
      
    //     question_html += '</div>'; // Close the question container
      
    //     html += question_html;
    //   }


    for (var i = 0; i < trial.questions.length; i++) {
        // Create a container for the question and the likert scale
        var question_html = '<div class="jspsych-survey-likert2-question-container">';
      
        // Add the question prompt on the left
        question_html += '<div class="jspsych-survey-likert2-question-text" style="float:left;">' + trial.questions[i].prompt + '</div>';
      
        // Add the likert scale on the right
        question_html += '<div class="jspsych-survey-likert2-options" style="float:right;">';
        for (var j = 0; j < trial.questions[i].labels.length; j++) {
          var width = 100 / trial.questions[i].labels.length;
          question_html += '<label class="jspsych-survey-likert2-opt-label" style="width:' + width + '%;"><input type="radio" name="Q' + i + '" value="' + j + '">' + trial.questions[i].labels[j] + '</label>';
        }
        question_html += '</div>';
      
        question_html += '</div>'; // Close the question container
      
        html += question_html;
      }
      

    // add submit button
    html += '<input type="submit" id="jspsych-survey-likert2-next" class="jspsych-survey-likert2 jspsych-btn" value="'+trial.button_label+'"></input>';

    html += '</form>'

    display_element.innerHTML = html;

    display_element.querySelector('#jspsych-survey-likert2-form').addEventListener('submit', function(e){
      e.preventDefault();
      // measure response time
      var endTime = performance.now();
      var response_time = endTime - startTime;

      // create object to hold responses
      var question_data = {};
      var matches = display_element.querySelectorAll('#jspsych-survey-likert2-form .jspsych-survey-likert2-opts');
      for(var index = 0; index < matches.length; index++){
        var id = matches[index].dataset['radioGroup'];
        var el = display_element.querySelector('input[name="' + id + '"]:checked');
        if (el === null) {
          var response = "";
        } else {
          var response = parseInt(el.value);
        }
        var obje = {};
        if(matches[index].attributes['data-name'].value !== ''){
          var name = matches[index].attributes['data-name'].value;
        } else {
          var name = id;
        }
        obje[name] = response;
        Object.assign(question_data, obje);
      }

      // save data
      var trial_data = {
        rt: response_time,
        response: question_data,
        question_order: question_order
      };

      display_element.innerHTML = '';

      // next trial
      jsPsych.finishTrial(trial_data);
    });

    var startTime = performance.now();
  };

  return plugin;
})();
