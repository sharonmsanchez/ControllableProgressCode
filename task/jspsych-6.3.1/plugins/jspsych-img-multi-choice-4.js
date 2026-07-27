
/**
 * jspsych-img-multi-choice
 * a jspsych plugin for multiple choice trial with images
 * (adapted from jspsych-survey-multi-choice)
 *
 * Sharon Sanchez
 *
 * documentation: docs.jspsych.org
 *
 */


jsPsych.plugins['img-multi-choice-4'] = (function() {
  var plugin = {};

  plugin.info = {
    name: 'img-multi-choice-4',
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
            description: 'The strings that will be associated with a group of options.'
          },
          options: {
            type: jsPsych.plugins.parameterType.STRING,
            pretty_name: 'Options',
            array: true,
            default: undefined,
            description: 'Displays options for an individual question.'
          },
          required: {
            type: jsPsych.plugins.parameterType.BOOL,
            pretty_name: 'Required',
            default: false,
            description: 'Subject will be required to pick an option for each question.'
          },
          horizontal: {
            type: jsPsych.plugins.parameterType.BOOL,
            pretty_name: 'Horizontal',
            default: false,
            description: 'If true, then questions are centered and options are displayed horizontally.'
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
        description: 'HTML formatted string to display at the top of the page above all the questions.'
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
      },
      // extra_variable: {
      //   type: jsPsych.plugins.parameterType.STRING,
      //   pretty_name: 'Variable from JS/HTML',
      //   default: null,
      //   description: "Setting this to true will enable browser auto-complete or auto-fill for the form."
      //
      // }
    }
  }
  plugin.trial = function(display_element, trial) {
    var plugin_id_name = "jspsych-img-multi-choice";

    var html = "";

    // inject CSS for trial
    html += '<style id="jspsych-survey-multi-choice-css">';
    html += ".jspsych-survey-multi-choice-question { margin-top: 2em; margin-bottom: 2em; text-align: left; }"+
      ".jspsych-survey-multi-choice-text span.required {color: darkred;}"+
      ".jspsych-survey-multi-choice-horizontal .jspsych-survey-multi-choice-text {  text-align: center;}"+
      ".jspsych-survey-multi-choice-option { line-height: 2; }"+
      ".jspsych-survey-multi-choice-horizontal .jspsych-survey-multi-choice-option {  display: inline-block;  margin-left: 1em;  margin-right: 1em;  vertical-align: top;}"+
      "label.jspsych-survey-multi-choice-text input[type='radio'] {margin-right: 1em;}";
    html += '</style>';

    // show preamble text
    if(trial.preamble !== null){
      html += '<div id="jspsych-survey-multi-choice-preamble" class="jspsych-survey-multi-choice-preamble">'+trial.preamble+'</div>';
    }

    // form element
    if ( trial.autocomplete ) {
    	html += '<form id="jspsych-survey-multi-choice-form">';
    } else {
    	html += '<form id="jspsych-survey-multi-choice-form" autocomplete="off">';
    }
    // generate question order. this is randomized here as opposed to randomizing the order of trial.questions
    // so that the data are always associated with the same question regardless of order
    var question_order = [];
    for(var i=0; i<trial.questions.length; i++){
      question_order.push(i);
    }
    if(trial.randomize_question_order){
      question_order = jsPsych.randomization.shuffle(question_order);
    }

    // add multiple-choice questions
    for (var i = 0; i < trial.questions.length; i++) {

      // get question based on question_order
      var question = trial.questions[question_order[i]];
      var question_id = question_order[i];

      // create question container
      var question_classes = ['jspsych-img-multi-choice-question'];
      if (question.horizontal) {
        question_classes.push('jspsych-img-multi-choice-horizontal');
      }

      // container div for plugin
      html += '<div id="jspsych-img-multi-choice-'+question_id+'" class="'+question_classes.join(' ')+'"  data-name="'+question.name+'">';

      // add question text
      html += '<p class="jspsych-img-multi-choice-text survey-multi-choice" style="font-size:25px">' + question.prompt
      if(question.required){
        html += "<span class='required'></span>";
      }
      html += '</p>';

      // // SQUARE?
      // if(trial.extra_variable !== null){ //20px
      //   html += `<svg width=800 height=700 style="position:absolute;top:10%;left:22%;border:5px solid ${squareColor}">`+"</svg>";
      // }

      // wrapper div for grid
      // html += '<div class="wrapper" style="position:relative;overflow: hidden;">'
      html += '<div class="wrapper" style="width:600px; height: 300px; display: block; position:relative;">'

      // create option radio buttons
      for (var j = 0; j < question.options.length; j++) {
        // add label and question text
        var option_id_name = "jspsych-img-multi-choice-option-"+question_id+"-"+j;
        var input_name = 'jspsych-img-multi-choice-response-'+question_id;
        var input_id = 'jspsych-img-multi-choice-response-'+question_id+'-'+j;

        var required_attr = question.required ? 'required' : '';

        // for 4 options only
        // var left = '5'; // check original for full 2*3
        //     if (j == 1 ) {
        //         left = '205';
        //     } else if (j == 2 ) {
        //         left = '405';
        //     } else if (j == 3){
        //         left = '605';
        //     }
        //     var top = '250';
        //     if (j < 4) {
        //         top = '10';
        //     }
        var left = '10';
            if (j == 1 | j == 4) {
                left = '210';
            } else if (j == 2 | j == 5) {
                left = '410';
            }
            var top = '270';
            if (j < 3) {
                top = '10';
            }

        // get substring for label options
        var str = question.options[j];
        var option_label = cleanOptionString(str)
        // var option_label = str.substring(
        //   str.indexOf("/") + 1,
        //   str.lastIndexOf(".")
        // );

        // create the HTML for this response option
        html += '<div style="position:absolute; top: '+top+'px; left: '+left+'px;" id="'+option_id_name+'" class="jspsych-img-multi-choice-option">';
        html += '<img src="'+question.options[j]+'" height="162.75px"; width="175px";/>';
        // label with number
        // html += '<p><label class="jspsych-img-multi-choice-text" for="'+input_id+'">'+(j+1).toString()+'</label>';
        // label with animal name
        html += '<p><label class="jspsych-img-multi-choice-text" for="'+input_id+'">'+ option_label+'</label>';
        html += '<input type="radio" name="'+input_name+'" id="'+input_id+'" value="'+(j+1).toString()+'" '+required_attr+' ></input></p>';
        html += '</div>';
      }
      html += '</div>'; // close wrapper div
      // html += '</div>'; // question
    }

    // add submit button
    // html += '<div style="position: fixed; top: 850px; left: 350px; id="jspsych-img-multi-choice-submit">'
    

    //for 4 options
    // html += '<input type="submit" id="'+plugin_id_name+'-next" class="'+plugin_id_name+' jspsych-btn"' + (trial.button_label ? ' value="'+trial.button_label + '"': '') + '></input>';
    // for 6 options
    html += '<br><br><br><br><br><br><br><br><input type="submit" id="'+plugin_id_name+'-next" class="'+plugin_id_name+' jspsych-btn"' + (trial.button_label ? ' value="'+trial.button_label + '"': '') + '></input>';
    html += '</form>';

    // render
    display_element.innerHTML = html;

    document.querySelector('form').addEventListener('submit', function(event) {
      event.preventDefault();
      // measure response time
      var endTime = performance.now();
      var response_time = endTime - startTime;

      // create object to hold responses
      var question_data = {};

      for(var i=0; i<trial.questions.length; i++){
        var match = display_element.querySelector('#jspsych-img-multi-choice-'+i);
        var id = "Q" + i;
        if(match.querySelector("input[type=radio]:checked") !== null){
          var val = match.querySelector("input[type=radio]:checked").value;
        } else {
          var val = "";
        }
        var obje = {};
        var name = id;
        if(match.attributes['data-name'].value !== ''){
          name = match.attributes['data-name'].value;
        }
        obje[name] = val;
        Object.assign(question_data, obje);

      // get label of options
      var option_chosen = question.options[val-1];
      var choice = cleanOptionString(option_chosen);

      question_data =  {
          "position": val,
          "choice": choice // question.options[val-1]
        }
      }

      // create clean array of option order
      var option_order = [];
      for (let i = 0; i < question.options.length; i++) {
        var option = cleanOptionString(question.options[i])
        option_order = option_order.concat(option)
      }

      // save data
      var trial_data = {
        "rt": response_time,
        "responses": question_data,
        "option_order": option_order // question.options
      };
      display_element.innerHTML = '';

      // next trial
      jsPsych.finishTrial(trial_data);
    });

    var startTime = performance.now();
  };

  return plugin;
})();

// function to clean string of option value
function cleanOptionString(str){
  let clean_string =  str.substring(
    // str.indexOf("/") + 1,
    str.lastIndexOf("/") + 1,
    str.lastIndexOf(".")
  );
  return clean_string;
}
