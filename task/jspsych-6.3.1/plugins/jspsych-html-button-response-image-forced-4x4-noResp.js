/**
 * jspsych-html-button-response-image-forced-4x4
 * a jspsych plugin 3x3 button grid with forced selection
 * (adapted from jspsych-html-button-response)
 *
 * Sharon Sanchez
 *
 * documentation: docs.jspsych.org
 *
 */


jsPsych.plugins['html-button-response-image-forced-4x4-noResp'] = (function() {
    var plugin = {};
  
    plugin.info = {
      name: 'html-button-response-image-forced-4x4-noResp',
      description: '',
      parameters: {
        stimulus: {
          type: jsPsych.plugins.parameterType.HTML_STRING,
          pretty_name: 'Stimulus',
          default: undefined,
          description: 'The HTML string to be displayed.'
        },
        choices: {
          type: jsPsych.plugins.parameterType.STRING,
          pretty_name: 'Choices',
          default: [],
          array: true,
          description: 'The images to be displayed as buttons.'
        },
        forced_choice: {
          type: jsPsych.plugins.parameterType.STRING,
          pretty_name: 'Forced Choice',
          default: undefined,
          description: 'The image URL of the forced choice.'
        },
        button_html: {
          type: jsPsych.plugins.parameterType.STRING,
          pretty_name: 'Button HTML',
          default: '<img src="%choice%" style="width: 100px; height: 100px;">',
          description: 'The HTML code defining the appearance of the buttons. Use "%choice%" to represent the image URL.'
        },
        trial_duration: {
            type: jsPsych.plugins.parameterType.INT,
            pretty_name: 'Trial duration',
            default: null,
            description: 'How long to show the trial.'
          },
      }
    };
  
    plugin.trial = function(display_element, trial) {
      var html = '<div id="jspsych-html-button-response-image-forced-4x4-noResp-stimulus">' + trial.stimulus + '</div>';
      // html += '<div id="jspsych-html-button-response-image-forced-4x4-noResp-btngroup" style="display: grid; grid-template-columns: repeat(4, 1fr); gap: 10px;">';
      // 6x4 grid
      html += '<div id="jspsych-html-button-response-image-forced-4x4-noResp-btngroup" style="display: grid; grid-template-columns: repeat(6, 1fr); gap: 10px;">';
  
      for (var i = 0; i < trial.choices.length; i++) {
        var choice = trial.choices[i];
        var is_forced_choice = choice === trial.forced_choice;
  
        var choice_html = trial.button_html.replace('%choice%', choice);
        html += '<div class="jspsych-html-button-response-image-forced-4x4-noResp-button" ' + (is_forced_choice ? 'data-forced-choice="true"' : '') + '>';
        html += choice_html;
        html += '</div>';
      }
  
      html += '</div>';
  
      display_element.innerHTML = html;
  
      // Disable all buttons except the forced choice
      display_element.querySelectorAll('.jspsych-html-button-response-image-forced-4x4-noResp-button').forEach(function(element) {
        var is_forced_choice = element.dataset.forcedChoice === "true";
      //   element.querySelector('img').style.border = is_forced_choice ? '2px solid red' : '2px solid black';
        element.style.pointerEvents = is_forced_choice ? 'auto' : 'none';
        element.style.border = is_forced_choice ? '2px solid red' : '2px solid black';
      });
  
      var end_trial = function() {
        display_element.innerHTML = '';
        var option_order = trial.choices.map(cleanOptionString);
        var trial_data = {
            responses: null,
            rt: null,
            option_order: option_order
          };

        // jsPsych.finishTrial({ choice: choice });
        jsPsych.finishTrial({ trial_data});
      };
  
    //   display_element.querySelectorAll('.jspsych-html-button-response-image-forced-4x4-noResp-button').forEach(function(element) {
    //     element.addEventListener('click', function(e) {
    //       var is_forced_choice = e.currentTarget.dataset.forcedChoice === "true";
    //       if (is_forced_choice) {
    //         var choice = e.currentTarget.querySelector('img').src;
    //         // end_trial(choice);
    //         choice = cleanOptionString(choice)
        
    //           // measure rt
    //           var end_time = performance.now();
    //           var rt = end_time - start_time;
    //           // var choice_position = null;
    //           var option_order = trial.choices.map(cleanOptionString);
        
    //           var question_data =  {
    //               choice: choice,
    //               position: option_order.indexOf(choice), 
    //             }
        
    //             var trial_data = {
    //               responses: question_data,
    //               rt: rt,
    //               option_order: option_order
    //             };
    //             jsPsych.finishTrial(trial_data);
    //       }
    //     });
    //   });
      // end trial if time limit is set
      if (trial.trial_duration !== null) {
        jsPsych.pluginAPI.setTimeout(function() {
          end_trial();
        }, trial.trial_duration);
      }

    };
  
    return plugin;
  })();
  
  function cleanOptionString(str){
    let clean_string =  str.substring(
      // str.indexOf("/") + 1,
      str.lastIndexOf("/") + 1,
      str.lastIndexOf(".")
    );
    return clean_string;
  }
  
  